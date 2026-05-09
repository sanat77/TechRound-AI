import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { problemService } from "../lib/services.js";

const router = Router();

router.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const problem = await problemService.getById(req.params["id"]!);
  sendSuccess(res, problem);
}));

export default router;
