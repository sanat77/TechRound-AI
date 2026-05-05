import type { RequestHandler } from "express";
import { createTokenVerifier } from "../modules/auth/token-verifier.js";

const verifier = createTokenVerifier();

/**
 * Runs on every request.
 * Extracts the Bearer token, verifies it, and attaches AuthContext to req.auth.
 * Does NOT reject the request — use requireAuth for that.
 */
export const requestAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next();

  const token = header.slice(7);
  try {
    req.auth = await verifier.verify(token);
  } catch {
    // Invalid token — leave req.auth undefined; requireAuth will reject if needed
  }
  next();
};
