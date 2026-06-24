const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { generateTokenPair, verifyToken } = require("../utils/tokenUtils");
const { HTTP_STATUS, COOKIE_OPTIONS } = require("../constants");

/**
 * Register a new user
 */
const registerUser = async ({ username, email, password, fullName, bio }) => {
  // Check for existing user with same email or username
  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    const field = existingUser.email === email ? "Email" : "Username";
    throw new ApiError(HTTP_STATUS.CONFLICT, `${field} is already in use`);
  }

  // Create user (password is hashed in the pre-save hook)
  const user = await User.create({ username, email, password, fullName, bio });

  return user.toSafeObject();
};

/**
 * Login a user and issue token pair
 */
const loginUser = async ({ email, password }) => {
  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    // Avoid leaking whether the email exists
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Your account has been deactivated"
    );
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid email or password");
  }

  const { accessToken, refreshToken } = generateTokenPair(user);

  // Persist hashed refresh token reference in DB
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user: user.toSafeObject(), accessToken, refreshToken };
};

/**
 * Refresh access token using a valid refresh token
 */
const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Refresh token is required");
  }

  // Verify the incoming refresh token
  const decoded = verifyToken(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
  );

  // Find user and verify stored refresh token matches
  const user = await User.findById(decoded._id).select("+refreshToken");

  if (!user) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid refresh token");
  }

  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Refresh token is invalid or has been revoked"
    );
  }

  // Issue a fresh token pair (token rotation)
  const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user);

  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken: newRefreshToken };
};

/**
 * Logout a user by clearing the stored refresh token
 */
const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(
    userId,
    { $unset: { refreshToken: 1 } },
    { new: true }
  );
};

/**
 * Get authenticated user's profile
 */
const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }
  return user.toSafeObject();
};

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getMe,
};
