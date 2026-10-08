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
  login: string;
  password: string;
  firstName: string;
  lastName: string;
  patronymic: string;
  email: string;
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

/** Вход/регистрация/обновление сессии возвращают это: тело ответа + refresh-токен для cookie. */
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
      "select test_name, bearer from tests_done where user_id = $1 order by id",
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
    // заодно чистим просроченные сессии этого пользователя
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
      // Регистрация уже выполнена; письмо не должно её ронять
      log.error({ err: e, userId: user.id }, "не удалось отправить письмо активации");
    }
  }

  return {
    async register(input: RegistrationInput, userAgent?: string): Promise<SessionResult> {
      const taken = await db.query(
        "select (lower(login) = lower($1)) as by_login from users where lower(login) = lower($1) or lower(email) = lower($2) limit 2",
        [input.login, input.email],
      );
      if (taken.rows.some((r: { by_login: boolean }) => r.by_login)) {
        throw conflict("Користувач з таким логіном вже зареєстрований");
      }
      if (taken.rows.length > 0) {
        throw conflict("Користувач з такою поштою вже зареєстрований");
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
            input.login,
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
        // гонка двух одинаковых регистраций
        if (isUniqueViolation(e)) throw conflict("Користувач з таким логіном вже зареєстрований");
        throw e;
      }

      if (config.sendActivationEmail) await sendActivationEmail(user, activationLink);
      return startSession(user, userAgent);
    },

    async login(login: string, password: string, userAgent?: string): Promise<SessionResult> {
      const { rows } = await db.query<UserRow>(
        "select * from users where lower(login) = lower($1)",
        [login],
      );
      const user = rows[0];

      // Одно и то же сообщение для «нет такого логина» и «неверный пароль»
      if (!user) {
        await hasher.verifyDummy(password);
        throw unauthorized(INVALID_CREDENTIALS);
      }
      if (!(await hasher.verify(password, user.password_hash))) {
        throw unauthorized(INVALID_CREDENTIALS);
      }

      // Если BCRYPT_COST повысили, хеш пользователя обновляется при его входе
      if (hasher.needsRehash(user.password_hash)) {
        const upgraded = await hasher.hash(password);
        await db.query("update users set password_hash = $1 where id = $2", [
          upgraded,
          user.id,
        ]);
      }
      return startSession(user, userAgent);
    },

    /** Обновляет access-токен по refresh-cookie. Сам refresh-токен остаётся прежним. */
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
