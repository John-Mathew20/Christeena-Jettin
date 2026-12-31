import multer from 'multer';
import { ApiError } from '../utils/asyncHandler.js';
import { cloudinary, isConfigured } from '../config/cloudinary.js';

// Memory storage so files are streamed securely to Cloudinary without persisting locally
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit
const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/aac',
];
const MAX_AUDIO_FILE_SIZE = 25 * 1024 * 1024; // 25MB limit

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(
      new ApiError(
        400,
        `Unsupported file type: ${file.mimetype}. Only JPEG, PNG, and WebP are allowed.`
      ),
      false
    );
  }
};

export const uploadSingleImage = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
}).single('image');

export const uploadSingleAudio = multer({
  storage,
  limits: { fileSize: MAX_AUDIO_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_AUDIO_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new ApiError(400, 'Unsupported audio type. Upload an MP3, M4A, WAV, OGG, or AAC file.'), false);
    }
  },
}).single('audio');

export const uploadMultipleImages = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 5 },
  fileFilter,
}).array('images', 5);

/**
 * Uploads a file buffer directly to Cloudinary or falls back to an encoded/mock asset in dev.
 */
export async function uploadToCloudinary(fileBuffer, folder = 'wedding-platform/gallery', originalName = '') {
  if (!isConfigured) {
    // Development fallback if Cloudinary credentials are not provided
    const base64 = `data:image/jpeg;base64,${fileBuffer.toString('base64')}`;
    const mockId = `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return {
      publicId: mockId,
      secureUrl: base64,
      thumbnailUrl: base64,
      width: 1200,
      height: 900,
      format: 'jpg',
      bytes: fileBuffer.length,
      originalFileName: originalName,
    };
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(500, `Cloudinary upload failed: ${error.message}`));
        }
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          thumbnailUrl: cloudinary.url(result.public_id, {
            width: 400,
            height: 400,
            crop: 'fill',
            gravity: 'auto',
          }),
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          originalFileName: originalName,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
}

export async function uploadAudioToCloudinary(fileBuffer, folder = 'wedding-platform/audio', originalName = '', mimeType = 'audio/mpeg') {
  if (!isConfigured) {
    const publicId = `mock_audio_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const audioUrl = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
    return { publicId, secureUrl: audioUrl, bytes: fileBuffer.length, originalFileName: originalName };
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'video' },
      (error, result) => {
        if (error) {
          return reject(new ApiError(500, `Audio upload failed: ${error.message}`));
        }
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          bytes: result.bytes,
          originalFileName: originalName,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
}

/**
 * Deletes an asset from Cloudinary
 */
export async function deleteFromCloudinary(publicId, resourceType = 'image') {
  if (!publicId || publicId.startsWith('mock_')) return true;
  if (!isConfigured) return true;

  try {
    const res = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return res.result === 'ok';
  } catch (err) {
    console.warn(`[Cloudinary] Asset deletion warning for ${publicId}:`, err.message);
    return false;
  }
}
