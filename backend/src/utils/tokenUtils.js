const jwt = require("jsonwebtoken");
const ApiError = require("./ApiError");
const { HTTP_STATUS } = require("../constants");

/**
 * Generate a signed JWT token
 * @param {Object} payload - Data to embed in the token
 * @param {string} secret - Signing secret
 * @param {string} expiresIn - Expiry string e.g. "15m", "7d"
 * @returns {string} Signed JWT
 */
const generateToken = (payload, secret, expiresIn) => {
  return jwt.sign(payload, secret, { expiresIn });
};

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT string
 * @param {string} secret - Secret used during signing
 * @returns {Object} Decoded payload
 */
const verifyToken = (token, secret) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Token has expired");
    }
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid token");
  }
};

/**
 * Generate both access and refresh tokens for a user
 * @param {Object} user - Mongoose user document
 * @returns {{ accessToken: string, refreshToken: string }}
 */
const generateTokenPair = (user) => {
  const payload = {
    _id: user._id,
    email: user.email,
    username: user.username,
    role: user.role,
  };

  const accessToken = generateToken(
    payload,
    process.env.ACCESS_TOKEN_SECRET,
    process.env.ACCESS_TOKEN_EXPIRY || "15m"
  );

  const refreshToken = generateToken(
    { _id: user._id },
    process.env.REFRESH_TOKEN_SECRET,
    process.env.REFRESH_TOKEN_EXPIRY || "7d"
  );

  return { accessToken, refreshToken };
};

module.exports = { generateToken, verifyToken, generateTokenPair };
