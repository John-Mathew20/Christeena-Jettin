import { isProduction } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Format validation errors cleanly
  let errors = err.errors || [];

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate key error: A record with that identifier already exists';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token expired';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'File size exceeds the 10 MB limit.'
      : err.message;
  }

  const response = {
    success: false,
    message,
    ...(errors.length > 0 && { errors }),
    ...(!isProduction && { stack: err.stack }),
  };

  if (statusCode >= 500 && isProduction) {
    console.error('[Internal Error]', err);
    response.message = 'An unexpected server error occurred. Please contact the concierge.';
  }

  res.status(statusCode).json(response);
}
