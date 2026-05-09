import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { sendSuccess } from "../lib/http.js";
import { mongoProblemRepository } from "../modules/problems/problem.repository.mongo.js";
import { AppError } from "../lib/errors.js";

const router = Router();

router.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const problem = await mongoProblemRepository.findById(req.params["id"]!);
  if (!problem) throw new AppError(404, "NOT_FOUND", "Problem not found");
  sendSuccess(res, problem);
}));

export default router;
