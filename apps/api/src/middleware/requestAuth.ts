import type { RequestHandler } from "express";
import jwksClient from "jwks-rsa";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.js";
import { userRepository } from "../modules/users/user.repository.js";

const issuer = `https://cognito-idp.${env.COGNITO_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`;
const client = jwksClient({
  jwksUri: `${issuer}/.well-known/jwks.json`,
  cache: true,
  cacheMaxAge: 600_000,
});

interface CognitoPayload {
  sub?: string;
  email?: string;
  scope?: string;
  token_use?: string;
}

async function verifyToken(token: string): Promise<CognitoPayload | null> {
  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || typeof decoded === "string" || !decoded.header.kid) return null;

  try {
    const key = await client.getSigningKey(decoded.header.kid);
    return jwt.verify(token, key.getPublicKey(), {
      algorithms: ["RS256"],
      issuer,
    }) as CognitoPayload;
  } catch {
    return null;
  }
}

/**
 * Runs on every request.
 * Verifies JWT signature via Cognito JWKS, then:
 * - User tokens (have sub): extract userId from token
 * - Service tokens (have scope with /internal): read userId from x-user-id header
 * Does NOT reject — use requireAuth for that.
 */
export const requestAuth: RequestHandler = async (req, _res, next) => {
  if (!req.headers.authorization?.startsWith("Bearer ")) return next();

  const token = req.headers.authorization.slice(7);
  const payload = await verifyToken(token);
  if (!payload) return next();

  const isServiceToken = payload.scope?.includes("/internal");
  if (isServiceToken) {
    const userId = req.headers["x-user-id"];
    if (typeof userId === "string" && userId) {
      req.auth = { userId, email: "service@internal" };
    }
  } else if (payload.sub && payload.token_use === "access") {
    const user = await userRepository.findByCognitoSub(payload.sub);
    req.auth = { userId: payload.sub, email: user?.email ?? "" };
  }

  next();
};
