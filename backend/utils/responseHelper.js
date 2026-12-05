export const sendSuccess = (res, data = {}, message = '', status = 200) => {
  return res.status(status).json({
    success: true,
    data,
    message
  });
};

export const sendError = (res, message = 'An error occurred', error = null, status = 400) => {
  const errDetail = error instanceof Error ? error.message : error;
  return res.status(status).json({
    success: false,
    message,
    error: errDetail || 'Error details unspecified',
    status
  });
};
