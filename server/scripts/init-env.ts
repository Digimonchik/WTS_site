// Создаёт файлы окружения для compose со свежими случайными секретами.
//
//   npm run init:env -- --local                  # для проверки на своём компьютере (http://localhost)
//   npm run init:env -- --domain w-ts.com.ua     # для сервера (HTTPS, домен)
//
// Что создаётся в корне репозитория: .env (адрес сайта), .env.backend (бэкенд), .env.db (PostgreSQL).
// Существующие файлы не перезаписываются. Значения секретов в консоль не выводятся.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export interface InitEnvOptions {
  /** Куда класть файлы (корень репозитория). */
  outDir: string;
  /** Домен сайта; для локальной проверки не задаётся. */
  domain?: string | undefined;
  local: boolean;
  secret?: (bytes: number) => string;
}

const randomSecret = (bytes: number) => randomBytes(bytes).toString("base64url");

/** Достаёт значение переменной из существующего env-файла. */
function readVar(path: string, name: string): string | undefined {
  if (!existsSync(path)) return undefined;
  const line = readFileSync(path, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim() || undefined;
}

export function initEnv(opts: InitEnvOptions): { created: string[]; kept: string[] } {
  const secret = opts.secret ?? randomSecret;
  const created: string[] = [];
  const kept: string[] = [];

  const write = (name: string, content: string) => {
    const path = join(opts.outDir, name);
    if (existsSync(path)) {
      kept.push(name);
      return;
    }
    // 0600: файл с секретами читает только владелец
    writeFileSync(path, content, { mode: 0o600 });
    created.push(name);
  };

  const siteAddress = opts.local ? "http://localhost" : opts.domain!;
  const siteUrl = opts.local ? "http://localhost" : `https://${opts.domain!}`;

  write(
    ".env",
    [
      "# Окружение для compose.yaml",
      `SITE_ADDRESS=${siteAddress}`,
      `WTS_DIR=${opts.local ? "./.local" : "/srv/wts"}`,
      "",
    ].join("\n"),
  );

  // Пароль БД должен совпадать в .env.db и в DATABASE_URL, поэтому при наличии .env.db берём его оттуда
  const dbPassword =
    readVar(join(opts.outDir, ".env.db"), "POSTGRES_PASSWORD") ?? secret(24);
  write(
    ".env.db",
    ["POSTGRES_USER=wts", `POSTGRES_PASSWORD=${dbPassword}`, "POSTGRES_DB=wts", ""].join("\n"),
  );

  write(
    ".env.backend",
    [
      "# Окружение бэкенда. Остальные настройки (почта и др.) — в server/.env.example",
      "NODE_ENV=production",
      "PORT=5000",
      `DATABASE_URL=postgres://wts:${dbPassword}@db:5432/wts`,
      `JWT_ACCESS_SECRET=${secret(48)}`,
      `SITE_URL=${siteUrl}`,
      "TRUST_PROXY=1",
      ...(opts.local ? ["# локальная проверка по http: Secure-cookie не заработают", "COOKIE_SECURE=false"] : []),
      "",
    ].join("\n"),
  );

  return { created, kept };
}

function main() {
  const { values } = parseArgs({
    options: {
      local: { type: "boolean", default: false },
      domain: { type: "string" },
      out: { type: "string" },
    },
  });
  if (values.local === Boolean(values.domain)) {
    console.error("Укажите ровно одно: --local или --domain <домен>, например --domain w-ts.com.ua");
    process.exit(1);
  }
  if (values.domain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(values.domain)) {
    console.error(`Некорректный домен: ${values.domain}`);
    process.exit(1);
  }

  const outDir = values.out ?? fileURLToPath(new URL("../..", import.meta.url));
  const { created, kept } = initEnv({
    outDir,
    domain: values.domain,
    local: values.local === true,
  });
  for (const f of created) console.log(`создан   ${f}`);
  for (const f of kept) console.log(`уже есть ${f} (не тронут)`);
  if (created.length) console.log("\nСекреты сгенерированы случайно и в консоль не выводятся. В git эти файлы не попадают.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
