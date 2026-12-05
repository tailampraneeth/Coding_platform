export const logger = {
  info: (category, message, ...meta) => {
    console.log(`[${new Date().toISOString()}] [INFO] [${category}] ${message}`, ...meta);
  },
  warn: (category, message, ...meta) => {
    console.warn(`[${new Date().toISOString()}] [WARN] [${category}] ${message}`, ...meta);
  },
  error: (category, message, error = null, ...meta) => {
    const errDetail = error instanceof Error ? error.stack : error;
    console.error(`[${new Date().toISOString()}] [ERROR] [${category}] ${message}`, errDetail || '', ...meta);
  },
  debug: (category, message, ...meta) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] [DEBUG] [${category}] ${message}`, ...meta);
    }
  }
};
