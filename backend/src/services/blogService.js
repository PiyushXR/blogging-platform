const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const ApiError = require("../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginationUtils");
const { HTTP_STATUS } = require("../constants");

/**
 * Create a new blog post
 */
const createBlog = async (authorId, blogData) => {
  const blog = await Blog.create({ ...blogData, author: authorId });

  return Blog.findById(blog._id).populate("author", "username fullName avatar");
};

/**
 * Get all published blogs with search, filter, and pagination
 */
const getAllBlogs = async (query, requestingUser = null) => {
  const {
    search,
    tags,
    category,
    author,
    status,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const { page, limit, skip } = getPaginationParams(query);

  // Build filter
  const filter = {};

  // Non-admins can only see published blogs unless it's their own
  if (!requestingUser || requestingUser.role !== "admin") {
    if (requestingUser) {
      filter.$or = [
        { status: "published" },
        { author: requestingUser._id, status: "draft" },
      ];
    } else {
      filter.status = "published";
    }
  } else if (status) {
    filter.status = status;
  }

  // Full-text search (uses the text index on title, content, tags)
  if (search && search.trim()) {
    filter.$text = { $search: search.trim() };
  }

  // Filter by tags (comma-separated)
  if (tags) {
    const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (tagList.length > 0) {
      filter.tags = { $in: tagList };
    }
  }

  if (category) filter.category = new RegExp(category, "i");
  if (author) filter.author = author;

  // Sort
  const allowedSortFields = ["createdAt", "updatedAt", "views", "likesCount", "title"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const sortDirection = sortOrder === "asc" ? 1 : -1;
  const sort = { [sortField]: sortDirection };

  const [blogs, total] = await Promise.all([
    Blog.find(filter)
      .populate("author", "username fullName avatar")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select("-content"), // Exclude full content in list view
    Blog.countDocuments(filter),
  ]);

  return {
    blogs,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

/**
 * Get a single blog by ID or slug
 */
const getBlogById = async (identifier, requestingUser = null) => {
  // Support both ObjectId and slug lookup
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(identifier);
  const filter = isObjectId ? { _id: identifier } : { slug: identifier };

  const blog = await Blog.findOne(filter).populate(
    "author",
    "username fullName avatar bio"
  );

  if (!blog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
  }

  // Access control: drafts only visible to author or admin
  if (blog.status === "draft") {
    if (
      !requestingUser ||
      (requestingUser._id.toString() !== blog.author._id.toString() &&
        requestingUser.role !== "admin")
    ) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
    }
  }

  // Increment view count asynchronously (non-blocking)
  Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } }).catch(console.error);

  return blog;
};

/**
 * Update a blog post
 */
const updateBlog = async (blogId, requestingUser, updateData) => {
  const blog = await Blog.findById(blogId);

  if (!blog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
  }

  // Only the author or admin can update
  if (
    blog.author.toString() !== requestingUser._id.toString() &&
    requestingUser.role !== "admin"
  ) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You are not authorized to update this blog"
    );
  }

  const updatedBlog = await Blog.findByIdAndUpdate(
    blogId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate("author", "username fullName avatar");

  return updatedBlog;
};

/**
 * Delete a blog post (also deletes associated comments)
 */
const deleteBlog = async (blogId, requestingUser) => {
  const blog = await Blog.findById(blogId);

  if (!blog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Blog not found");
  }

  // Only the author or admin can delete
  if (
    blog.author.toString() !== requestingUser._id.toString() &&
    requestingUser.role !== "admin"
  ) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You are not authorized to delete this blog"
    );
  }

  // Delete blog and all its comments in parallel
  await Promise.all([
    Blog.findByIdAndDelete(blogId),
    Comment.deleteMany({ blog: blogId }),
  ]);

  return { blogId };
};

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
};
