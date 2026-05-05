import type { AuthContext } from "@techround/shared";
import jwksClient from "jwks-rsa";
import jwt from "jsonwebtoken";
import { env } from "../../lib/env.js";
import { UnauthorizedError } from "../../lib/errors.js";

export interface TokenVerifier {
  verify(token: string): Promise<AuthContext>;
}

export class CognitoTokenVerifier implements TokenVerifier {
  private readonly client: jwksClient.JwksClient;
  private readonly issuer: string;

  constructor() {
    this.issuer = `https://cognito-idp.${env.COGNITO_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`;
    this.client = jwksClient({
      jwksUri: `${this.issuer}/.well-known/jwks.json`,
      cache: true,
      cacheMaxAge: 600_000,
    });
  }

  async verify(token: string): Promise<AuthContext> {
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || typeof decoded === "string" || !decoded.header.kid)
      throw new UnauthorizedError("Invalid token");

    const key = await this.client.getSigningKey(decoded.header.kid);
    try {
      const payload = jwt.verify(token, key.getPublicKey(), {
        algorithms: ["RS256"],
        issuer: this.issuer,
      }) as { sub: string; email: string; token_use: string };

      if (payload.token_use !== "access") throw new UnauthorizedError("Invalid token type");
      return { userId: payload.sub, email: payload.email };
    } catch (err) {
      if (err instanceof UnauthorizedError) throw err;
      throw new UnauthorizedError("Invalid or expired token");
    }
  }
}

export function createTokenVerifier(): TokenVerifier {
  return new CognitoTokenVerifier();
}
