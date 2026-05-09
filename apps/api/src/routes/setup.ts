import { Router } from "express";
import { setupService } from "../modules/setup/setup.service.js";
import { sendSuccess } from "../lib/http.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";

const router = Router();

router.get("/options", requireAuth, asyncHandler(async (_req, res) => {
  const options = await setupService.getOptions();
  sendSuccess(res, options);
}));

export default router;
