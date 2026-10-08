import type { ErrorRequestHandler, RequestHandler } from "express";
import type { Logger } from "../logger.js";
import { HttpError } from "../lib/errors.js";

/**
 * Единый формат ошибок. Поле message читают формы входа/регистрации,
 * поле error — страницы сертификатов, поэтому отдаём оба.
 */
function body(message: string, errors?: unknown) {
  return errors === undefined ? { message, error: message } : { message, error: message, errors };
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(body("Не знайдено"));
};

export function createErrorHandler(log: Logger): ErrorRequestHandler {
  return (err, req, res, _next) => {
    if (res.headersSent) return;

    if (err instanceof HttpError) {
      res.status(err.status).json(body(err.message, err.details));
      return;
    }

    // Ошибки разбора тела запроса (битый JSON, слишком большое тело) от body-parser
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number" && status >= 400 && status < 500) {
      const message =
        status === 413 ? "Запит завеликий" : "Некоректний запит";
      res.status(status).json(body(message));
      return;
    }

    log.error({ err, method: req.method, url: req.url }, "необработанная ошибка");
    res.status(500).json(body("Внутрішня помилка сервера"));
  };
}
