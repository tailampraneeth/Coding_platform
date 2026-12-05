import { judgeSubmission } from '../sandbox/judge.js';

export const judgeService = {
  runJudge: (problemId, code, language, timeLimit) => {
    return judgeSubmission(problemId, code, language, timeLimit);
  }
};
