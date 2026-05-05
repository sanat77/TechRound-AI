import { Router } from "express";
import authRouter from "./auth.js";
import setupRouter from "./setup.js";
import sessionsRouter from "./sessions.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/setup", setupRouter);
router.use("/sessions", sessionsRouter);

// TODO(M2): router.use("/sessions/:id/voice-token", voiceTokenRouter)
// TODO(M3): router.use("/sessions/:id/run", runCodeRouter)
// TODO(M4): router.use("/internal/transcript", transcriptRouter)
// TODO(M5): router.use("/sessions/:id/report", reportRouter)

export default router;
