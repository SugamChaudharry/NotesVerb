import { NextFunction, Request, Response } from "express";
import { ApiErrorType, ApiResponseType } from "../types";

export function ApiResponse<T>(
  success: boolean,
  data?: T,
  massage?: string,
  error?: string,
): ApiResponseType<T> {
  return {
    success,
    data,
    massage,
    error,
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch((error) => next(error))
  }
}

export function ApiError(
  message: string,
  statusCode: number = 500,
  errors?: unknown[],
): ApiErrorType {
  return new ApiErrorType(message, statusCode, errors);
}

export function createSuccessResponse<T>(
  data: T,
  message?: string
): ApiResponseType<T> {
  return ApiResponse(true, data, message);
}

export function createErrorResponse(error: string): ApiResponseType {
  return ApiResponse(false, undefined, undefined, error);
}
