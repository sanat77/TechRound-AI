import { Router } from "express";
import { setupService } from "../modules/setup/setup.service.js";
import { sendSuccess } from "../lib/http.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.get("/options", requireAuth, async (_req, res, next) => {
  try {
    const options = await setupService.getOptions();
    sendSuccess(res, options);
  } catch (err) {
    next(err);
  }
});

export default router;
