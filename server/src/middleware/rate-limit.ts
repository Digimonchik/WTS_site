import type { RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";

function limiter(
  enabled: boolean,
  windowMs: number,
  limit: number,
  message: string,
): RequestHandler {
  if (!enabled) return (_req, _res, next) => next();
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ message, error: message });
    },
  });
}

const MIN = 60_000;

/** Ограничения по IP. Для каждого маршрута создаётся свой счётчик. */
export function createLimiters(enabled: boolean) {
  const tooMany = "Забагато спроб, спробуйте пізніше";
  return {
    login: limiter(enabled, 15 * MIN, 20, tooMany),
    registration: limiter(enabled, 60 * MIN, 20, tooMany),
    certificateCheck: limiter(enabled, MIN, 30, tooMany),
    sendEmail: limiter(enabled, 10 * MIN, 5, tooMany),
  };
}
