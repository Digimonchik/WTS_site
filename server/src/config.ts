import { z } from "zod";

const boolish = z
  .enum(["true", "false", "1", "0"])
  .transform((v) => v === "true" || v === "1");

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),

    DATABASE_URL: z.string().min(1, "обязательная переменная"),
    RUN_MIGRATIONS: boolish.default(true),

    JWT_ACCESS_SECRET: z
      .string()
      .min(32, "нужна случайная строка не короче 32 символов"),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
    BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12),

    // По умолчанию Secure-cookie включаются только в production (нужен HTTPS).
    COOKIE_SECURE: boolish.optional(),
    // Сколько прокси (Caddy) стоит перед приложением: нужно для IP и Secure-cookie.
    TRUST_PROXY: z.coerce.number().int().min(0).default(1),
    SITE_URL: z.url().default("https://w-ts.com.ua"),
    // Отправлять при регистрации письмо со ссылкой активации (вход не блокируется).
    SEND_ACTIVATION_EMAIL: boolish.default(false),
    RATE_LIMIT_ENABLED: boolish.default(true),

    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_TLS: z.enum(["starttls", "implicit", "none"]).default("starttls"),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    MAIL_FROM: z.string().optional(),
    MAIL_TO: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.SMTP_HOST) {
      for (const key of ["MAIL_FROM", "MAIL_TO"] as const) {
        if (!env[key]) {
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "обязательна, если задан SMTP_HOST",
          });
        }
      }
    }
  });

export type Config = ReturnType<typeof loadConfig>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  // Пустые значения (FOO=) считаем незаданными: так ведёт себя env_file в compose.
  const cleaned = Object.fromEntries(
    Object.entries(env).filter(([, v]) => v !== undefined && v !== ""),
  );
  const parsed = envSchema.safeParse(cleaned);
  if (!parsed.success) {
    throw new Error(
      `Некорректная конфигурация окружения:\n${z.prettifyError(parsed.error)}`,
    );
  }
  const e = parsed.data;

  return {
    env: e.NODE_ENV,
    port: e.PORT,
    logLevel: e.LOG_LEVEL,
    databaseUrl: e.DATABASE_URL,
    runMigrations: e.RUN_MIGRATIONS,
    jwt: {
      accessSecret: e.JWT_ACCESS_SECRET,
      accessTtlSeconds: e.ACCESS_TOKEN_TTL_SECONDS,
    },
    refresh: {
      ttlDays: e.REFRESH_TOKEN_TTL_DAYS,
      cookieName: "wts_rt",
    },
    bcryptCost: e.BCRYPT_COST,
    cookieSecure: e.COOKIE_SECURE ?? e.NODE_ENV === "production",
    trustProxy: e.TRUST_PROXY,
    siteUrl: e.SITE_URL.replace(/\/+$/, ""),
    sendActivationEmail: e.SEND_ACTIVATION_EMAIL,
    rateLimitEnabled: e.RATE_LIMIT_ENABLED,
    mail: {
      from: e.MAIL_FROM,
      to: e.MAIL_TO,
      smtp: e.SMTP_HOST
        ? {
            host: e.SMTP_HOST,
            port: e.SMTP_PORT,
            tls: e.SMTP_TLS,
            user: e.SMTP_USER,
            pass: e.SMTP_PASS,
          }
        : null,
    },
  };
}
