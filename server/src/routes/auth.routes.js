import { Router } from "express";
import { register, login, getCurrentUser, logout, googleAuth, linkGoogle } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { registerSchema, loginSchema, googleAuthSchema, linkGoogleSchema } from "../validators/auth.validator.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/register", registerLimiter, validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", logout);
router.post("/google", loginLimiter, validate(googleAuthSchema), googleAuth);
router.post("/google/link", authenticate, loginLimiter, validate(linkGoogleSchema), linkGoogle);

export default router;