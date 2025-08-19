import { ApiErrorType, JwtTokenType, logError } from '@shared/types';
import { createErrorResponse } from '@shared/utils';
import { CorsOptions } from 'cors'
import { Response, Request, NextFunction, Router } from 'express';
import JWT from "jsonwebtoken"

export function corsOptions(env: NodeJS.ProcessEnv): CorsOptions {
  return {
    origin: [/^https:\/\/.*.sugamwtw\.tech$/, 'http://localhost:3000'],
    credentials: env.CORS_CREDENTIALS === 'true',
  }
}



declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer token

  if (!token) {
    res.status(401).json(createErrorResponse("Access token required"));
    return;
  }

  const jwtSecret = process.env.ACCESS_TOKEN_SECRET;
  if (!jwtSecret) {
    logError(new Error("JWT_SECRET is not defined"));
    res.status(500).json(createErrorResponse("Internal Server Error"));
    return;
  }

  JWT.verify(token, jwtSecret, (err: any, decoded: any): void => {
    if (err) {
      res.status(403).json(createErrorResponse("Invalid token"));
      return
    }

    req.user = decoded as JwtTokenType; // Attach user info to request
    next();
  });

  return;
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function validateRequest(schema: any) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });

      return
    }

    next();
    return; // ✅ Fixes TS7030
  };
}

export function errorHandler(
  error: ApiErrorType,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logError(error, {
    method: req.method,
    url: req.url,
    body: req.body,
    params: req.params,
    query: req.query,
  });

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal Server Error";

  res.status(statusCode).json(createErrorResponse(message));

  next();
}

export function healthCheck(req: Request, res: Response) {
  return res.json({ status: "ok", timestamp: new Date().toISOString() });
}
