import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { ApiError } from '../utils/asyncHandler.js';
import { Admin } from '../models/Admin.js';
import { Guest } from '../models/Guest.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

export async function verifyToken(req) {
  let token = null;

  if (req.cookies && req.cookies.jwt_token) {
    token = req.cookies.jwt_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Authentication token required');
  }

  const decoded = jwt.verify(token, ENV.JWT_SECRET);
  if (decoded.purpose === 'guest-invitation') {
    throw new ApiError(401, 'Please sign in using the guest invitation QR code');
  }
  return decoded;
}

export async function requireAuth(req, res, next) {
  try {
    const decoded = await verifyToken(req);
    const { isMockMode } = getDatabaseMode();

    if (decoded.role === 'admin') {
      if (isMockMode) {
        req.user = mockStore.admins.find((a) => a._id === decoded.id || a.email === decoded.email) || {
          _id: decoded.id,
          email: decoded.email,
          role: 'admin',
          displayName: decoded.name || 'Concierge Admin',
        };
      } else {
        const admin = await Admin.findById(decoded.id);
        if (!admin || !admin.isActive) {
          throw new ApiError(401, 'Admin account not active or found');
        }
        req.user = admin;
      }
    } else if (decoded.role === 'guest') {
      if (isMockMode) {
        req.user = mockStore.guests.find((g) => g._id === decoded.id || g.username === decoded.username) || {
          _id: decoded.id,
          username: decoded.username,
          displayName: decoded.name || 'Honored Guest',
          role: 'guest',
        };
      } else {
        const guest = await Guest.findById(decoded.id);
        if (!guest || !guest.isActive) {
          throw new ApiError(401, 'Guest invitation inactive or not found');
        }
        req.user = guest;
      }
    } else {
      throw new ApiError(403, 'Unauthorized access role');
    }

    req.authRole = decoded.role;
    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, 'Session invalid or expired'));
  }
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.authRole !== 'admin') {
      return next(new ApiError(403, 'Access denied: Admin credentials required'));
    }
    next();
  });
}

export function requireGuest(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.authRole !== 'guest' && req.authRole !== 'admin') {
      return next(new ApiError(403, 'Access denied: Guest passcode verification required'));
    }
    next();
  });
}

export function requireGuestUpload(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.authRole !== 'guest') {
      return next(new ApiError(403, 'Only an authenticated guest can upload photographs'));
    }
    next();
  });
}
