const ApiError = require("../utils/ApiError");
const { HTTP_STATUS } = require("../constants");

/**
 * Generic Joi validation middleware factory
 * @param {Joi.Schema} schema - Joi schema to validate against
 * @param {string} source - Where to validate: "body" | "query" | "params"
 * @returns {Function} Express middleware
 */
const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,   // Collect all errors, not just the first
      stripUnknown: true,  // Remove unknown fields
      convert: true,       // Type coercion (e.g. string "1" → number 1)
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message.replace(/['"]/g, ""),
      }));

      return next(
        new ApiError(
          HTTP_STATUS.UNPROCESSABLE_ENTITY,
          "Validation failed",
          errors
        )
      );
    }

    // Replace request data with sanitized/coerced value
    req[source] = value;
    next();
  };
};

module.exports = validate;
