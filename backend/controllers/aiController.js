import { aiService } from '../services/aiService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const generateTestcases = async (req, res, next) => {
  const { title, description, constraints, difficulty } = req.body;
  if (!title || !description) {
    return sendError(res, 'Problem title and description are required.', null, 400);
  }

  try {
    const cases = await aiService.generateTestCases(title, description, constraints, difficulty);
    logger.info('AI', `AI test cases generated successfully for: ${title}`);
    return sendSuccess(res, { testCases: cases }, 'Test cases generated successfully');
  } catch (err) {
    logger.error('AI', `Failed to generate test cases for: ${title}`, err);
    return sendError(res, err.message || 'Failed to generate test cases.', err, 500);
  }
};
