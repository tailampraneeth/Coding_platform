import { runCode } from './runner.js';
import { dbService } from '../services/dbService.js';

const VERDICT_PRIORITY = {
  'Compilation Error': 1,
  'Runtime Error': 2,
  'Time Limit Exceeded': 3,
  'Memory Limit Exceeded': 4,
  'Wrong Answer': 5,
  'Accepted': 6
};

// Select the final verdict based on priority
const resolveFinalVerdict = (results) => {
  if (!results || results.length === 0) return 'Accepted';
  
  let highestPriorityVerdict = 'Accepted';
  let highestPriorityVal = 6;
  
  for (const tc of results) {
    const pVal = VERDICT_PRIORITY[tc.verdict] || 6;
    if (pVal < highestPriorityVal) {
      highestPriorityVal = pVal;
      highestPriorityVerdict = tc.verdict;
    }
  }
  
  return highestPriorityVerdict;
};

// Parse compiler and runtime outputs
const parseError = (stderr, language) => {
  if (!stderr) return null;
  const str = stderr.toString().trim();
  const cleanLang = language.toLowerCase();
  
  let line = null;
  let column = null;
  let reason = str.split('\n')[str.split('\n').length - 1] || 'Error occurred during execution.';
  let type = 'Error';
  let fileName = cleanLang === 'python' ? 'solution.py' : (cleanLang === 'java' ? 'Main.java' : `solution.${cleanLang}`);
  let suggestion = 'Check your code syntax and logic constraints.';

  try {
    if (cleanLang === 'python') {
      const lineMatch = str.match(/line (\d+)/i);
      if (lineMatch) line = parseInt(lineMatch[1], 10);
      
      const lines = str.split('\n');
      const errLineText = lines.find(l => l.includes('Error:') || l.match(/^[a-zA-Z]+Error:/));
      if (errLineText) {
        reason = errLineText;
      }

      if (reason.includes('NameError')) {
        suggestion = 'Check whether your variable or function name is defined or misspelled.';
      } else if (reason.includes('IndexError')) {
        suggestion = 'Check whether your array index exceeds the bounds or length.';
      } else if (reason.includes('ZeroDivisionError')) {
        suggestion = 'Make sure the denominator in your division is not zero.';
      } else if (reason.includes('TypeError')) {
        suggestion = 'Ensure you are performing operations on compatible data types.';
      } else if (reason.includes('SyntaxError') || reason.includes('IndentationError')) {
        suggestion = 'Check for missing colons, indentation alignment, or unclosed brackets.';
      }
    } 
    
    else if (cleanLang === 'cpp' || cleanLang === 'c') {
      const match = str.match(/solution\.(cpp|c):(\d+):(\d+):\s*(error|warning):\s*(.*)/i);
      if (match) {
        line = parseInt(match[2], 10);
        column = parseInt(match[3], 10);
        type = match[4];
        reason = match[5];
      } else {
        const fallbackMatch = str.match(/solution\.(cpp|c):(\d+):/i);
        if (fallbackMatch) line = parseInt(fallbackMatch[2], 10);
      }

      if (reason.includes("expected ';'")) {
        suggestion = 'You may have forgotten a semicolon at the end of the statement.';
      } else if (reason.includes('undeclared')) {
        suggestion = 'Ensure that the variable is declared and its library header is included (e.g. #include <vector>).';
      } else if (reason.includes('division by zero')) {
        suggestion = 'Check your division denominators; division by constant zero is prohibited.';
      }
    }
    
    else if (cleanLang === 'java') {
      const lineMatch = str.match(/Main\.java:(\d+):/i);
      if (lineMatch) line = parseInt(lineMatch[1], 10);
      reason = str.split('\n')[0] || 'Java execution error.';
      suggestion = 'Check for correct Main class structure, static entry main methods, or imports.';
    }
  } catch (e) {
    // Ignore parser failure
  }

  return {
    line,
    column,
    reason,
    type,
    fileName,
    suggestion
  };
};

// Normalize output (Trims trailing spaces, removes empty lines, and ignores extra newlines)
const normalizeOutput = (str) => {
  if (!str) return '';
  return str
    .toString()
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(line => line.trimEnd())
    .filter(line => line !== '')
    .join('\n')
    .trim();
};

