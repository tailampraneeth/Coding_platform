import { dbService } from './dbService.js';

export const submissionService = {
  getSubmissions: (filters) => dbService.getSubmissions(filters),
  createSubmission: (submission) => dbService.createSubmission(submission)
};
