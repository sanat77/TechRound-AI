import { Router } from "express";
import { authService } from "../modules/auth/auth.service.js";
import { sendSuccess } from "../lib/http.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";

const router = Router();

router.post("/signup", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const result = await authService.signup(body["email"] ?? "", body["password"] ?? "", body["name"] ?? "");
  sendSuccess(res, result, 201);
}));

router.post("/login", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const result = await authService.login(body["email"] ?? "", body["password"] ?? "");
  sendSuccess(res, result);
}));

router.post("/refresh", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const result = await authService.refresh(body["refreshToken"] ?? "");
  sendSuccess(res, result);
}));

router.post("/logout", requireAuth, asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization ?? "";
  const accessToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  await authService.logout(accessToken);
  sendSuccess(res, { message: "Logged out" });
}));

router.post("/verify", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const result = await authService.verify(body["email"] ?? "", body["code"] ?? "");
  sendSuccess(res, result);
}));

router.post("/resend-verification", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  await authService.resendVerification(body["email"] ?? "");
  sendSuccess(res, { message: "Verification email sent" });
}));

router.get("/status", asyncHandler(async (req, res) => {
  const email = req.query["email"] as string | undefined;
  const result = await authService.getVerificationStatus(email ?? "");
  sendSuccess(res, result);
}));

router.post("/forgot-password", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  await authService.forgotPassword(body["email"] ?? "");
  sendSuccess(res, { message: "If the email exists, a reset code has been sent" });
}));

router.post("/confirm-reset-password", asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  await authService.confirmResetPassword(body["email"] ?? "", body["code"] ?? "", body["newPassword"] ?? "");
  sendSuccess(res, { message: "Password reset successful" });
}));

router.post("/change-password", requireAuth, asyncHandler(async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  const accessToken = (req.headers.authorization ?? "").replace("Bearer ", "");
  await authService.changePassword(accessToken, body["currentPassword"] ?? "", body["newPassword"] ?? "");
  sendSuccess(res, { message: "Password changed successfully" });
}));

export default router;
