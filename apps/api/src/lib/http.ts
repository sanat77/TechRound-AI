import type { Response } from "express";
import type { ApiSuccess, ApiError } from "@techround/shared";

export function sendSuccess<T>(res: Response, data: T, status = 200): void {
  const body: ApiSuccess<T> = { ok: true, data };
  res.status(status).json(body);
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string
): void {
  const body: ApiError = { ok: false, error: { code, message } };
  res.status(status).json(body);
}
