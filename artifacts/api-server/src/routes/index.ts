import { Router, type IRouter } from "express";
import healthRouter from "./health";
import generateContentRouter from "./openai/generate-content";
import featureGenerateRouter from "./openai/feature-generate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateContentRouter);
router.use(featureGenerateRouter);

export default router;
