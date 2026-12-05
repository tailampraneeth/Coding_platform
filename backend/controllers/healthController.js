import { supabase } from '../config/supabaseClient.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';
import { execSync } from 'child_process';
import { getCompilerStatus } from '../sandbox/runner.js';

const startTime = Date.now();
let requestCount = 0;
let submissionCount = 0;

export const requestCounterMiddleware = (req, res, next) => {
  requestCount++;
  if (req.path === '/submit' && req.method === 'POST') {
    submissionCount++;
  }
  next();
};

export const getHealth = async (req, res, next) => {
  try {
    const dbStart = Date.now();
    const { error } = await supabase.from('users').select('id').limit(1);
    const dbLatency = Date.now() - dbStart;

    const dbStatus = error ? 'disconnected' : 'connected';

    const compilerStatus = getCompilerStatus();
    const judgeReady = compilerStatus.c === 'Available' && 
                       compilerStatus.cpp === 'Available' && 
                       compilerStatus.java === 'Available' && 
                       compilerStatus.python === 'Available' && 
                       compilerStatus.javascript === 'Available';

    const payload = {
      status: 'ok',
      database: dbStatus,
      judge: judgeReady ? 'ready' : 'degraded',
      dbLatencyMs: dbLatency,
      serverUptimeSec: Math.floor((Date.now() - startTime) / 1000),
      version: '1.1.0',
      compilers: {
        GCC: compilerStatus.c,
        "G++": compilerStatus.cpp,
        Java: compilerStatus.java,
        Python: compilerStatus.python,
        Node: compilerStatus.javascript
      },
      timestamp: new Date().toISOString()
    };

    logger.info('HEALTH', `Health status: ${payload.status}, Database: ${payload.database}, Judge: ${payload.judge}`);
    return sendSuccess(res, payload, 'System health diagnostics loaded');
  } catch (err) {
    logger.error('HEALTH', 'Health diagnostics failed', err);
    return sendError(res, 'System diagnostics check failed.', err, 500);
  }
};

export const getMetrics = (req, res, next) => {
  const payload = {
    uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    totalRequests: requestCount,
    codeSubmissions: submissionCount,
    timestamp: new Date().toISOString()
  };
  return sendSuccess(res, payload, 'System performance metrics loaded');
};
