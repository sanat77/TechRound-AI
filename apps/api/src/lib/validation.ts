import { AppError } from "./errors.js";

/**
 * Validates that a value is one of the allowed enum values.
 * Throws a 400 AppError if invalid.
 */
export function validateEnum<T extends string>(
  value: unknown,
  allowed: T[],
  fieldName: string
): T {
  if (!value || !allowed.includes(value as T)) {
    throw new AppError(400, "BAD_REQUEST", `Valid ${fieldName} is required (${allowed.join(", ")})`);
  }
  return value as T;
}
