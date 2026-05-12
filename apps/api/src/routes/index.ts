import { Router } from "express";
import authRouter from "./auth.js";
import setupRouter from "./setup.js";
import sessionsRouter from "./sessions.js";
import voiceRouter from "./voice.js";
import historyRouter from "./history.js";
import problemsRouter from "./problems.js";
import subscriptionsRouter from "./subscriptions.js";
import paymentMethodsRouter from "./payment-methods.js";
import usersRouter from "./users.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/setup", setupRouter);
router.use("/sessions", sessionsRouter);
router.use("/sessions/:id/voice", voiceRouter);
router.use("/sessions/:id/history", historyRouter);
router.use("/problems", problemsRouter);
router.use("/subscriptions", subscriptionsRouter);
router.use("/payment-methods", paymentMethodsRouter);
router.use("/users", usersRouter);

// TODO(M3): router.use("/sessions/:id/run", runCodeRouter)
// TODO(M4): router.use("/internal/transcript", transcriptRouter)
// TODO(M5): router.use("/sessions/:id/report", reportRouter)

export default router;
