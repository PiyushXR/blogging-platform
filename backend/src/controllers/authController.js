const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/authService");
const { HTTP_STATUS, COOKIE_OPTIONS } = require("../constants");

/**
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, { user }, "Account created successfully"));
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  return res
    .status(HTTP_STATUS.OK)
    .cookie("accessToken", accessToken, COOKIE_OPTIONS)
    .cookie("refreshToken", refreshToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { user, accessToken, refreshToken },
        "Logged in successfully"
      )
    );
});

/**
 * POST /api/auth/refresh-token
 */
const refreshToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  const { accessToken, refreshToken: newRefreshToken } =
    await authService.refreshAccessToken(incomingRefreshToken);

  return res
    .status(HTTP_STATUS.OK)
    .cookie("accessToken", accessToken, COOKIE_OPTIONS)
    .cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { accessToken, refreshToken: newRefreshToken },
        "Tokens refreshed successfully"
      )
    );
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id);

  const clearOptions = { httpOnly: true, secure: COOKIE_OPTIONS.secure };

  return res
    .status(HTTP_STATUS.OK)
    .clearCookie("accessToken", clearOptions)
    .clearCookie("refreshToken", clearOptions)
    .json(new ApiResponse(HTTP_STATUS.OK, null, "Logged out successfully"));
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, { user }, "Profile fetched successfully"));
});

module.exports = { register, login, refreshToken, logout, getMe };
