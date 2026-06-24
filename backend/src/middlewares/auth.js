const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { verifyToken } = require("../utils/tokenUtils");
const { HTTP_STATUS } = require("../constants");

/**
 * authenticate - Verifies the JWT access token from cookies or Authorization header.
 * Attaches the full user document to req.user.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Check httpOnly cookie first
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }
  // 2. Fall back to Authorization Bearer header
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Authentication required. Please log in."
    );
  }

  // Verify and decode token
  const decoded = verifyToken(token, process.env.ACCESS_TOKEN_SECRET);

  // Fetch user from DB to ensure they still exist and are active
  const user = await User.findById(decoded._id).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "User belonging to this token no longer exists"
    );
  }

  if (!user.isActive) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Your account has been deactivated. Please contact support."
    );
  }

  req.user = user;
  next();
});

/**
 * authorizeRoles - Restrict route access to specific roles.
 * Must be used AFTER authenticate.
 * @param {...string} roles - Allowed roles e.g. "admin", "user"
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return next(
        new ApiError(
          HTTP_STATUS.FORBIDDEN,
          `Access denied. Required role(s): ${roles.join(", ")}`
        )
      );
    }
    next();
  };
};

module.exports = { authenticate, authorizeRoles };
