export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/** Shape returned by auth endpoints */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResult extends AuthTokens {
  user: AuthUser;
}

/** Returned by signup when email verification is required */
export interface SignupPendingResult {
  status: "VERIFICATION_PENDING";
  email: string;
}

/** Returned by verify endpoint — user must now log in */
export interface VerifyResult {
  status: "VERIFIED";
  email: string;
}
