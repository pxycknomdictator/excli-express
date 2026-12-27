import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import cors from "cors";
import helmet from "helmet";
import express from "express";
import type { Express } from "express";
import { rateLimit } from "express-rate-limit";

import { clerkMiddleware } from "@clerk/express";
import { CORS_OPTIONS, GLOBAL_LIMITER } from "@/constant";
import { globalErrorWrapper } from "@/utils/global";

const app: Express = express();
const limiter = rateLimit(GLOBAL_LIMITER);
const fileRoute = dirname(fileURLToPath(import.meta.url));
const staticAssets = join(fileRoute, "..", "public");

app.set("trust proxy", 1);
app.use(cors(CORS_OPTIONS));
app.use(limiter);
app.use(helmet());
app.use(express.static(staticAssets));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));
app.use(clerkMiddleware());

import { apiRouter } from "@/features/route";

app.use("/", apiRouter);

app.use(globalErrorWrapper);

export { app };
