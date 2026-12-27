import { Router } from "express";
import { z } from "zod";
import type { Db } from "../../db/pool.js";
import { notFound } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import type { AuthMiddleware } from "../../middleware/auth.js";

export const COURSE_ICONS = [
  "gear",
  "globe",
  "people",
  "chef-hat",
  "cutlery",
  "chart",
  "briefcase",
  "clipboard-check",
] as const;

export const COURSE_TONES = ["one", "two", "three"] as const;

interface CourseRow {
  id: string;
  title: string;
  kind: string;
  category: string;
  tone: (typeof COURSE_TONES)[number];
  icon: (typeof COURSE_ICONS)[number];
  description: string;
  schedule: string;
  format: string;
  price: string;
  program_url: string;
  is_published: boolean;
  sort_order: number;
  updated_at: Date;
}

const COLUMNS =
  "id, title, kind, category, tone, icon, description, schedule, format, price, program_url, is_published, sort_order, updated_at";

const toPublicCourse = (r: CourseRow) => ({
  id: Number(r.id),
  title: r.title,
  kind: r.kind,
  category: r.category,
  tone: r.tone,
  icon: r.icon,
  description: r.description,
  schedule: r.schedule,
  format: r.format,
  price: r.price,
  programUrl: r.program_url,
});

const toCourse = (r: CourseRow) => ({
  ...toPublicCourse(r),
  isPublished: r.is_published,
  sortOrder: r.sort_order,
  updatedAt: r.updated_at,
});

const required = (max: number, message: string) => z.string().trim().min(1, message).max(max);
const optional = (max: number) => z.string().trim().max(max).default("");

const programUrl = z
  .string()
  .trim()
  .max(500)
  .default("")
  .refine(
    (value) => value === "" || /^https?:\/\/\S+$/i.test(value) || /^\/\S*$/.test(value),
    "Посилання має починатися з https:// або /",
  );

const courseSchema = z.object({
  title: required(255, "Вкажіть назву курсу"),
  kind: required(100, "Вкажіть тип навчання"),
  category: required(100, "Вкажіть категорію"),
  tone: z.enum(COURSE_TONES, { message: "Оберіть колір" }),
  icon: z.enum(COURSE_ICONS, { message: "Оберіть іконку" }),
  description: optional(1000),
  schedule: optional(100),
  format: optional(100),
  price: optional(50),
  programUrl,
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(0),
});

const idParam = z.object({ id: z.coerce.number().int().positive() });

export function createCoursesRouter(deps: { db: Db; auth: AuthMiddleware }) {
  const { db, auth } = deps;
  const router = Router();

  router.get("/", async (_req, res) => {
    const { rows } = await db.query<CourseRow>(
      `select ${COLUMNS} from courses where is_published order by sort_order, id`,
    );
    res.set("Cache-Control", "no-cache");
    res.json({ items: rows.map(toPublicCourse) });
  });

  router.get("/all", ...auth.adminOnly, async (_req, res) => {
    const { rows } = await db.query<CourseRow>(
      `select ${COLUMNS} from courses order by sort_order, id`,
    );
    res.json({ items: rows.map(toCourse) });
  });

  router.get("/:id", async (req, res) => {
    const { id } = parse(idParam, req.params);
    const { rows } = await db.query<CourseRow>(
      `select ${COLUMNS} from courses where id = $1 and is_published`,
      [id],
    );
    if (!rows[0]) throw notFound("Курс не знайдено");
    res.set("Cache-Control", "no-cache");
    res.json(toPublicCourse(rows[0]));
  });

  router.post("/", ...auth.adminOnly, async (req, res) => {
    const c = parse(courseSchema, req.body);
    const { rows } = await db.query<CourseRow>(
      `insert into courses (title, kind, category, tone, icon, description, schedule, format, price, program_url, is_published, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       returning ${COLUMNS}`,
      [
        c.title,
        c.kind,
        c.category,
        c.tone,
        c.icon,
        c.description,
        c.schedule,
        c.format,
        c.price,
        c.programUrl,
        c.isPublished,
        c.sortOrder,
      ],
    );
    res.status(201).json({ message: "Курс додано", course: toCourse(rows[0]!) });
  });

  router.put("/:id", ...auth.adminOnly, async (req, res) => {
    const { id } = parse(idParam, req.params);
    const c = parse(courseSchema, req.body);
    const { rows } = await db.query<CourseRow>(
      `update courses
          set title = $2, kind = $3, category = $4, tone = $5, icon = $6, description = $7,
              schedule = $8, format = $9, price = $10, program_url = $11,
              is_published = $12, sort_order = $13, updated_at = now()
        where id = $1
        returning ${COLUMNS}`,
      [
        id,
        c.title,
        c.kind,
        c.category,
        c.tone,
        c.icon,
        c.description,
        c.schedule,
        c.format,
        c.price,
        c.programUrl,
        c.isPublished,
        c.sortOrder,
      ],
    );
    if (!rows[0]) throw notFound("Курс не знайдено");
    res.json({ message: "Курс збережено", course: toCourse(rows[0]) });
  });

  router.delete("/:id", ...auth.adminOnly, async (req, res) => {
    const { id } = parse(idParam, req.params);
    const { rowCount } = await db.query("delete from courses where id = $1", [id]);
    if (!rowCount) throw notFound("Курс не знайдено");
    res.json({ message: "Курс видалено" });
  });

  return router;
}
