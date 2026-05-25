import { Router, type IRouter } from "express";
import healthRouter from "./health";
import generateContentRouter from "./openai/generate-content";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateContentRouter);

export default router;
