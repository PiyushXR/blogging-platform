const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { authenticate } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { registerSchema, loginSchema } = require("../validators/authValidators");

// POST /api/auth/register
router.post("/register", validate(registerSchema), authController.register);

// POST /api/auth/login
router.post("/login", validate(loginSchema), authController.login);

// POST /api/auth/refresh-token
router.post("/refresh-token", authController.refreshToken);

// POST /api/auth/logout  (protected)
router.post("/logout", authenticate, authController.logout);

// GET /api/auth/me  (protected)
router.get("/me", authenticate, authController.getMe);

module.exports = router;
