import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { ENV, isProduction } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Guest } from '../models/Guest.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';
import { verifyToken } from '../middleware/authMiddleware.js';

function setAuthCookie(res, token) {
  res.cookie('jwt_token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

/**
 * POST /api/auth/guest
 * Authenticate guest via passcode and optional username / token
 */
export const guestLogin = asyncHandler(async (req, res) => {
  const { username, passcode, token } = req.body;

  if (!passcode) {
    throw new ApiError(400, 'Guest passcode is required');
  }

  const { isMockMode } = getDatabaseMode();
  let guest = null;

  if (isMockMode) {
    // Check mock guest
    if (passcode === ENV.GUEST_PASSCODE || passcode === 'GuestDemo2026!') {
      guest = mockStore.guests[0];
    } else {
      throw new ApiError(401, 'Invalid guest passcode. Please verify your invitation card.');
    }
  } else {
    // Search by username or default demo guest
    const targetUsername = (username || ENV.GUEST_USERNAME).trim().toLowerCase();
    guest = await Guest.findOne({ username: targetUsername }).select('+passcodeHash');

    if (!guest && targetUsername === 'demo.guest') {
      // Fallback to any active guest
      guest = await Guest.findOne({ isActive: true }).select('+passcodeHash');
    }

    if (!guest) {
      throw new ApiError(401, 'Invalid guest credentials. Please verify your passcode.');
    }

    const isValid = await bcrypt.compare(passcode, guest.passcodeHash);
    if (!isValid) {
      throw new ApiError(401, 'Invalid guest passcode. Please verify your invitation card.');
    }

    guest.lastLoginAt = new Date();
    await guest.save();
  }

  const payload = {
    id: guest._id,
    role: 'guest',
    username: guest.username,
    name: guest.displayName,
  };

  const jwtToken = jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '7d' });
  setAuthCookie(res, jwtToken);

  res.json({
    success: true,
    message: `Welcome, ${guest.displayName}!`,
    token: jwtToken,
    user: {
      id: guest._id,
      displayName: guest.displayName,
      username: guest.username,
      role: 'guest',
      maxUploads: guest.maxUploads,
      tableNumber: guest.tableNumber,
    },
  });
});

/**
 * POST /api/auth/guest/qr
 * Authenticate a guest using the signed credential embedded in their QR code.
 */
export const guestQRLogin = asyncHandler(async (req, res) => {
  const { invitationToken } = req.body;
  if (!invitationToken) {
    throw new ApiError(400, 'Guest invitation QR token is required');
  }

  let invitation;
  try {
    invitation = jwt.verify(invitationToken, ENV.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'This guest invitation QR code is invalid or expired');
  }

  if (invitation.role !== 'guest' || invitation.purpose !== 'guest-invitation' || !invitation.id) {
    throw new ApiError(401, 'This guest invitation QR code is invalid or expired');
  }

  const { isMockMode } = getDatabaseMode();
  let guest;
  if (isMockMode) {
    guest = mockStore.guests.find((item) => item._id === invitation.id);
  } else {
    guest = await Guest.findById(invitation.id);
  }

  if (!guest || !guest.isActive) {
    throw new ApiError(401, 'This guest invitation is inactive or no longer available');
  }

  guest.lastLoginAt = new Date();
  if (!isMockMode) await guest.save();

  const payload = {
    id: guest._id,
    role: 'guest',
    username: guest.username,
    name: guest.displayName,
  };
  const jwtToken = jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '7d' });
  setAuthCookie(res, jwtToken);

  res.json({
    success: true,
    message: `Welcome, ${guest.displayName}!`,
    token: jwtToken,
    user: {
      id: guest._id,
      displayName: guest.displayName,
      username: guest.username,
      role: 'guest',
      maxUploads: guest.maxUploads,
      tableNumber: guest.tableNumber,
    },
  });
});

/**
 * POST /api/auth/admin
 * Admin authentication with email & password
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const { isMockMode } = getDatabaseMode();
  let admin = null;

  if (isMockMode) {
    if (
      email.toLowerCase() === ENV.ADMIN_EMAIL.toLowerCase() &&
      (password === ENV.ADMIN_PASSWORD || password === 'AdminDemo2026!')
    ) {
      admin = mockStore.admins[0];
    } else {
      throw new ApiError(401, 'Invalid admin email or password');
    }
  } else {
    admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!admin) {
      throw new ApiError(401, 'Invalid admin email or password');
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid admin email or password');
    }

    admin.lastLoginAt = new Date();
    await admin.save();
  }

  const payload = {
    id: admin._id,
    role: 'admin',
    email: admin.email,
    name: admin.displayName,
  };

  const jwtToken = jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '7d' });
  setAuthCookie(res, jwtToken);

  res.json({
    success: true,
    message: 'Welcome to Nuptial Concierge & Curation Portal',
    token: jwtToken,
    user: {
      id: admin._id,
      email: admin.email,
      displayName: admin.displayName,
      role: 'admin',
    },
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  try {
    const decoded = await verifyToken(req);
    const { isMockMode } = getDatabaseMode();

    if (decoded.role === 'guest') {
      const guest = isMockMode
        ? mockStore.guests.find((g) => g._id === decoded.id || g.username === decoded.username)
        : await Guest.findById(decoded.id);

      if (!guest || guest.isActive === false) {
        return res.status(401).json({ success: false, message: 'Guest invitation inactive' });
      }

      return res.json({
        success: true,
        user: {
          id: guest._id,
          role: 'guest',
          name: guest.displayName,
          displayName: guest.displayName,
          username: guest.username,
          maxUploads: guest.maxUploads ?? 25,
          uploadCount: guest.uploadCount ?? 0,
          tableNumber: guest.tableNumber || '',
        },
      });
    }

    res.json({
      success: true,
      user: {
        id: decoded.id,
        role: decoded.role,
        name: decoded.name,
        displayName: decoded.name,
        email: decoded.email,
        username: decoded.username,
      },
    });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Unauthenticated' });
  }
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('jwt_token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  });
  res.json({ success: true, message: 'Logged out successfully' });
});
