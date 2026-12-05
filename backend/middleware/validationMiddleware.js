import { sendError } from '../utils/responseHelper.js';

export const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return sendError(res, 'All fields (name, email, password, role) are required.', null, 400);
  }
  if (!['Student', 'Teacher', 'Admin'].includes(role)) {
    return sendError(res, 'Invalid user role. Must be Student, Teacher, or Admin.', null, 400);
  }
  if (!email.includes('@')) {
    return sendError(res, 'Invalid email structure.', null, 400);
  }
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendError(res, 'Email and password are required.', null, 400);
  }
  next();
};

export const validateProblem = (req, res, next) => {
  const { title, description, difficulty } = req.body;
  if (!title || !description || !difficulty) {
    return sendError(res, 'All fields (title, description, difficulty) are required.', null, 400);
  }
  if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
    return sendError(res, 'Invalid difficulty. Must be Easy, Medium, or Hard.', null, 400);
  }
  next();
};

export const validateContest = (req, res, next) => {
  const { title, description, start_time, end_time } = req.body;
  if (!title || !description || !start_time || !end_time) {
    return sendError(res, 'All fields (title, description, start_time, end_time) are required.', null, 400);
  }
  if (isNaN(Date.parse(start_time)) || isNaN(Date.parse(end_time))) {
    return sendError(res, 'Invalid date format.', null, 400);
  }
  next();
};

export const validateSubmission = (req, res, next) => {
  const { problemId, code, language } = req.body;
  if (!problemId || !code || !language) {
    return sendError(res, 'problemId, code, and language are required.', null, 400);
  }
  const normalizedLang = language.toLowerCase();
  if (!['c', 'cpp', 'java', 'python'].includes(normalizedLang)) {
    return sendError(res, `Unsupported execution language: ${language}.`, null, 400);
  }
  next();
};
