import { logger } from '../utils/logger.js';

export const requestLogger = (req, res, next) => {
  logger.info('API', `${req.method} ${req.path}`);
  next();
};
