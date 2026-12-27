import cors from "cors";
import helmet from "helmet";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { toNodeHandler } from "better-auth/node";

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { auth } from "./lib/auth.js";
import { apiRouter } from "./features/route.js";
import { errorHandler } from "./utils/global.js";
import { CORS_OPTIONS, GLOBAL_LIMITER } from "./constant.js";

const app = express();
const fileRoute = dirname(fileURLToPath(import.meta.url));
const staticAssets = join(fileRoute, "..", "public");

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors(CORS_OPTIONS));
app.use(rateLimit(GLOBAL_LIMITER));
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.static(staticAssets));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

app.use("/", apiRouter);

app.use(errorHandler);

export { app };
