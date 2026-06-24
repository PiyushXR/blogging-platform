const express = require("express");
const router = express.Router();

const commentController = require("../controllers/commentController");
const { authenticate } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { editCommentSchema } = require("../validators/commentValidators");

// PATCH  /api/comments/:commentId  – protected (author only)
router.patch(
  "/:commentId",
  authenticate,
  validate(editCommentSchema),
  commentController.editComment
);

// DELETE /api/comments/:commentId  – protected (author or admin)
router.delete("/:commentId", authenticate, commentController.deleteComment);

module.exports = router;
