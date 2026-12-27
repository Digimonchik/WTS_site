import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Config } from "./config.js";
import type { Db } from "./db/pool.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/tokens.js";
import type { Logger } from "./logger.js";
import { createAuthMiddleware } from "./middleware/auth.js";
import { createErrorHandler, notFoundHandler } from "./middleware/error.js";
import { createLimiters } from "./middleware/rate-limit.js";
import { createAuthRouter } from "./modules/auth/routes.js";
import { createAuthService } from "./modules/auth/service.js";
import { createCertificatesRouter } from "./modules/certificates/routes.js";
import { createContentRouter } from "./modules/content/routes.js";
import { createCoursesRouter } from "./modules/courses/routes.js";
import type { Mailer } from "./modules/mail/mailer.js";
import { createMailRouter } from "./modules/mail/routes.js";
import { createUsersRouter } from "./modules/users/routes.js";

export interface AppDeps {
  config: Config;
  db: Db;
  mailer: Mailer;
  log: Logger;
}

export const API_PREFIX = "/server";

export function createApp({ config, db, mailer, log }: AppDeps) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);

  const tokens = createTokenService(config);
  const hasher = createPasswordHasher(config.bcryptCost);
  const auth = createAuthMiddleware(tokens, db);
  const limiters = createLimiters(config.rateLimitEnabled);
  const authService = createAuthService({ config, db, tokens, hasher, mailer, log });

  app.use(helmet());
  app.use((_req, res, next) => {
    res.set({ "Cache-Control": "private, no-store", "X-Accel-Expires": "0" });
    next();
  });
  app.use(pinoHttp({ logger: log, autoLogging: { ignore: (req) => req.url?.endsWith("/health") ?? false } }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  const api = express.Router();

  api.get("/health", async (_req, res) => {
    await db.query("select 1");
    res.json({ status: "ok" });
  });

  api.use(createAuthRouter({ config, service: authService, limiters }));
  api.use(createUsersRouter({ db, auth }));
  api.use(
    "/certificates",
    createCertificatesRouter({ db, auth, checkLimiter: limiters.certificateCheck }),
  );
  api.use("/content", createContentRouter({ db, auth }));
  api.use("/courses", createCoursesRouter({ db, auth }));
  api.use(
    createMailRouter({ config, mailer, log, sendEmailLimiter: limiters.sendEmail }),
  );

  app.use(API_PREFIX, api);
  app.use(notFoundHandler);
  app.use(createErrorHandler(log));

  return app;
}
