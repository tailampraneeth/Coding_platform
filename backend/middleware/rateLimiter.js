import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/responseHelper.js';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(res, 'Too many requests from this IP. Please try again after 15 minutes.', null, 429);
  }
});

export const submitLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(res, 'Too many code submissions. Please wait a minute before grading again.', null, 429);
  }
});
