import { Router } from "express";
import { z } from "zod";
import type { Db } from "../../db/pool.js";
import { notFound } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import type { AuthMiddleware } from "../../middleware/auth.js";

interface ContentRow {
  key: string;
  value: string;
  section: string;
  note: string | null;
  updated_at: Date;
}

const keySchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(
    /^[a-z0-9]+([.-][a-z0-9]+)*$/,
    "Ключ: латиниця, цифри, крапка й дефіс",
  );

const keyParamSchema = z.object({ key: keySchema });

const upsertSchema = z.object({
  value: z.string().max(20000),
  section: z.string().trim().min(1).max(100).default("general"),
  note: z.string().trim().max(500).optional(),
});

const bulkSchema = z.object({
  items: z
    .array(
      z.object({
        key: keySchema,
        value: z.string().max(20000),
        section: z.string().trim().min(1).max(100).default("general"),
        note: z.string().trim().max(500).optional(),
      }),
    )
    .min(1)
    .max(500),
});

const toEntry = (r: ContentRow) => ({
  key: r.key,
  value: r.value,
  section: r.section,
  note: r.note,
  updatedAt: r.updated_at,
});

type EntryInput = z.infer<typeof bulkSchema>["items"][number];

async function saveEntries(db: Db, items: EntryInput[]): Promise<ContentRow[]> {
  const client = await db.connect();
  try {
    await client.query("begin");
    await client.query("lock table content in share row exclusive mode");
    const saved: ContentRow[] = [];
    for (const item of items) {
      const params = [item.key, item.value, item.section, item.note ?? null];
      let { rows } = await client.query<ContentRow>(
        `update content set value = $2, section = $3, note = $4, updated_at = now()
          where key = $1
          returning key, value, section, note, updated_at`,
        params,
      );
      if (!rows[0]) {
        ({ rows } = await client.query<ContentRow>(
          `insert into content (key, value, section, note)
           values ($1, $2, $3, $4)
           returning key, value, section, note, updated_at`,
          params,
        ));
      }
      saved.push(rows[0]!);
    }
    await client.query("commit");
    return saved;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}

export function createContentRouter(deps: { db: Db; auth: AuthMiddleware }) {
  const { db, auth } = deps;
  const router = Router();

  router.get("/", async (_req, res) => {
    const { rows } = await db.query<Pick<ContentRow, "key" | "value">>(
      "select key, value from content",
    );
    const map: Record<string, string> = {};
    for (const row of rows) map[row.key] = row.value;
    res.set("Cache-Control", "no-cache");
    res.json(map);
  });

  router.get("/entries", ...auth.adminOnly, async (_req, res) => {
    const { rows } = await db.query<ContentRow>(
      "select key, value, section, note, updated_at from content order by section, key",
    );
    res.json({ items: rows.map(toEntry) });
  });

  router.put("/:key", ...auth.adminOnly, async (req, res) => {
    const { key } = parse(keyParamSchema, req.params);
    const { value, section, note } = parse(upsertSchema, req.body);

    const [entry] = await saveEntries(db, [{ key, value, section, note }]);
    res.json({ message: "Текст збережено", entry: toEntry(entry!) });
  });

  router.post("/bulk", ...auth.adminOnly, async (req, res) => {
    const { items } = parse(bulkSchema, req.body);
    await saveEntries(db, items);
    res.json({ message: "Тексти збережено", count: items.length });
  });

  router.delete("/:key", ...auth.adminOnly, async (req, res) => {
    const { key } = parse(keyParamSchema, req.params);
    const { rowCount } = await db.query("delete from content where key = $1", [
      key,
    ]);
    if (!rowCount) throw notFound("Текст не знайдено");
    res.status(204).end();
  });

  return router;
}
