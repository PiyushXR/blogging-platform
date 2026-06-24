const Joi = require("joi");

const addCommentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(2000).required().messages({
    "string.min": "Comment cannot be empty",
    "string.max": "Comment cannot exceed 2000 characters",
    "any.required": "Comment content is required",
  }),

  parentComment: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      "string.pattern.base": "Invalid parent comment ID",
    }),
});

const editCommentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(2000).required().messages({
    "string.min": "Comment cannot be empty",
    "string.max": "Comment cannot exceed 2000 characters",
    "any.required": "Comment content is required",
  }),
});

module.exports = { addCommentSchema, editCommentSchema };
