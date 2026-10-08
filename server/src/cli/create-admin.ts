// Создаёт администратора или назначает им уже зарегистрированного пользователя.
//
//   docker compose exec backend node dist/cli/create-admin.js \
//     --login boss --email boss@w-ts.com.ua --first-name Імʼя --last-name Прізвище
//
// Пароль не передаётся аргументом (он остался бы в истории оболочки): скрипт спросит его
// в терминале (скрытый ввод). Для автоматизации можно передать его через stdin или ADMIN_PASSWORD.
// Если пользователь с таким логином уже есть, он просто становится админом, пароль не меняется.
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadConfig } from "../config.js";
import { migrate } from "../db/migrate.js";
import { createPool, type Db } from "../db/pool.js";
import { createPasswordHasher, type PasswordHasher } from "../lib/password.js";
import { registrationSchema } from "../modules/auth/schemas.js";

export interface AdminInput {
  login: string;
  email?: string | undefined;
  firstName?: string | undefined;
  lastName?: string | undefined;
  patronymic?: string | undefined;
  password?: string | undefined;
}

export type AdminResult = { action: "created" | "promoted"; login: string };

export async function createOrPromoteAdmin(
  db: Db,
  hasher: PasswordHasher,
  input: AdminInput,
): Promise<AdminResult> {
  const existing = await db.query<{ id: string; login: string }>(
    "select id, login from users where lower(login) = lower($1)",
    [input.login.trim()],
  );
  const found = existing.rows[0];
  if (found) {
    await db.query("update users set role = 'admin', is_activated = true where id = $1", [
      found.id,
    ]);
    return { action: "promoted", login: found.login };
  }

  // Новый пользователь: те же правила, что у обычной регистрации
  const parsed = registrationSchema.safeParse({
    login: input.login,
    password: input.password ?? "",
    firstName: input.firstName ?? "",
    lastName: input.lastName ?? "",
    patronymic: input.patronymic ?? "",
    email: input.email ?? "",
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`Нельзя создать администратора:\n  - ${problems.join("\n  - ")}`);
  }
  const u = parsed.data;

  const emailTaken = await db.query("select 1 from users where lower(email) = lower($1)", [
    u.email,
  ]);
  if (emailTaken.rowCount) {
    throw new Error(`Почта ${u.email} уже занята другим пользователем`);
  }

  await db.query(
    `insert into users (login, email, first_name, last_name, patronymic, password_hash,
                        role, is_activated)
     values ($1, $2, $3, $4, $5, $6, 'admin', true)`,
    [u.login, u.email, u.firstName, u.lastName, u.patronymic, await hasher.hash(u.password)],
  );
  return { action: "created", login: u.login };
}

// ───────────────────────── ввод пароля ─────────────────────────

async function readStdinLine(): Promise<string> {
  let data = "";
  for await (const chunk of process.stdin) data += String(chunk);
  return data.split(/\r?\n/)[0] ?? "";
}

/** Спрашивает строку без отображения символов. */
function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";

    const finish = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      process.stdout.write("\n");
    };
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          finish();
          resolve(value);
          return;
        }
        if (ch === "\u0003") {
          finish();
          process.exit(130); // Ctrl+C
        }
        if (ch === "\u007f" || ch === "\b") value = Array.from(value).slice(0, -1).join("");
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

async function obtainPassword(): Promise<string> {
  if (process.env["ADMIN_PASSWORD"]) return process.env["ADMIN_PASSWORD"];
  if (!process.stdin.isTTY) return readStdinLine();

  const first = await promptHidden("Пароль администратора: ");
  const second = await promptHidden("Повторите пароль: ");
  if (first !== second) throw new Error("Пароли не совпадают");
  return first;
}

// ───────────────────────── запуск ─────────────────────────

async function main() {
  const { values } = parseArgs({
    options: {
      login: { type: "string" },
      email: { type: "string" },
      "first-name": { type: "string" },
      "last-name": { type: "string" },
      patronymic: { type: "string" },
    },
  });
  if (!values.login) {
    throw new Error(
      "Укажите --login (для нового админа ещё --email, --first-name, --last-name).",
    );
  }

  const config = loadConfig();
  const pool = createPool(config.databaseUrl);
  try {
    // чистая база: схема может быть ещё не создана, если сервер ни разу не запускался
    await migrate(pool);

    const exists = await pool.query("select 1 from users where lower(login) = lower($1)", [
      values.login,
    ]);
    const password = exists.rowCount ? undefined : await obtainPassword();

    const result = await createOrPromoteAdmin(pool, createPasswordHasher(config.bcryptCost), {
      login: values.login,
      email: values.email,
      firstName: values["first-name"],
      lastName: values["last-name"],
      patronymic: values.patronymic,
      password,
    });
    console.log(
      result.action === "created"
        ? `Администратор «${result.login}» создан.`
        : `Пользователь «${result.login}» теперь администратор.`,
    );
  } finally {
    await pool.end();
  }
}

// Запускаем только при вызове как скрипта, а не при импорте из тестов
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e: unknown) => {
    console.error((e as Error).message);
    process.exit(1);
  });
}
