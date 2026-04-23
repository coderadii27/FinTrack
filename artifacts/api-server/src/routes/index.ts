import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import profileRouter from "./profile";
import transactionsRouter from "./transactions";
import budgetsRouter from "./budgets";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(profileRouter);
router.use(transactionsRouter);
router.use(budgetsRouter);
router.use(analyticsRouter);

export default router;
