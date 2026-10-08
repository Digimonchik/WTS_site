import type { z } from "zod";
import { HttpError } from "./errors.js";

/** Разбирает данные по схеме zod; при ошибке бросает 400 со списком проблем. */
export function parse<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(
      400,
      "Некоректні дані",
      result.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    );
  }
  return result.data;
}
