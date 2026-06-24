const express = require("express");
const router = express.Router();

const blogController = require("../controllers/blogController");
const commentController = require("../controllers/commentController");
const { authenticate } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createBlogSchema,
  updateBlogSchema,
  blogQuerySchema,
} = require("../validators/blogValidators");
const {
  addCommentSchema,
} = require("../validators/commentValidators");

// ─── Blog routes ─────────────────────────────────────────────────────────────

// GET  /api/blogs         – public (with optional auth for draft visibility)
router.get(
  "/",
  (req, res, next) => {
    // Soft-authenticate: attach user if token present, don't block if absent
    const token =
      req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);
    if (token) {
      return authenticate(req, res, next);
    }
    next();
  },
  validate(blogQuerySchema, "query"),
  blogController.getAllBlogs
);

// POST /api/blogs         – protected
router.post("/", authenticate, validate(createBlogSchema), blogController.createBlog);

// GET  /api/blogs/:identifier  – public (identifier = id or slug)
router.get(
  "/:identifier",
  (req, res, next) => {
    const token =
      req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);
    if (token) {
      return authenticate(req, res, next);
    }
    next();
  },
  blogController.getBlog
);

// PATCH /api/blogs/:id    – protected
router.patch(
  "/:id",
  authenticate,
  validate(updateBlogSchema),
  blogController.updateBlog
);

// DELETE /api/blogs/:id   – protected
router.delete("/:id", authenticate, blogController.deleteBlog);

// ─── Comment sub-routes ───────────────────────────────────────────────────────

// GET  /api/blogs/:blogId/comments  – public
router.get("/:blogId/comments", commentController.getComments);

// POST /api/blogs/:blogId/comments  – protected
router.post(
  "/:blogId/comments",
  authenticate,
  validate(addCommentSchema),
  commentController.addComment
);

module.exports = router;
