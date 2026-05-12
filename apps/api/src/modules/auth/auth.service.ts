import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  ResendConfirmationCodeCommand,
  InitiateAuthCommand,
  GlobalSignOutCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  ChangePasswordCommand,
  AdminDeleteUserCommand,
  NotAuthorizedException,
  UsernameExistsException,
  CodeMismatchException,
  ExpiredCodeException,
  UserNotConfirmedException,
  InvalidPasswordException,
  InvalidParameterException,
  AuthFlowType,
} from "@aws-sdk/client-cognito-identity-provider";
import jwt from "jsonwebtoken";
import type { AuthResult, SignupPendingResult, VerifyResult } from "@techround/shared";
import { env } from "../../lib/env.js";
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from "../../lib/errors.js";
import { userRepository } from "../users/user.repository.js";

let _cognito: CognitoIdentityProviderClient | null = null;
function getCognito() {
  if (!_cognito) _cognito = new CognitoIdentityProviderClient({ region: env.COGNITO_REGION });
  return _cognito;
}

const COGNITO_SUB_PLACEHOLDER = "NULL";

export const authService = {
  async signup(email: string, password: string, name: string): Promise<SignupPendingResult> {
    if (!email || !password || !name)
      throw new BadRequestError("email, password, and name are required");
    try {
      await getCognito().send(new SignUpCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: email,
        Password: password,
        UserAttributes: [
          { Name: "email", Value: email },
          { Name: "name", Value: name },
        ],
      }));
      const now = new Date().toISOString();
      await userRepository.create({
        email, name, cognitoSub: COGNITO_SUB_PLACEHOLDER, verified: false, createdAt: now, updatedAt: now,
      });
      return { status: "VERIFICATION_PENDING", email };
    } catch (err) {
      if (err instanceof UsernameExistsException) throw new ConflictError("Email already registered");
      if (err instanceof InvalidPasswordException) throw new BadRequestError("Password must be at least 8 characters and include a number");
      if (err instanceof InvalidParameterException) throw new BadRequestError(err.message ?? "Invalid signup parameters");
      throw err;
    }
  },

  async verify(email: string, code: string): Promise<VerifyResult> {
    if (!email || !code) throw new BadRequestError("email and code are required");
    try {
      await getCognito().send(new ConfirmSignUpCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: email,
        ConfirmationCode: code,
      }));
      return { status: "VERIFIED", email };
    } catch (err) {
      if (err instanceof CodeMismatchException || err instanceof ExpiredCodeException)
        throw new BadRequestError("Invalid or expired verification code");
      throw err;
    }
  },

  async resendVerification(email: string): Promise<void> {
    if (!email) throw new BadRequestError("email is required");
    await getCognito().send(new ResendConfirmationCodeCommand({
      ClientId: env.COGNITO_CLIENT_ID,
      Username: email,
    }));
  },

  async login(email: string, password: string): Promise<AuthResult> {
    if (!email || !password) throw new BadRequestError("email and password are required");
    try {
      const resp = await getCognito().send(new InitiateAuthCommand({
        AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
        ClientId: env.COGNITO_CLIENT_ID,
        AuthParameters: { USERNAME: email, PASSWORD: password },
      }));
      const result = resp.AuthenticationResult;
      if (!result?.AccessToken || !result.RefreshToken)
        throw new UnauthorizedError("Authentication failed");
      const payload = jwt.decode(result.AccessToken) as { sub: string } | null;
      const userId = payload?.sub ?? email;
      const dbUser = await userRepository.findByEmail(email);

      return {
        accessToken: result.AccessToken,
        refreshToken: result.RefreshToken,
        user: { id: userId, email, name: dbUser?.name ?? email },
      };
    } catch (err) {
      if (err instanceof NotAuthorizedException) throw new UnauthorizedError("Invalid credentials");
      if (err instanceof UserNotConfirmedException) throw new UnauthorizedError("Email not verified");
      throw err;
    }
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    if (!refreshToken) throw new BadRequestError("refreshToken is required");
    try {
      const resp = await getCognito().send(new InitiateAuthCommand({
        AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
        ClientId: env.COGNITO_CLIENT_ID,
        AuthParameters: { REFRESH_TOKEN: refreshToken },
      }));
      const accessToken = resp.AuthenticationResult?.AccessToken;
      if (!accessToken) throw new UnauthorizedError("Could not refresh token");
      return { accessToken };
    } catch (err) {
      if (err instanceof NotAuthorizedException) throw new UnauthorizedError("Invalid refresh token");
      throw err;
    }
  },

  async logout(accessToken: string): Promise<void> {
    try {
      await getCognito().send(new GlobalSignOutCommand({ AccessToken: accessToken }));
    } catch {
      // Swallow — token may already be expired
    }
  },

  async getVerificationStatus(email: string): Promise<{ verified: boolean }> {
    if (!email) throw new BadRequestError("email is required");
    const user = await userRepository.findByEmail(email);
    return { verified: user?.verified ?? false };
  },

  async forgotPassword(email: string): Promise<void> {
    if (!email) throw new BadRequestError("email is required");
    try {
      await getCognito().send(new ForgotPasswordCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: email,
      }));
    } catch (err) {
      if (err instanceof InvalidParameterException) return;
      throw err;
    }
  },

  async confirmResetPassword(email: string, code: string, newPassword: string): Promise<void> {
    if (!email || !code || !newPassword)
      throw new BadRequestError("email, code, and newPassword are required");
    try {
      await getCognito().send(new ConfirmForgotPasswordCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: email,
        ConfirmationCode: code,
        Password: newPassword,
      }));
    } catch (err) {
      if (err instanceof CodeMismatchException || err instanceof ExpiredCodeException)
        throw new BadRequestError("Invalid or expired reset code");
      if (err instanceof InvalidPasswordException)
        throw new BadRequestError("Password must be at least 8 characters and include a number");
      throw err;
    }
  },

  async changePassword(accessToken: string, previousPassword: string, proposedPassword: string): Promise<void> {
    if (!previousPassword || !proposedPassword)
      throw new BadRequestError("currentPassword and newPassword are required");
    try {
      await getCognito().send(new ChangePasswordCommand({
        AccessToken: accessToken,
        PreviousPassword: previousPassword,
        ProposedPassword: proposedPassword,
      }));
    } catch (err) {
      if (err instanceof NotAuthorizedException)
        throw new UnauthorizedError("Current password is incorrect");
      if (err instanceof InvalidPasswordException)
        throw new BadRequestError("New password does not meet requirements");
      throw err;
    }
  },

  async deleteCognitoUser(email: string): Promise<void> {
    await getCognito().send(new AdminDeleteUserCommand({
      UserPoolId: env.COGNITO_USER_POOL_ID,
      Username: email,
    }));
  },
};
