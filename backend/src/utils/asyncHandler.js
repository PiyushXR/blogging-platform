/**
 * asyncHandler - wraps async route handlers to eliminate try/catch boilerplate
 * Passes any thrown error to Express's next() for global error handling
 *
 * @param {Function} fn - Async controller function
 * @returns {Function} Express middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
