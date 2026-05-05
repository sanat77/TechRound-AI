import type { AuthContext } from "@techround/shared";
import type { Session } from "@techround/shared";

declare global {
  namespace Express {
    interface Request {
      /** Set by requestAuth middleware when a valid Bearer token is present. */
      auth?: AuthContext;
      /** Set by requireSessionOwnership middleware. */
      session?: Session;
    }
  }
}
