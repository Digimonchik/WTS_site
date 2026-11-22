import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  bearer,
  certificate,
  createTestContext,
  registerAdmin,
  registerUser,
  resetData,
  type TestContext,
} from "./helpers.js";

let ctx: TestContext;
let admin: Awaited<ReturnType<typeof registerAdmin>>;
let user: Awaited<ReturnType<typeof registerUser>>;

beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(async () => {
  await resetData(ctx.db);
  admin = await registerAdmin(ctx);
  user = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
});

const add = (body: object, token = admin.accessToken) =>
  request(ctx.app).post("/server/certificates/add").set(bearer(token)).send(body);

describe("публичная проверка GET /certificates/check", () => {
  beforeEach(async () => {
    await add(certificate());
  });

  it("находит сертификат по точной серии и номеру без авторизации", async () => {
    const res = await request(ctx.app).get("/server/certificates/check?seria=АБ&number=1234567");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      name: "Основи ресторанної справи",
      bearer: "Коваленко Іван",
      seria: "АБ",
      number: "1234567",
      date: "2026-09-01",
      description: "Курс пройдено повністю",
    });
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("серия регистронезависима", async () => {
    const res = await request(ctx.app).get("/server/certificates/check?seria=аб&number=1234567");
    expect(res.status).toBe(200);
  });

  it("латинские двойники в серии приравниваются к кириллице при проверке", async () => {
    await add(certificate({ seria: "АВ", number: "2127357" }));
    const res = await request(ctx.app).get("/server/certificates/check?seria=AB&number=2127357");
    expect(res.status).toBe(200);
    expect(res.body.seria).toBe("АВ");
  });

  it("латиница при добавлении сохраняется кириллицей и находится по кириллице", async () => {
    const created = await add(certificate({ seria: "ax", number: "7654321" }));
    expect(created.status).toBe(201);
    const res = await request(ctx.app).get("/server/certificates/check?seria=АХ&number=7654321");
    expect(res.status).toBe(200);
    expect(res.body.seria).toBe("АХ");
  });

  it("латиница без кириллического двойника остаётся как есть", async () => {
    await add(certificate({ seria: "QZ", number: "1111111" }));
    const res = await request(ctx.app).get("/server/certificates/check?seria=qz&number=1111111");
    expect(res.status).toBe(200);
    expect(res.body.seria).toBe("QZ");
  });

  it("не работает по префиксу — реестр нельзя перебирать частичными номерами", async () => {
    const res = await request(ctx.app).get("/server/certificates/check?seria=АБ&number=12345");
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Сертифікат в базі не знайдено");
  });

  it("не находит чужую серию", async () => {
    expect(
      (await request(ctx.app).get("/server/certificates/check?seria=ВГ&number=1234567")).status,
    ).toBe(404);
  });

  it.each([
    ["без параметров", ""],
    ["нецифровой номер", "?seria=АБ&number=12ab"],
    ["спецсимволы в серии", "?seria=А'Б&number=123"],
  ])("отклоняет запрос: %s", async (_n, qs) => {
    expect((await request(ctx.app).get(`/server/certificates/check${qs}`)).status).toBe(400);
  });

  it("устойчив к SQL-инъекциям в параметрах", async () => {
    const res = await request(ctx.app).get(
      "/server/certificates/check?seria=АБ&number=1%27%20OR%20%271%27%3D%271",
    );
    expect(res.status).toBe(400);
  });

  it("ограничивает частоту запросов", async () => {
    const limited = await createTestContext({ RATE_LIMIT_ENABLED: "true" });
    try {
      let last = 0;
      for (let i = 0; i < 31; i++) {
        last = (await request(limited.app).get("/server/certificates/check?seria=АБ&number=1"))
          .status;
      }
      expect(last).toBe(429);
    } finally {
      await limited.close();
    }
  });
});

describe("права доступа к реестру", () => {
  const calls: [string, (token?: string) => request.Test][] = [
    ["GET /getall", (t) => withAuth(request(ctx.app).get("/server/certificates/getall"), t)],
    ["GET /", (t) => withAuth(request(ctx.app).get("/server/certificates"), t)],
    ["POST /add", (t) => withAuth(request(ctx.app).post("/server/certificates/add"), t).send(certificate())],
    ["POST /update", (t) => withAuth(request(ctx.app).post("/server/certificates/update"), t).send({ id: 1, name: "x" })],
    ["DELETE /:id", (t) => withAuth(request(ctx.app).delete("/server/certificates/1"), t)],
  ];
  const withAuth = (req: request.Test, token?: string) => (token ? req.set(bearer(token)) : req);

  it.each(calls)("%s: без токена — 401", async (_n, call) => {
    expect((await call()).status).toBe(401);
  });

  it.each(calls)("%s: обычному пользователю — 403", async (_n, call) => {
    expect((await call(user.accessToken)).status).toBe(403);
  });

  it("обычный пользователь не может добавить сертификат и реестр остаётся пустым", async () => {
    await add(certificate(), user.accessToken);
    const { rows } = await ctx.db.query("select count(*)::int as n from certificates");
    expect(rows[0].n).toBe(0);
  });
});

