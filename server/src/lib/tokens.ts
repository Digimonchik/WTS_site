import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import type { Config } from "../config.js";

export type Role = "user" | "admin";
export type AccessClaims = { userId: string; role: Role };

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createTokenService(cfg: Pick<Config, "jwt">) {
  return {
    /** Короткоживущий JWT; клиент передаёт его в заголовке Authorization: Bearer. */
    signAccess(userId: string, role: Role): string {
      return jwt.sign({ role }, cfg.jwt.accessSecret, {
        algorithm: "HS256",
        subject: userId,
        expiresIn: cfg.jwt.accessTtlSeconds,
      });
    },

    verifyAccess(token: string): AccessClaims | null {
      try {
        const payload = jwt.verify(token, cfg.jwt.accessSecret, {
          algorithms: ["HS256"],
        });
        if (typeof payload === "string" || !payload.sub) return null;
        return {
          userId: payload.sub,
          role: payload["role"] === "admin" ? "admin" : "user",
        };
      } catch {
        return null;
      }
    },

    /**
     * Refresh-токен — случайная строка, а не JWT: в БД хранится только её sha256,
     * поэтому утечка БД не даёт готовых токенов, а сессию можно отозвать удалением строки.
     */
    newRefreshToken(): { token: string; hash: string } {
      const token = randomBytes(32).toString("base64url");
      return { token, hash: hashToken(token) };
    },
  };
}

export type TokenService = ReturnType<typeof createTokenService>;
