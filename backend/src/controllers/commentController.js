const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const commentService = require("../services/commentService");
const { HTTP_STATUS } = require("../constants");

/**
 * POST /api/blogs/:blogId/comments
 * Protected
 */
const addComment = asyncHandler(async (req, res) => {
  const comment = await commentService.addComment(
    req.params.blogId,
    req.user._id,
    req.body
  );

  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(HTTP_STATUS.CREATED, { comment }, "Comment added successfully")
    );
});

/**
 * GET /api/blogs/:blogId/comments
 * Public
 */
const getComments = asyncHandler(async (req, res) => {
  const { comments, pagination } = await commentService.getCommentsByBlog(
    req.params.blogId,
    req.query
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { comments, pagination },
        "Comments fetched successfully"
      )
    );
});

/**
 * PATCH /api/comments/:commentId
 * Protected - only comment author
 */
const editComment = asyncHandler(async (req, res) => {
  const comment = await commentService.editComment(
    req.params.commentId,
    req.user,
    req.body
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, { comment }, "Comment updated successfully")
    );
});

/**
 * DELETE /api/comments/:commentId
 * Protected - comment author or admin
 */
const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.commentId, req.user);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, "Comment deleted successfully"));
});

module.exports = { addComment, getComments, editComment, deleteComment };
