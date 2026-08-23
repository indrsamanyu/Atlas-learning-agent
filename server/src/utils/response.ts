import { Response } from 'express';

/** Send a successful JSON response in the standard shape. */
export const sendSuccess = <T>(res: Response, data: T, statusCode = 200): void => {
  res.status(statusCode).json({ success: true, data });
};

/** Send an error JSON response (prefer throwing AppError + next(err) in async handlers). */
export const sendError = (res: Response, message: string, statusCode = 400): void => {
  res.status(statusCode).json({ success: false, message });
};
