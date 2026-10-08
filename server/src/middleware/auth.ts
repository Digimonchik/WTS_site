import type { RequestHandler } from "express";
import type { Db } from "../db/pool.js";
import { forbidden, unauthorized } from "../lib/errors.js";
import type { AccessClaims, TokenService } from "../lib/tokens.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Заполняется middleware authenticate после проверки access-токена. */
      auth?: AccessClaims;
    }
  }
}

export function createAuthMiddleware(tokens: TokenService, db: Db) {
  /** Требует валидный access-токен в заголовке Authorization: Bearer <jwt>. */
  const authenticate: RequestHandler = (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token) throw unauthorized();
    const claims = tokens.verifyAccess(token);
    if (!claims) throw unauthorized();
    req.auth = claims;
    next();
  };

  /**
   * Роль берём из БД, а не из токена: разжалованный админ теряет права сразу,
   * а не через время жизни access-токена.
   */
  const requireAdmin: RequestHandler = async (req, _res, next) => {
    const { rows } = await db.query<{ role: string }>(
      "select role from users where id = $1",
      [req.auth?.userId],
    );
    if (rows[0]?.role !== "admin") throw forbidden();
    next();
  };

  return { authenticate, adminOnly: [authenticate, requireAdmin] as RequestHandler[] };
}

export type AuthMiddleware = ReturnType<typeof createAuthMiddleware>;
