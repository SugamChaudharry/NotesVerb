import { asyncHandler, createErrorResponse, createSuccessResponse } from "@shared/utils";
import { AuthService } from "./auth.service";
import type { Request, Response, RequestHandler } from "express";

const authService = new AuthService();

export const register: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return createErrorResponse("Email and password are required");
  }

  const tokens = await authService.register(email, password);

  return res
    .status(201)
    .json(createSuccessResponse(tokens, "User registered successfully"));
});


export const login: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return createErrorResponse("Email and password are required");
  }

  const tokens = await authService.login(email, password);

  return res.status(201).json(createSuccessResponse(tokens, "user login successfully"))

});

export const refreshTokens: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshToken(refreshToken);

    return res
      .status(200)
      .json(createSuccessResponse(tokens, "Tokens refreshed successfully"));
  }
);
export const logout: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refrshToken } = req.body
  await authService.logout(refrshToken);


  return res
    .status(200)
    .json(createSuccessResponse(null, "User logged out successfully"));
});

export const validateToken: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json(createErrorResponse("No token provided"));
    }

    const payload = await authService.validateToken(token);

    return res
      .status(200)
      .json(createSuccessResponse(payload, "Token is valid"));
  }
);

export const getProfile: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json(createErrorResponse("Unauthorized"));
  }

  const user = await authService.getUserById(userId);

  if (!user) {
    return res.status(404).json(createErrorResponse("User not found"));
  }

  return res
    .status(200)
    .json(createSuccessResponse(user, "User profile retrieved"));
});

export const deleteAccount: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json(createErrorResponse("Unauthorized"));
  }

  await authService.deleteUser(userId);

  return res
    .status(200)
    .json(createSuccessResponse(null, "Account deleted successfully"));
});
