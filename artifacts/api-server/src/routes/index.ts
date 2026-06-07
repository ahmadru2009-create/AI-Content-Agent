import { Router, type IRouter } from "express";
import healthRouter from "./health";
import generateContentRouter from "./openai/generate-content";
import featureGenerateRouter from "./openai/feature-generate";
import paymentsRouter from "./payments";
import adminRouter from "./admin";
import contactRouter from "./contact";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateContentRouter);
router.use(featureGenerateRouter);
router.use(paymentsRouter);
router.use(adminRouter);
router.use(contactRouter);
router.use(profileRouter);

export default router;
