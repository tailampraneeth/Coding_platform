import { problemService } from '../services/problemService.js';
import { judgeService } from '../services/judgeService.js';
import { submissionService } from '../services/submissionService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const getSubmissions = async (req, res, next) => {
  const { problemId, contestId, userId, verdict } = req.query;
  try {
    const filters = {};
    if (problemId) filters.problemId = problemId;
    if (contestId) filters.contestId = contestId;
    if (verdict) filters.verdict = verdict;
    
    // Non-teachers/admins can only fetch their own submissions
    if (req.user.role !== 'Teacher' && req.user.role !== 'Admin') {
      filters.userId = req.user.id;
    } else if (userId) {
      filters.userId = userId;
    }

    const submissions = await submissionService.getSubmissions(filters);
    return sendSuccess(res, submissions, 'Submissions retrieved successfully');
  } catch (err) {
    logger.error('SUBMISSION', 'Failed to retrieve submissions history', err);
    return sendError(res, 'Failed to retrieve submissions.', err, 500);
  }
};

export const submitCode = async (req, res, next) => {
  const { problemId, code, language, contestId, runOnly } = req.body;
  try {
    // 1. Fetch test cases
    const testCases = await problemService.getTestCases(problemId);
    if (!testCases || testCases.length === 0) {
      return sendError(res, 'No test cases found for this problem.', null, 404);
    }

    // 2. Fetch problem details for execution limits
    const problem = await problemService.getProblemById(problemId);
    if (!problem) {
      return sendError(res, 'Problem not found.', null, 404);
    }

    const timeLimit = problem.time_limit || 2000;
    const memoryLimit = problem.memory_limit || 256;

    // 3. Run judge
    const result = await judgeService.runJudge(problemId, code, language, timeLimit);

    let responsePayload;

    if (runOnly) {
      logger.info('JUDGE', `Run-only evaluation: ${result.verdict} (${result.passedTestCases}/${result.totalTestCases}) for user ID: ${req.user.id}`);
      
      responsePayload = {
        verdict: result.verdict,
        executionTime: result.executionTime,
        memoryUsage: result.memoryUsage,
        passedCount: result.passedTestCases,
        totalCount: result.totalTestCases,
        passedTestCases: result.passedTestCases,
        totalTestCases: result.totalTestCases,
        failedTestCase: result.failedTestCase
      };
    } else {
      // 4. Save results
      const savedSub = await submissionService.createSubmission({
        user_id: req.user.id,
        problem_id: problemId,
        contest_id: contestId || null,
        code,
        language,
        verdict: result.verdict,
        execution_time: result.executionTime,
        memory_usage: result.memoryUsage,
        passed_test_cases: result.passedTestCases,
        total_test_cases: result.totalTestCases
      });

      logger.info('JUDGE', `Submission evaluated: ${result.verdict} (${result.passedTestCases}/${result.totalTestCases}) for user ID: ${req.user.id}`);

      // Standardized payload format (fully backwards compatible with IDE frontend parser)
      responsePayload = {
        verdict: savedSub.verdict,
        executionTime: savedSub.execution_time, 
        memoryUsage: savedSub.memory_usage, 
        passedCount: savedSub.passed_test_cases,
        totalCount: savedSub.total_test_cases,
        passedTestCases: savedSub.passed_test_cases,
        totalTestCases: savedSub.total_test_cases,
        failedTestCase: result.failedTestCase
      };
    }

    return sendSuccess(res, responsePayload, 'Code graded successfully');
  } catch (err) {
    logger.error('JUDGE', `Grader execution failed on problem ID: ${problemId}`, err);
    return sendError(res, err.message || 'Code evaluation failed.', err, 400);
  }
};
