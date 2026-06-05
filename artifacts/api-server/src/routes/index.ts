import { Router, type IRouter } from "express";
import healthRouter from "./health";
import guildsRouter from "./guilds";
import templatesRouter from "./templates";
import welcomeRouter from "./welcome";
import leaveRouter from "./leave";
import botProfileRouter from "./botProfile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(guildsRouter);
router.use(templatesRouter);
router.use(welcomeRouter);
router.use(leaveRouter);
router.use(botProfileRouter);

export default router;
