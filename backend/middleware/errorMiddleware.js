import { logger } from '../utils/logger.js';
import { sendError } from '../utils/responseHelper.js';

export const errorHandler = (err, req, res, next) => {
  logger.error('API', `Unhanded exception caught during ${req.method} ${req.path}`, err);
  
  const status = err.status || 500;
  const message = err.message || 'An internal server error occurred.';
  const errorDetail = process.env.NODE_ENV === 'production' ? null : err.stack || err;

  return sendError(res, message, errorDetail, status);
};
