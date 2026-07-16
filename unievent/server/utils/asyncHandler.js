/**
 * Wraps an async Express route handler so that any thrown error or
 * rejected promise is automatically passed to next(), reaching our
 * centralized error handler middleware instead of crashing the server.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
