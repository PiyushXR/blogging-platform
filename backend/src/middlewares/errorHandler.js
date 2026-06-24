const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const { HTTP_STATUS } = require("../constants");

/**
 * Converts various error types into a standardized ApiError
 */
const normalizeError = (err) => {
  // Already a handled ApiError
  if (err instanceof ApiError) return err;

  // Mongoose CastError (e.g., invalid ObjectId)
  if (err.name === "CastError") {
    return new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Invalid ${err.path}: "${err.value}"`
    );
  }

  // Mongoose ValidationError
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError(HTTP_STATUS.BAD_REQUEST, "Validation failed", errors);
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return new ApiError(
      HTTP_STATUS.CONFLICT,
      `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
    );
  }

  // JWT errors (should mostly be caught in auth middleware, but just in case)
  if (err.name === "JsonWebTokenError") {
    return new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid token");
  }
  if (err.name === "TokenExpiredError") {
    return new ApiError(HTTP_STATUS.UNAUTHORIZED, "Token has expired");
  }

  // Unknown error – treat as internal server error
  return new ApiError(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    process.env.NODE_ENV === "production"
      ? "Something went wrong. Please try again later."
      : err.message || "Internal Server Error"
  );
};

/**
 * Global error handling middleware (must have 4 arguments for Express to treat it as error handler)
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const apiError = normalizeError(err);

  // Log error details in non-production environments
  if (process.env.NODE_ENV !== "production") {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  } else if (apiError.statusCode >= 500) {
    // In production, still log server errors
    console.error(`[SERVER ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  }

  return res.status(apiError.statusCode).json({
    success: false,
    statusCode: apiError.statusCode,
    message: apiError.message,
    errors: apiError.errors.length > 0 ? apiError.errors : undefined,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

/**
 * 404 Not Found handler – register AFTER all routes
 */
const notFound = (req, res, next) => {
  next(
    new ApiError(
      HTTP_STATUS.NOT_FOUND,
      `Route not found: ${req.method} ${req.originalUrl}`
    )
  );
};

module.exports = { errorHandler, notFound };