describe("POST /certificates/add", () => {
  it("создаёт сертификат; серия нормализуется в верхний регистр", async () => {
    const res = await add(certificate());
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ message: "Сертифікат створено", id: expect.any(Number) });

    const { rows } = await ctx.db.query("select seria, number from certificates");
    expect(rows).toEqual([{ seria: "АБ", number: "1234567" }]);
  });

  it("принимает номер числом и игнорирует присланный фронтом id", async () => {
    const res = await add(certificate({ number: 7654321, id: 7654321 }));
    expect(res.status).toBe(201);
    const { rows } = await ctx.db.query("select number from certificates");
    expect(rows[0].number).toBe("7654321");
  });

  it("не даёт создать дубль серии и номера (регистр серии не важен)", async () => {
    await add(certificate());
    const res = await add(certificate({ seria: "АБ" }));
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Сертифікат з таким номером вже є в базі");
  });

  it("та же серия с другим номером допустима", async () => {
    await add(certificate());
    expect((await add(certificate({ number: "7654321" }))).status).toBe(201);
  });

  it.each([
    ["без описания", { description: undefined }],
    ["пустое имя", { name: "" }],
    ["номер с буквами", { number: "12a" }],
    ["длинная серия", { seria: "ABCDEFGHIJK" }],
  ])("отклоняет: %s", async (_n, over) => {
    const res = await add(certificate(over));
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });
});

describe("чтение реестра админом", () => {
  beforeEach(async () => {
    for (let i = 1; i <= 25; i++) {
      await add(
        certificate({
          number: String(10000 + i),
          bearer: i === 7 ? "Шевченко Тарас" : `Учень ${i}`,
        }),
      );
    }
  });

  it("GET /getall отдаёт массив для текущих страниц админки", async () => {
    const res = await request(ctx.app)
      .get("/server/certificates/getall")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(25);
    expect(res.body[0]).toMatchObject({ id: expect.any(Number), seria: "АБ", number: "10001" });
  });

  it("GET / отдаёт страницу и общее количество", async () => {
    const res = await request(ctx.app)
      .get("/server/certificates?page=2&limit=10")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 25, page: 2, limit: 10 });
    expect(res.body.items).toHaveLength(10);
  });

  it("поиск идёт по серверу: по фамилии и по номеру", async () => {
    const byName = await request(ctx.app)
      .get("/server/certificates?q=шевченко")
      .set(bearer(admin.accessToken));
    expect(byName.body.total).toBe(1);
    expect(byName.body.items[0].bearer).toBe("Шевченко Тарас");

    const byNumber = await request(ctx.app)
      .get("/server/certificates?q=10025")
      .set(bearer(admin.accessToken));
    expect(byNumber.body.total).toBe(1);
  });

  it("спецсимволы поиска (% и _) не работают как шаблоны", async () => {
    const res = await request(ctx.app)
      .get("/server/certificates?q=%25")
      .set(bearer(admin.accessToken));
    expect(res.body.total).toBe(0);
  });

  it("ограничивает размер страницы", async () => {
    const res = await request(ctx.app)
      .get("/server/certificates?limit=1000")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(400);
  });
});

describe("POST /certificates/update и DELETE /certificates/:id", () => {
  let id: number;
  beforeEach(async () => {
    id = (await add(certificate())).body.id;
  });

  const update = (body: object) =>
    request(ctx.app).post("/server/certificates/update").set(bearer(admin.accessToken)).send(body);

  it("обновляет только переданные поля", async () => {
    const res = await update({ id, bearer: "Новий Власник" });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Сертифікат успішно оновлено");
    expect(res.body.certificate).toMatchObject({
      id,
      bearer: "Новий Власник",
      name: "Основи ресторанної справи",
      number: "1234567",
    });
  });

  it("без полей для обновления — 400", async () => {
    expect((await update({ id })).status).toBe(400);
  });

  it("несуществующий сертификат — 404", async () => {
    expect((await update({ id: 999999, name: "x" })).status).toBe(404);
  });

  it("не даёт переименовать в уже занятые серию и номер", async () => {
    await add(certificate({ number: "7654321" }));
    const res = await update({ id, number: "7654321" });
    expect(res.status).toBe(409);
  });

  it("не позволяет менять служебные колонки через тело запроса", async () => {
    const res = await update({ id, name: "ok", "role = 'admin', name": "hack" });
    expect(res.status).toBe(200);
    const { rows } = await ctx.db.query("select count(*)::int as n from certificates");
    expect(rows[0].n).toBe(1);
  });

  it("удаляет сертификат (204), повторно — 404", async () => {
    const del = () =>
      request(ctx.app).delete(`/server/certificates/${id}`).set(bearer(admin.accessToken));
    expect((await del()).status).toBe(204);
    expect((await del()).status).toBe(404);
    expect(
      (await request(ctx.app).get(`/server/certificates/check?seria=АБ&number=1234567`)).status,
    ).toBe(404);
  });

  it("DELETE с некорректным id — 400", async () => {
    const res = await request(ctx.app)
      .delete("/server/certificates/abc")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(400);
  });
});
