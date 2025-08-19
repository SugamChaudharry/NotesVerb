import { Router, type Router as RouterType } from "express";
import * as authController from "./controller";
import { authenticateToken, healthCheck, validateRequest } from "@shared/middlewares";
import { loginSchema, refreshTokenSchema, registerSchema } from "./validation";

const router: RouterType = Router();

router.get("/healthCheck", healthCheck)
router.post(
  "/register",
  validateRequest(registerSchema),
  authController.register
);
router.post("/login", validateRequest(loginSchema), authController.login);
router.post(
  "/refresh",
  validateRequest(refreshTokenSchema),
  authController.refreshTokens
);
router.post(
  "/logout",
  validateRequest(refreshTokenSchema),
  authController.logout
);

// Token validation endpoint ( for other services to validate tokens )
router.post("/validate", authController.validateToken);

// Protected routes
router.get("/profile", authenticateToken, authController.getProfile);
router.delete("/profile", authenticateToken, authController.deleteAccount);

export default router;
