import { problemService } from '../services/problemService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const getProblems = async (req, res, next) => {
  try {
    const problems = await problemService.getProblems();
    return sendSuccess(res, problems, 'Problems retrieved successfully');
  } catch (err) {
    logger.error('PROBLEM', 'Failed to fetch problems list', err);
    return sendError(res, 'Failed to fetch problems.', err, 500);
  }
};

export const getProblemById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const problem = await problemService.getProblemById(id);
    if (!problem) {
      return sendError(res, 'Problem not found.', null, 404);
    }
    return sendSuccess(res, problem, 'Problem retrieved successfully');
  } catch (err) {
    logger.error('PROBLEM', `Failed to fetch problem ID: ${id}`, err);
    return sendError(res, 'Failed to fetch problem.', err, 500);
  }
};

export const createProblem = async (req, res, next) => {
  const { title, description, difficulty, constraints, input_format, output_format, time_limit, memory_limit, tags, testCases } = req.body;
  try {
    const problem = await problemService.createProblem({
      title,
      description,
      difficulty,
      constraints,
      input_format,
      output_format,
      time_limit,
      memory_limit,
      tags,
      created_by: req.user.id
    }, testCases);
    logger.info('PROBLEM', `Problem created successfully: ${title} by ${req.user.email}`);
    return sendSuccess(res, problem, 'Problem created successfully', 201);
  } catch (err) {
    logger.error('PROBLEM', 'Failed to create problem', err);
    return sendError(res, err.message || 'Failed to create problem.', err, 400);
  }
};

export const updateProblem = async (req, res, next) => {
  const { id } = req.params;
  const { title, description, difficulty, constraints, input_format, output_format, time_limit, memory_limit, tags, testCases } = req.body;
  try {
    const problem = await problemService.updateProblem(id, {
      title,
      description,
      difficulty,
      constraints,
      input_format,
      output_format,
      time_limit,
      memory_limit,
      tags
    }, testCases);
    logger.info('PROBLEM', `Problem updated successfully ID: ${id}`);
    return sendSuccess(res, problem, 'Problem updated successfully');
  } catch (err) {
    logger.error('PROBLEM', `Failed to update problem ID: ${id}`, err);
    return sendError(res, err.message || 'Failed to update problem.', err, 400);
  }
};

export const deleteProblem = async (req, res, next) => {
  const { id } = req.params;
  try {
    await problemService.deleteProblem(id);
    logger.info('PROBLEM', `Problem deleted successfully ID: ${id}`);
    return sendSuccess(res, null, 'Problem deleted successfully');
  } catch (err) {
    logger.error('PROBLEM', `Failed to delete problem ID: ${id}`, err);
    return sendError(res, 'Failed to delete problem.', err, 500);
  }
};