export const judgeSubmission = async (problemId, code, language, timeLimit = 2000) => {
  try {
    const problem = await dbService.getProblemById(problemId);
    const limitLimitMB = problem ? (problem.memory_limit || 256) : 256;
    const realTimeLimit = problem ? (problem.time_limit || timeLimit) : timeLimit;

    // 1. Fetch all test cases
    const testCases = await dbService.getTestCases(problemId);
    if (!testCases || testCases.length === 0) {
      return {
        verdict: 'Accepted',
        executionTime: 0,
        memoryUsage: 0,
        passedTestCases: 0,
        totalTestCases: 0,
        testCaseResults: [],
        details: 'Warning: No test cases defined for this problem.'
      };
    }

    let passedCount = 0;
    let totalTime = 0;
    let maxMemory = 0;
    let failedTestCase = null;
    const testCaseResults = [];

    // 2. Iterate through every testcase independently
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const formattedInput = tc.input ? tc.input.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : '';
      const result = await runCode(language, code, formattedInput, realTimeLimit, limitLimitMB);

      let tcVerdict = 'Accepted';
      let tcErrorLine = null;
      let tcErrorColumn = null;
      let tcErrorReason = null;
      let tcErrorType = null;
      let tcFileName = null;
      let tcSuggestion = null;

      if (result.verdict !== 'Success') {
        tcVerdict = result.verdict;
        const errInfo = parseError(result.stderr || '', language);
        if (errInfo) {
          tcErrorLine = errInfo.line;
          tcErrorColumn = errInfo.column;
          tcErrorReason = errInfo.reason;
          tcErrorType = errInfo.type;
          tcFileName = errInfo.fileName;
          tcSuggestion = errInfo.suggestion;
        }

        const failedInfo = {
          index: i + 1,
          verdict: tcVerdict,
          isHidden: tc.is_hidden,
          input: tc.is_hidden ? '[Hidden Test Case]' : (tc.input ? tc.input.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : ''),
          expected: tc.is_hidden ? '[Hidden Test Case]' : (tc.expected_output ? tc.expected_output.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : ''),
          actual: result.stderr || result.verdict,
          errorLine: tcErrorLine,
          errorColumn: tcErrorColumn,
          errorReason: tcErrorReason,
          errorType: tcErrorType,
          fileName: tcFileName,
          suggestion: tcSuggestion
        };

        testCaseResults.push(failedInfo);
        
        if (!failedTestCase || VERDICT_PRIORITY[tcVerdict] < VERDICT_PRIORITY[failedTestCase.verdict]) {
          failedTestCase = failedInfo;
        }
      } else {
        // Successful execution, strictly compare outputs
        const normalizedActual = normalizeOutput(result.stdout);
        const unescapedExpected = tc.expected_output ? tc.expected_output.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : '';
        const normalizedExpected = normalizeOutput(unescapedExpected);

        if (normalizedActual === normalizedExpected) {
          passedCount++;
          testCaseResults.push({
            index: i + 1,
            verdict: 'Accepted',
            isHidden: tc.is_hidden
          });
        } else {
          tcVerdict = 'Wrong Answer';
          const failedInfo = {
            index: i + 1,
            verdict: 'Wrong Answer',
            isHidden: tc.is_hidden,
            input: tc.is_hidden ? '[Hidden Test Case]' : (tc.input ? tc.input.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : ''),
            expected: tc.is_hidden ? '[Hidden Test Case]' : (tc.expected_output ? tc.expected_output.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r') : ''),
            actual: tc.is_hidden ? '[Hidden Test Case]' : result.stdout
          };

          testCaseResults.push(failedInfo);

          if (!failedTestCase || VERDICT_PRIORITY['Wrong Answer'] < VERDICT_PRIORITY[failedTestCase.verdict]) {
            failedTestCase = failedInfo;
          }
        }
      }

      totalTime += result.executionTime;
      if (result.memoryUsage > maxMemory) {
        maxMemory = result.memoryUsage;
      }
    }

    // Resolve final verdict based on priority
    const finalVerdict = resolveFinalVerdict(testCaseResults);
    const averageTime = testCases.length > 0 ? Math.round(totalTime / testCases.length) : 0;

    return {
      verdict: finalVerdict,
      executionTime: averageTime,
      memoryUsage: maxMemory,
      passedTestCases: passedCount,
      totalTestCases: testCases.length,
      failedTestCase,
      testCaseResults
    };
  } catch (error) {
    console.error('Error running judge:', error);
    return {
      verdict: 'Runtime Error',
      executionTime: 0,
      memoryUsage: 0,
      passedTestCases: 0,
      totalTestCases: 0,
      testCaseResults: [],
      details: error.message
    };
  }
};
