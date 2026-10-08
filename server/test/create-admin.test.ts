import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createOrPromoteAdmin } from "../src/cli/create-admin.js";
import { createPasswordHasher } from "../src/lib/password.js";
import { initEnv } from "../scripts/init-env.js";
import {
  baseEnv,
  bearer,
  createTestContext,
  registerUser,
  resetData,
  type TestContext,
} from "./helpers.js";

const run = promisify(execFile);

let ctx: TestContext;
const hasher = createPasswordHasher(4);

beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(() => resetData(ctx.db));

const admin = {
  login: "boss",
  email: "boss@example.test",
  firstName: "Директор",
  lastName: "Школи",
  password: "strong-pass-123",
};

describe("createOrPromoteAdmin", () => {
  it("создаёт админа, который сразу может войти и управлять реестром", async () => {
    const result = await createOrPromoteAdmin(ctx.db, hasher, admin);
    expect(result).toEqual({ action: "created", login: "boss" });

    const login = await request(ctx.app)
      .post("/server/login")
      .send({ login: "boss", password: admin.password });
    expect(login.status).toBe(200);
    expect(login.body.userInfo.role).toBe("admin");

    const list = await request(ctx.app)
      .get("/server/certificates/getall")
      .set(bearer(login.body.accessToken));
    expect(list.status).toBe(200);
  });

  it("пароль хранится как bcrypt-хеш", async () => {
    await createOrPromoteAdmin(ctx.db, hasher, admin);
    const { rows } = await ctx.db.query("select password_hash from users where login = 'boss'");
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  it("существующего пользователя назначает админом, не меняя пароль", async () => {
    const user = await registerUser(ctx, { login: "Ivan_K" });
    const result = await createOrPromoteAdmin(ctx.db, hasher, {
      login: "ivan_k",
      password: "ignored-password-1",
    });
    expect(result).toEqual({ action: "promoted", login: "Ivan_K" });

    const { rows } = await ctx.db.query("select role from users where id = $1", [user.id]);
    expect(rows[0].role).toBe("admin");
    // прежний пароль работает, «новый» из аргументов проигнорирован
    const login = await request(ctx.app)
      .post("/server/login")
      .send({ login: "ivan_k", password: "correct-horse-1" });
    expect(login.status).toBe(200);
    const wrong = await request(ctx.app)
      .post("/server/login")
      .send({ login: "ivan_k", password: "ignored-password-1" });
    expect(wrong.status).toBe(401);
  });

  it("повторный запуск не создаёт дубль", async () => {
    await createOrPromoteAdmin(ctx.db, hasher, admin);
    const again = await createOrPromoteAdmin(ctx.db, hasher, admin);
    expect(again.action).toBe("promoted");
    const { rows } = await ctx.db.query("select count(*)::int as n from users");
    expect(rows[0].n).toBe(1);
  });

  it.each([
    ["слабый пароль", { password: "short" }, /password/],
    ["без почты", { email: undefined }, /email/],
    ["некорректная почта", { email: "nope" }, /email/],
    ["без имени", { firstName: undefined }, /firstName/],
    ["короткий логин", { login: "abc" }, /login/],
  ])("не создаёт админа: %s", async (_n, over, problem) => {
    await expect(createOrPromoteAdmin(ctx.db, hasher, { ...admin, ...over })).rejects.toThrow(
      problem,
    );
    const { rows } = await ctx.db.query("select count(*)::int as n from users");
    expect(rows[0].n).toBe(0);
  });

  it("не создаёт админа с чужой почтой", async () => {
    await registerUser(ctx, { email: "boss@example.test" });
    await expect(createOrPromoteAdmin(ctx.db, hasher, admin)).rejects.toThrow(/уже занята/);
  });
});

describe("команда create-admin (через stdin)", () => {
  it("читает пароль из stdin и создаёт админа в БД", async () => {
    const child = run(
      process.execPath,
      [
        "--import",
        "tsx",
        "src/cli/create-admin.ts",
        "--login", "cli_boss",
        "--email", "cli@example.test",
        "--first-name", "Олег",
        "--last-name", "Тестовий",
      ],
      { env: { ...process.env, ...baseEnv, ADMIN_PASSWORD: "" }, timeout: 30_000 },
    );
    child.child.stdin?.end("pipe-password-123\n");
    const { stdout } = await child;
    expect(stdout).toContain("Администратор «cli_boss» создан");

    const login = await request(ctx.app)
      .post("/server/login")
      .send({ login: "cli_boss", password: "pipe-password-123" });
    expect(login.status).toBe(200);
    expect(login.body.userInfo.role).toBe("admin");
  });

  it("без --login завершается с ошибкой и подсказкой", async () => {
    await expect(
      run(process.execPath, ["--import", "tsx", "src/cli/create-admin.ts"], {
        env: { ...process.env, ...baseEnv },
        timeout: 30_000,
      }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining("--login") });
  });
});

describe("init-env", () => {
  const withTmp = (fn: (dir: string) => void) => {
    const dir = mkdtempSync(join(tmpdir(), "wts-env-"));
    try {
      fn(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const vars = (file: string) =>
    Object.fromEntries(
      readFileSync(file, "utf8")
        .split("\n")
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
    );

  it("для сервера: домен, HTTPS, Secure-cookie по умолчанию, пароль БД совпадает в двух файлах", () => {
    withTmp((dir) => {
      const res = initEnv({ outDir: dir, domain: "w-ts.com.ua", local: false });
      expect(res.created.sort()).toEqual([".env", ".env.backend", ".env.db"]);

      const env = vars(join(dir, ".env"));
      const be = vars(join(dir, ".env.backend"));
      const db = vars(join(dir, ".env.db"));
      expect(env["SITE_ADDRESS"]).toBe("w-ts.com.ua");
      expect(env["WTS_DIR"]).toBe("/srv/wts");
      expect(be["SITE_URL"]).toBe("https://w-ts.com.ua");
      expect(be["COOKIE_SECURE"]).toBeUndefined();
      expect(be["DATABASE_URL"]).toBe(`postgres://wts:${db["POSTGRES_PASSWORD"]}@db:5432/wts`);
      expect(be["JWT_ACCESS_SECRET"]!.length).toBeGreaterThanOrEqual(32);
      expect(db["POSTGRES_PASSWORD"]!.length).toBeGreaterThanOrEqual(20);
    });
  });

  it("сгенерированный .env.backend проходит проверку конфигурации сервера", async () => {
    const { loadConfig } = await import("../src/config.js");
    withTmp((dir) => {
      initEnv({ outDir: dir, domain: "w-ts.com.ua", local: false });
      const be = vars(join(dir, ".env.backend"));
      const cfg = loadConfig(be as NodeJS.ProcessEnv);
      expect(cfg.cookieSecure).toBe(true);
      expect(cfg.siteUrl).toBe("https://w-ts.com.ua");
    });
  });

  it("для локальной проверки: http и COOKIE_SECURE=false", () => {
    withTmp((dir) => {
      initEnv({ outDir: dir, local: true });
      expect(vars(join(dir, ".env"))["SITE_ADDRESS"]).toBe("http://localhost");
      expect(vars(join(dir, ".env.backend"))["COOKIE_SECURE"]).toBe("false");
    });
  });

  it("секреты у каждого запуска разные", () => {
    const secrets = [0, 1].map(() => {
      let s = "";
      withTmp((dir) => {
        initEnv({ outDir: dir, local: true });
        s = vars(join(dir, ".env.backend"))["JWT_ACCESS_SECRET"]!;
      });
      return s;
    });
    expect(secrets[0]).not.toBe(secrets[1]);
  });

  it("не перезаписывает существующие файлы и берёт пароль БД из существующего .env.db", () => {
    withTmp((dir) => {
      writeFileSync(join(dir, ".env.db"), "POSTGRES_USER=wts\nPOSTGRES_PASSWORD=keep-me-123\nPOSTGRES_DB=wts\n");
      writeFileSync(join(dir, ".env"), "SITE_ADDRESS=custom.example\n");

      const res = initEnv({ outDir: dir, domain: "w-ts.com.ua", local: false });
      expect(res.kept.sort()).toEqual([".env", ".env.db"]);
      expect(res.created).toEqual([".env.backend"]);
      expect(readFileSync(join(dir, ".env"), "utf8")).toBe("SITE_ADDRESS=custom.example\n");
      expect(vars(join(dir, ".env.backend"))["DATABASE_URL"]).toContain(":keep-me-123@db:5432");
    });
  });

  it("файлы с секретами доступны только владельцу (0600)", () => {
    if (process.platform === "win32") return;
    withTmp((dir) => {
      initEnv({ outDir: dir, local: true });
      for (const f of [".env", ".env.backend", ".env.db"]) {
        expect(existsSync(join(dir, f))).toBe(true);
        expect(statSync(join(dir, f)).mode & 0o777).toBe(0o600);
      }
    });
  });
});
