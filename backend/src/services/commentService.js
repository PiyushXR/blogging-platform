const Comment = require("../models/Comment");
const Blog = require("../models/Blog");
const ApiError = require("../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginationUtils");
const { HTTP_STATUS } = require("../constants");

/**
 * Add a comment to a blog post
 */
const addComment = async (blogId, authorId, { content, parentComment }) => {
  // Verify the blog exists and is published
  const blog = await Blog.findById(blogId);
  if (!blog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
  }
  if (blog.status !== "published") {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "Cannot comment on an unpublished blog"
    );
  }

  // If replying, verify the parent comment exists on this blog
  if (parentComment) {
    const parent = await Comment.findOne({ _id: parentComment, blog: blogId });
    if (!parent) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Parent comment not found on this blog"
      );
    }
  }

  const comment = await Comment.create({
    content,
    blog: blogId,
    author: authorId,
    parentComment: parentComment || null,
  });

  return Comment.findById(comment._id).populate(
    "author",
    "username fullName avatar"
  );
};

/**
 * Get all top-level comments for a blog (with pagination)
 * Replies can be fetched separately by parentComment
 */
const getCommentsByBlog = async (blogId, query) => {
  // Verify blog exists
  const blog = await Blog.findById(blogId);
  if (!blog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
  }

  const { page, limit, skip } = getPaginationParams(query);

  const filter = {
    blog: blogId,
    parentComment: null,   // Top-level only
    isDeleted: false,
  };

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .populate("author", "username fullName avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Comment.countDocuments(filter),
  ]);

  // Fetch replies for each top-level comment
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({
        parentComment: comment._id,
        isDeleted: false,
      })
        .populate("author", "username fullName avatar")
        .sort({ createdAt: 1 });

      return {
        ...comment.toObject(),
        replies,
      };
    })
  );

  return {
    comments: commentsWithReplies,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

/**
 * Edit an existing comment
 */
const editComment = async (commentId, requestingUser, { content }) => {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Comment not found");
  }

  if (comment.isDeleted) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Cannot edit a deleted comment");
  }

  // Only the author can edit their own comment
  if (comment.author.toString() !== requestingUser._id.toString()) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You are not authorized to edit this comment"
    );
  }

  comment.content = content;
  comment.isEdited = true;
  await comment.save();

  return Comment.findById(comment._id).populate(
    "author",
    "username fullName avatar"
  );
};

/**
 * Delete a comment (soft-delete to preserve thread structure)
 */
const deleteComment = async (commentId, requestingUser) => {
  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Comment not found");
  }

  // Author or admin can delete
  if (
    comment.author.toString() !== requestingUser._id.toString() &&
    requestingUser.role !== "admin"
  ) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You are not authorized to delete this comment"
    );
  }

  // Soft-delete: preserve record for thread integrity
  comment.isDeleted = true;
  comment.content = "[This comment has been deleted]";
  await comment.save({ validateBeforeSave: false });

  // Decrement blog's commentsCount
  await Blog.findByIdAndUpdate(comment.blog, {
    $inc: { commentsCount: -1 },
  });

  return { commentId };
};

module.exports = {
  addComment,
  getCommentsByBlog,
  editComment,
  deleteComment,
};
