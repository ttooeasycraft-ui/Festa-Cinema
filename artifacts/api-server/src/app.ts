import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { sessionMiddleware } from "./lib/session";

const app: Express = express();

// Trust proxy (Replit / Railway proxy)
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sessionMiddleware);

app.use("/api", router);

// Serve uploaded video files (always, dev + prod)
const publicDir = path.resolve(process.cwd(), "public");
app.use(
  "/api/files",
  (_req, res, next) => {
    res.setHeader("Accept-Ranges", "bytes");
    next();
  },
  express.static(publicDir, { dotfiles: "deny" }),
);

// Serve frontend static files in production (Railway/Docker)
if (process.env.NODE_ENV === "production") {
  const frontendDist = path.resolve(
    process.cwd(),
    "artifacts/festa-cinema/dist/public"
  );
  app.use(express.static(frontendDist));
  app.get("/{*splat}", async (_req, res): Promise<void> => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    res.sendFile(path.resolve(__dirname, "../../artifacts/festa-cinema/dist/public/index.html"));
  });
}

export default app;
