import { randomUUID } from "node:crypto";
import type { Config } from "../../config.js";
import { isUniqueViolation, type Db } from "../../db/pool.js";
import { conflict, notFound, unauthorized } from "../../lib/errors.js";
import { escapeHtml } from "../../lib/html.js";
import type { PasswordHasher } from "../../lib/password.js";
import { hashToken, type TokenService } from "../../lib/tokens.js";
import type { Logger } from "../../logger.js";
import type { Mailer } from "../mail/mailer.js";
import {
  toBalance,
  toTestDone,
  toUserDto,
  toUserInfoDto,
  type TestDoneRow,
  type UserRow,
} from "../users/dto.js";

export interface RegistrationInput {
  login?: string | undefined;
  password: string;
  firstName: string;
  lastName: string;
  patronymic: string;
  email: string;
}

export function loginBaseFromEmail(email: string): string {
  const local = (email.split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 50);
  if (!local) return "user";
  return local.length >= 4 ? local : local.padEnd(4, "0");
}

export interface Session {
  accessToken: string;
  user: ReturnType<typeof toUserDto>;
  userInfo: ReturnType<typeof toUserInfoDto>;
  info: {
    user: string;
    balance: number;
    testsDone: ReturnType<typeof toTestDone>[];
  };
}

export interface SessionResult {
  session: Session;
  refreshToken: string;
}

export const INVALID_CREDENTIALS = "Невірний логін або пароль";

export function createAuthService(deps: {
  config: Config;
  db: Db;
  tokens: TokenService;
  hasher: PasswordHasher;
  mailer: Mailer;
  log: Logger;
}) {
  const { config, db, tokens, hasher, mailer, log } = deps;

  async function buildSession(user: UserRow): Promise<Session> {
    const { rows } = await db.query<TestDoneRow>(
      "select test_name, bearer, created_at from tests_done where user_id = $1 order by id",
      [user.id],
    );
    return {
      accessToken: tokens.signAccess(user.id, user.role),
      user: toUserDto(user),
      userInfo: toUserInfoDto(user),
      info: {
        user: user.id,
        balance: toBalance(user),
        testsDone: rows.map(toTestDone),
      },
    };
  }

  async function startSession(user: UserRow, userAgent?: string): Promise<SessionResult> {
    const { token, hash } = tokens.newRefreshToken();
    await db.query(
      `insert into refresh_tokens (user_id, token_hash, expires_at, user_agent)
       values ($1, $2, now() + make_interval(days => $3::int), $4)`,
      [user.id, hash, config.refresh.ttlDays, userAgent?.slice(0, 300) ?? null],
    );
    await db.query(
      "delete from refresh_tokens where user_id = $1 and expires_at < now()",
      [user.id],
    );
    return { session: await buildSession(user), refreshToken: token };
  }

  async function sendActivationEmail(user: UserRow, link: string): Promise<void> {
    const url = `${config.siteUrl}/server/activate/${link}`;
    const name = escapeHtml(user.first_name);
    try {
      await mailer.send({
        to: user.email,
        subject: "Реєстрація на сайті w-ts.com.ua",
        text: `Доброго дня, ${user.first_name}! Для підтвердження пошти перейдіть за посиланням: ${url}`,
        html:
          `<p>Доброго дня, ${name}! Дякуємо за реєстрацію на сайті w-ts.com.ua.</p>` +
          `<p>Для підтвердження пошти, будь ласка, перейдіть за <a href="${escapeHtml(url)}">посиланням</a>.</p>`,
      });
    } catch (e) {
      log.error({ err: e, userId: user.id }, "не удалось отправить письмо активации");
    }
  }

  async function freeLogin(base: string): Promise<string> {
    const { rows } = await db.query<{ login: string }>(
      "select lower(login) as login from users where lower(login) = $1 or lower(login) like $1 || '%'",
      [base],
    );
    const used = new Set(rows.map((r) => r.login));
    if (!used.has(base)) return base;
    for (let n = 2; ; n++) {
      const candidate = `${base}${n}`;
      if (!used.has(candidate)) return candidate;
    }
  }

  return {
    async register(input: RegistrationInput, userAgent?: string): Promise<SessionResult> {
      const emailTaken = await db.query("select 1 from users where lower(email) = lower($1) limit 1", [
        input.email,
      ]);
      if (emailTaken.rowCount) {
        throw conflict("Користувач з такою поштою вже зареєстрований");
      }

      let login = input.login;
      if (login) {
        const loginTaken = await db.query("select 1 from users where lower(login) = lower($1) limit 1", [login]);
        if (loginTaken.rowCount) throw conflict("Користувач з таким логіном вже зареєстрований");
      } else {
        login = await freeLogin(loginBaseFromEmail(input.email));
      }

      const passwordHash = await hasher.hash(input.password);
      const activationLink = randomUUID();
      let user: UserRow;
      try {
        const { rows } = await db.query<UserRow>(
          `insert into users (login, email, first_name, last_name, patronymic, password_hash, activation_link)
           values ($1, $2, $3, $4, $5, $6, $7)
           returning *`,
          [
            login,
            input.email,
            input.firstName,
            input.lastName,
            input.patronymic,
            passwordHash,
            activationLink,
          ],
        );
        user = rows[0]!;
      } catch (e) {
        if (isUniqueViolation(e)) throw conflict("Користувач з таким логіном вже зареєстрований");
        throw e;
      }

      if (config.sendActivationEmail) await sendActivationEmail(user, activationLink);
      return startSession(user, userAgent);
    },

    async login(login: string, password: string, userAgent?: string): Promise<SessionResult> {
      const { rows } = await db.query<UserRow>(
        "select * from users where lower(login) = lower($1) or lower(email) = lower($1) order by (lower(login) = lower($1)) desc limit 1",
        [login],
      );
      const user = rows[0];

      if (!user) {
        await hasher.verifyDummy(password);
        throw unauthorized(INVALID_CREDENTIALS);
      }
      if (!(await hasher.verify(password, user.password_hash))) {
        throw unauthorized(INVALID_CREDENTIALS);
      }

      if (hasher.needsRehash(user.password_hash)) {
        const upgraded = await hasher.hash(password);
        await db.query("update users set password_hash = $1 where id = $2", [
          upgraded,
          user.id,
        ]);
      }
      return startSession(user, userAgent);
    },

    async refresh(refreshToken: string | undefined): Promise<Session> {
      if (!refreshToken) throw unauthorized();
      const { rows } = await db.query<UserRow>(
        `select u.* from refresh_tokens t
           join users u on u.id = t.user_id
          where t.token_hash = $1 and t.expires_at > now()`,
        [hashToken(refreshToken)],
      );
      const user = rows[0];
      if (!user) throw unauthorized();
      return buildSession(user);
    },

    async logout(refreshToken: string | undefined): Promise<void> {
      if (!refreshToken) return;
      await db.query("delete from refresh_tokens where token_hash = $1", [
        hashToken(refreshToken),
      ]);
    },

    async activate(link: string): Promise<void> {
      const { rowCount } = await db.query(
        "update users set is_activated = true where activation_link = $1",
        [link],
      );
      if (!rowCount) throw notFound("Некоректне посилання активації");
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
