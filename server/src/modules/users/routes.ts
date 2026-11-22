import { Router } from "express";
import { z } from "zod";
import type { Db } from "../../db/pool.js";
import { forbidden, notFound } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import type { AuthMiddleware } from "../../middleware/auth.js";
import { toBalance, toTestDone, type TestDoneRow, type UserRow } from "./dto.js";

const ownIdSchema = z.object({ id: z.string().optional() });

const updateBalanceSchema = z.object({
  id: z.uuid("Некоректний id користувача"),
  balance: z.coerce.number().min(0).max(9_999_999_999.99),
});

const createCertificateSchema = z.object({
  id: z.string().optional(),
  data: z.object({
    testName: z.string().trim().min(1).max(200),
  }),
});

export function createUsersRouter(deps: { db: Db; auth: AuthMiddleware }) {
  const { db, auth } = deps;
  const router = Router();

  router.post("/getBalance", auth.authenticate, async (req, res) => {
    const { id } = parse(ownIdSchema, req.body);
    const userId = req.auth!.userId;
    if (id !== undefined && id !== userId) throw forbidden();

    const { rows } = await db.query<Pick<UserRow, "balance">>(
      "select balance from users where id = $1",
      [userId],
    );
    if (!rows[0]) throw notFound("Користувача не знайдено");
    res.json(toBalance(rows[0]));
  });

  router.post("/updateBalance", ...auth.adminOnly, async (req, res) => {
    const { id, balance } = parse(updateBalanceSchema, req.body);
    const rounded = Math.round(balance * 100) / 100;
    const { rows } = await db.query<Pick<UserRow, "balance">>(
      "update users set balance = $2 where id = $1 returning balance",
      [id, rounded],
    );
    if (!rows[0]) throw notFound("Користувача не знайдено");
    res.json({ balance: toBalance(rows[0]) });
  });

  router.post("/createSertificate", auth.authenticate, async (req, res) => {
    const { id, data } = parse(createCertificateSchema, req.body);
    const userId = req.auth!.userId;
    if (id !== undefined && id !== userId) throw forbidden();

    const inserted = await db.query(
      `insert into tests_done (user_id, test_name, bearer)
       select id, $2, last_name || ' ' || first_name from users where id = $1`,
      [userId, data.testName],
    );
    if (!inserted.rowCount) throw notFound("Користувача не знайдено");

    const { rows } = await db.query<TestDoneRow>(
      "select test_name, bearer from tests_done where user_id = $1 order by id",
      [userId],
    );
    res.json({ testsDone: rows.map(toTestDone) });
  });

  return router;
}
