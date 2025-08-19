import { JwtPayload } from "jsonwebtoken";

export interface User {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponseType<T = any> {
  success: boolean;
  data?: T;
  massage?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface AuthTokens {
  accessToken: string,
  refreshToken: string
}

export interface JwtTokenType extends JwtPayload {
  userId: string
}


export class ApiErrorType extends Error {
  public statusCode: number;
  public errors?: unknown[];
  public success: boolean = false;

  constructor(
    message: string = "Something went wrong",
    statusCode: number = 500,
    errors?: unknown[],
    stack?: string
  ) {
    super(message);

    this.name = "ApiErrorType";
    this.statusCode = statusCode;
    this.errors = errors;

    // Restore prototype chain (important for extending Error in TS)
    Object.setPrototypeOf(this, new.target.prototype);

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export function logError(error: Error, context?: Record<string, any>): void {
  console.error("Error occurred", {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
  });
}
