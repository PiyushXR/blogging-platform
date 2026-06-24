const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const blogService = require("../services/blogService");
const { HTTP_STATUS } = require("../constants");

/**
 * POST /api/blogs
 * Protected - authenticated users only
 */
const createBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.createBlog(req.user._id, req.body);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, { blog }, "Blog created successfully"));
});

/**
 * GET /api/blogs
 * Public - returns published blogs; authenticated users see their own drafts too
 */
const getAllBlogs = asyncHandler(async (req, res) => {
  const { blogs, pagination } = await blogService.getAllBlogs(
    req.query,
    req.user || null
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { blogs, pagination },
        "Blogs fetched successfully"
      )
    );
});

/**
 * GET /api/blogs/:identifier
 * Public - identifier can be ObjectId or slug
 */
const getBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.getBlogById(
    req.params.identifier,
    req.user || null
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, { blog }, "Blog fetched successfully"));
});

/**
 * PATCH /api/blogs/:id
 * Protected - only author or admin
 */
const updateBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.updateBlog(
    req.params.id,
    req.user,
    req.body
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, { blog }, "Blog updated successfully"));
});

/**
 * DELETE /api/blogs/:id
 * Protected - only author or admin
 */
const deleteBlog = asyncHandler(async (req, res) => {
  await blogService.deleteBlog(req.params.id, req.user);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, "Blog deleted successfully"));
});

module.exports = { createBlog, getAllBlogs, getBlog, updateBlog, deleteBlog };
