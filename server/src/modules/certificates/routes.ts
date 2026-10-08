import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { isUniqueViolation, type Db } from "../../db/pool.js";
import { badRequest, conflict, notFound } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import type { AuthMiddleware } from "../../middleware/auth.js";

interface CertificateRow {
  id: string;
  name: string;
  seria: string;
  number: string;
  date: string;
  description: string;
  bearer: string;
}

const toCertificate = (r: CertificateRow) => ({
  id: Number(r.id),
  name: r.name,
  seria: r.seria,
  number: r.number,
  date: r.date,
  description: r.description,
  bearer: r.bearer,
});

// Публичные поля для проверки сертификата по серии и номеру
const toPublicCertificate = (r: CertificateRow) => {
  const { id: _id, ...rest } = toCertificate(r);
  return rest;
};

const COLUMNS = "id, name, seria, number, date, description, bearer";
const DUPLICATE = "Сертифікат з таким номером вже є в базі";

const seria = z
  .string()
  .trim()
  .regex(/^[\p{L}\p{N}]{1,10}$/u, "Серія: 1–10 літер або цифр")
  .transform((s) => s.toUpperCase());
// фронт шлёт номер то строкой, то числом
const number = z
  .union([z.string(), z.number()])
  .transform((n) => String(n).trim())
  .pipe(z.string().regex(/^\d{1,20}$/, "Номер має складатися з цифр"));
const text = (max: number) => z.string().trim().min(1).max(max);

const fields = {
  name: text(255),
  bearer: text(255),
  seria,
  number,
  date: text(50),
  description: text(5000),
};

// фронт присылает ещё и id (равный номеру); сервер его игнорирует — id выдаёт БД
const addSchema = z.object(fields);
const updateSchema = z
  .object({ id: z.coerce.number().int().positive() })
  .extend(z.object(fields).partial().shape);

const checkSchema = z.object({
  seria,
  number,
});

const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).default(""),
});

const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

export function createCertificatesRouter(deps: {
  db: Db;
  auth: AuthMiddleware;
  checkLimiter: RequestHandler;
}) {
  const { db, auth } = deps;
  const router = Router();

  // Публичная проверка: только точное совпадение серии и номера, без выдачи всего реестра
  router.get("/check", deps.checkLimiter, async (req, res) => {
    const { seria, number } = parse(checkSchema, req.query);
    const { rows } = await db.query<CertificateRow>(
      `select ${COLUMNS} from certificates where upper(seria) = $1 and number = $2`,
      [seria, number],
    );
    if (!rows[0]) throw notFound("Сертифікат в базі не знайдено");
    res.set("Cache-Control", "no-store");
    res.json(toPublicCertificate(rows[0]));
  });

  // Весь реестр одним списком (используют текущие страницы админки)
  router.get("/getall", ...auth.adminOnly, async (_req, res) => {
    const { rows } = await db.query<CertificateRow>(
      `select ${COLUMNS} from certificates order by id`,
    );
    res.json(rows.map(toCertificate));
  });

  // Список с пагинацией и поиском на сервере
  router.get("/", ...auth.adminOnly, async (req, res) => {
    const { page, limit, q } = parse(listSchema, req.query);
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const where = q
      ? "where seria ilike $1 or number ilike $1 or bearer ilike $1 or name ilike $1"
      : "";
    const params = q ? [like] : [];

    const total = await db.query<{ count: number }>(
      `select count(*)::int as count from certificates ${where}`,
      params,
    );
    const { rows } = await db.query<CertificateRow>(
      `select ${COLUMNS} from certificates ${where}
        order by id desc limit ${limit} offset ${(page - 1) * limit}`,
      params,
    );
    res.json({
      items: rows.map(toCertificate),
      total: total.rows[0]?.count ?? 0,
      page,
      limit,
    });
  });

  router.post("/add", ...auth.adminOnly, async (req, res) => {
    const c = parse(addSchema, req.body);
    try {
      const { rows } = await db.query<{ id: string }>(
        `insert into certificates (name, seria, number, date, description, bearer)
         values ($1, $2, $3, $4, $5, $6) returning id`,
        [c.name, c.seria, c.number, c.date, c.description, c.bearer],
      );
      res.status(201).json({ message: "Сертифікат створено", id: Number(rows[0]!.id) });
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict(DUPLICATE);
      throw e;
    }
  });

  router.post("/update", ...auth.adminOnly, async (req, res) => {
    const { id, ...changes } = parse(updateSchema, req.body);

    const sets: string[] = [];
    const values: unknown[] = [];
    for (const [column, value] of Object.entries(changes)) {
      if (value === undefined) continue;
      // имена колонок берутся из схемы выше, не из запроса
      values.push(value);
      sets.push(`${column} = $${values.length}`);
    }
    if (sets.length === 0) throw badRequest("Немає полів для оновлення");
    values.push(id);

    try {
      const { rows } = await db.query<CertificateRow>(
        `update certificates set ${sets.join(", ")} where id = $${values.length}
         returning ${COLUMNS}`,
        values,
      );
      if (!rows[0]) throw notFound("Сертифікат не знайдено");
      res.json({ message: "Сертифікат успішно оновлено", certificate: toCertificate(rows[0]) });
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict(DUPLICATE);
      throw e;
    }
  });

  router.delete("/:id", ...auth.adminOnly, async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    const { rowCount } = await db.query("delete from certificates where id = $1", [id]);
    if (!rowCount) throw notFound("Сертифікат не знайдено");
    res.status(204).end();
  });

  return router;
}
