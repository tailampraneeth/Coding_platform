import { dbService } from './dbService.js';

export const problemService = {
  getProblems: () => dbService.getProblems(),
  getProblemById: (id) => dbService.getProblemById(id),
  createProblem: (problem, testCases) => dbService.createProblem(problem, testCases),
  updateProblem: (id, problem, testCases) => dbService.updateProblem(id, problem, testCases),
  deleteProblem: (id) => dbService.deleteProblem(id),
  getTestCases: (problemId) => dbService.getTestCases(problemId)
};
