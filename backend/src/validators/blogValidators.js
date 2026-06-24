const Joi = require("joi");

const createBlogSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).required().messages({
    "string.min": "Title must be at least 5 characters",
    "string.max": "Title cannot exceed 200 characters",
    "any.required": "Blog title is required",
  }),

  content: Joi.string().min(50).required().messages({
    "string.min": "Content must be at least 50 characters",
    "any.required": "Blog content is required",
  }),

  excerpt: Joi.string().max(500).optional().allow(""),

  coverImage: Joi.string().uri().optional().allow(""),

  tags: Joi.array().items(Joi.string().trim()).max(10).optional(),

  category: Joi.string().trim().max(50).optional(),

  status: Joi.string().valid("draft", "published").optional(),
});

const updateBlogSchema = Joi.object({
  title: Joi.string().trim().min(5).max(200).optional(),

  content: Joi.string().min(50).optional(),

  excerpt: Joi.string().max(500).optional().allow(""),

  coverImage: Joi.string().uri().optional().allow(""),

  tags: Joi.array().items(Joi.string().trim()).max(10).optional(),

  category: Joi.string().trim().max(50).optional(),

  status: Joi.string().valid("draft", "published").optional(),
}).min(1); // At least one field required for update

const blogQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().optional().allow(""),
  tags: Joi.string().optional(),
  category: Joi.string().optional(),
  author: Joi.string().optional(),
  status: Joi.string().valid("draft", "published").optional(),
  sortBy: Joi.string()
    .valid("createdAt", "updatedAt", "views", "likesCount", "title")
    .optional(),
  sortOrder: Joi.string().valid("asc", "desc").optional(),
});

module.exports = { createBlogSchema, updateBlogSchema, blogQuerySchema };
