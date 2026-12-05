import { config } from './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { requestLogger } from './middleware/requestLogger.js';
import { requestCounterMiddleware } from './controllers/healthController.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { logger } from './utils/logger.js';

// Feature routers
import authRoutes from './routes/authRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import contestRoutes from './routes/contestRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

const app = express();
const PORT = config.PORT;

// Middleware security stack
app.use(helmet());
app.use(cors());
app.use(express.json());

// Loggers & rate limiters
app.use(requestLogger);
app.use(requestCounterMiddleware);
app.use(apiLimiter);

// Bind feature routes
app.use('/auth', authRoutes);
app.use('/problems', problemRoutes);
app.use('/contests', contestRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/ai', aiRoutes);
app.use('/', healthRoutes);
app.use('/', submissionRoutes);

// Global Error Handler
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  logger.info('SERVER', `Platform backend successfully listening on port ${PORT}`);
  logger.info('SERVER', `Database target: ${config.SUPABASE_URL}`);
  logger.info('SERVER', `AI Simulator status: ${config.AI_SIMULATOR}`);
});

// Process lifecycle management (graceful shutdowns)
const gracefulShutdown = (signal) => {
  logger.warn('SERVER', `Received ${signal}. Starting graceful shutdown procedure...`);
  server.close(() => {
    logger.info('SERVER', 'Express HTTP server closed successfully.');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('SERVER', 'Graceful shutdown timed out. Forcing termination.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('SERVER', 'Unhandled Promise Rejection caught:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('SERVER', 'Uncaught Exception triggered:', error);
  gracefulShutdown('uncaughtException');
});
