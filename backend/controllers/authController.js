import { authService } from '../services/authService.js';
import { dbService } from '../services/dbService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;
  try {
    const result = await authService.register(name, email, password, role);
    logger.info('AUTH', `User registered successfully: ${email} with UUID ${result.user.id}`);
    return sendSuccess(res, result, 'Registration successful', 201);
  } catch (err) {
    logger.error('AUTH', `Registration failed for: ${email}`, err);
    return sendError(res, err.message || 'Registration failed', err, 400);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const result = await authService.login(email, password);
    logger.info('AUTH', `User logged in successfully: ${email}`);
    return sendSuccess(res, result, 'Login successful', 200);
  } catch (err) {
    logger.error('AUTH', `Login failed for: ${email}`, err);
    return sendError(res, err.message || 'Invalid email or password.', err, 400);
  }
};

export const profile = async (req, res, next) => {
  try {
    const user = await dbService.getUserById(req.user.id);
    if (!user) {
      return sendError(res, 'User profile not found.', null, 404);
    }
    return sendSuccess(res, user, 'Profile retrieved successfully');
  } catch (err) {
    logger.error('AUTH', `Profile retrieve failed for user ID: ${req.user?.id}`, err);
    return sendError(res, 'Failed to retrieve profile.', err, 500);
  }
};
