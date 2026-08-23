import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { AppError } from '../utils/AppError';

/**
 * Central error-handling middleware.
 * Must be registered LAST in the Express middleware chain.
 *
 * Handles:
 *  - AppError     → operational errors with explicit status codes
 *  - ZodError     → validation failures (400) with field-level detail
 *  - Prisma P2025 → record not found (404)
 *  - Prisma P2002 → unique constraint violation (409)
 *  - Prisma P2003 → foreign key constraint (400)
 *  - All others   → 500 with a generic message (never leak internals)
 */
export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // Operational errors (AppError)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  // Prisma known request errors
  if (err instanceof PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2025':
        res.status(404).json({ success: false, message: 'Record not found' });
        return;
      case 'P2002':
        res.status(409).json({
          success: false,
          message: 'A record with this value already exists',
        });
        return;
      case 'P2003':
        res.status(400).json({ success: false, message: 'Related record not found' });
        return;
      default:
        break;
    }
  }

  // Unexpected errors — log internally, send generic response
  console.error('[Unhandled Error]', err);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
  });
};
