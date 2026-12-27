import { Router } from "express";
import { healthStatus } from "@/features/health/health.controller";

const healthRouter: Router = Router();

healthRouter.get("/", healthStatus);

export { healthRouter };
