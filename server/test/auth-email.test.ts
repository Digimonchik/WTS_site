import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { loginBaseFromEmail } from "../src/modules/auth/service.js";
import { createTestContext, newUser, registerUser, resetData, type TestContext } from "./helpers.js";

let ctx: TestContext;
beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(async () => {
  await resetData(ctx.db);
});

const register = (over: Record<string, unknown>) =>
  request(ctx.app).post("/server/registration").send(newUser(over));

describe("регистрация без логина", () => {
  it("создаёт логин из почты", async () => {
    const { login: _login, ...rest } = newUser({ email: "Olena.Koval@Example.test" });
    const res = await request(ctx.app).post("/server/registration").send(rest);
    expect(res.status).toBe(200);
    expect(res.body.userInfo).toMatchObject({ login: "olena.koval", email: "olena.koval@example.test" });
  });

  it("добавляет номер, если такой логин уже занят", async () => {
    await registerUser(ctx, { login: "olena.koval", email: "first@example.test" });
    const { login: _a, ...second } = newUser({ email: "olena.koval@example.test" });
    const { login: _b, ...third } = newUser({ email: "olena.koval@other.test" });

    const two = await request(ctx.app).post("/server/registration").send(second);
    const three = await request(ctx.app).post("/server/registration").send(third);
    expect(two.body.userInfo.login).toBe("olena.koval2");
    expect(three.body.userInfo.login).toBe("olena.koval3");
  });

  it("логин с явным значением по-прежнему проверяется на занятость", async () => {
    await registerUser(ctx, { login: "ivan_k" });
    const res = await register({ login: "IVAN_K", email: "another@example.test" });
    expect(res.status).toBe(409);
  });

  it("почта по-прежнему уникальна без учёта регистра", async () => {
    await registerUser(ctx, { email: "ivan@example.test" });
    const res = await register({ login: "ivan_two", email: "IVAN@example.test" });
    expect(res.status).toBe(409);
    expect(res.body.message ?? res.body.error).toMatch(/поштою/);
  });
});

describe("правила пароля", () => {
  it.each([
    ["без великої літери", "lowercase-only-1"],
    ["без малої літери", "UPPERCASE-ONLY-1"],
    ["без цифри", "NoDigitsHere"],
    ["короткий", "Ab1"],
  ])("отклоняет пароль %s", async (_label, password) => {
    const res = await register({ password });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e: { path: string }) => e.path)).toContain("password");
  });

  it("приймає кириличні літери у різних регістрах", async () => {
    const res = await register({ password: "Пароль-2026" });
    expect(res.status).toBe(200);
  });
});

describe("вход по почте", () => {
  it("пускает по почте и по логину", async () => {
    await registerUser(ctx, { login: "ivan_k", email: "ivan@example.test" });
    const byEmail = await request(ctx.app)
      .post("/server/login")
      .send({ login: "IVAN@example.test", password: newUser().password });
    const byLogin = await request(ctx.app)
      .post("/server/login")
      .send({ login: "ivan_k", password: newUser().password });
    expect(byEmail.status).toBe(200);
    expect(byLogin.status).toBe(200);
    expect(byEmail.body.user.id).toBe(byLogin.body.user.id);
  });

  it("неверный пароль при входе по почте — 401", async () => {
    await registerUser(ctx, { email: "ivan@example.test" });
    const res = await request(ctx.app)
      .post("/server/login")
      .send({ login: "ivan@example.test", password: "Wrong-password-1" });
    expect(res.status).toBe(401);
  });
});

describe("loginBaseFromEmail", () => {
  it.each([
    ["olena.koval@example.test", "olena.koval"],
    ["Ivan+news@example.test", "ivannews"],
    ["ab@example.test", "ab00"],
    ["олена@example.test", "user"],
    ["..x_y..@example.test", "x_y0"],
  ])("%s → %s", (email, expected) => {
    expect(loginBaseFromEmail(email)).toBe(expected);
  });
});
