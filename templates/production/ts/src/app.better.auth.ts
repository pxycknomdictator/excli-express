import cors from "cors";
import helmet from "helmet";
import express from "express";
import type { Express } from "express";
import { rateLimit } from "express-rate-limit";
import { toNodeHandler } from "better-auth/node";

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { auth } from "@/lib/auth";
import { apiRouter } from "@/features/route";
import { errorHandler } from "@/utils/global";
import { CORS_OPTIONS, GLOBAL_LIMITER } from "@/constant";

const app: Express = express();
const fileRoute = dirname(fileURLToPath(import.meta.url));
const staticAssets = join(fileRoute, "..", "public");

app.set("trust proxy", 1);
app.use(cors(CORS_OPTIONS));
app.use(rateLimit(GLOBAL_LIMITER));
app.use(helmet());
app.use(express.static(staticAssets));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use("/", apiRouter);

app.use(errorHandler);

export { app };
