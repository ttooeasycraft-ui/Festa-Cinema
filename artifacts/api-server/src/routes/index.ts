import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import sessionRouter from "./session";
import chatRouter from "./chat";
import pollRouter from "./poll";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(sessionRouter);
router.use(chatRouter);
router.use(pollRouter);

export default router;
