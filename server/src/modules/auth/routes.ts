import { Router, type RequestHandler, type Response } from "express";
import type { Config } from "../../config.js";
import { parse } from "../../lib/validate.js";
import { activationLinkSchema, loginSchema, registrationSchema } from "./schemas.js";
import type { AuthService, SessionResult } from "./service.js";

export function createAuthRouter(deps: {
  config: Config;
  service: AuthService;
  limiters: { login: RequestHandler; registration: RequestHandler };
}) {
  const { config, service, limiters } = deps;
  const router = Router();

  // Cookie видна только под /server и не отдаётся сторонним сайтам.
  const cookieOptions = {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "strict",
    path: "/server",
  } as const;

  function sendSession(res: Response, { session, refreshToken }: SessionResult) {
    res.cookie(config.refresh.cookieName, refreshToken, {
      ...cookieOptions,
      maxAge: config.refresh.ttlDays * 24 * 60 * 60 * 1000,
    });
    res.json(session);
  }

  router.post("/registration", limiters.registration, async (req, res) => {
    const input = parse(registrationSchema, req.body);
    sendSession(res, await service.register(input, req.get("user-agent")));
  });

  router.post("/login", limiters.login, async (req, res) => {
    const { login, password } = parse(loginSchema, req.body);
    sendSession(res, await service.login(login, password, req.get("user-agent")));
  });

  // Фронт вызывает при загрузке страницы: по cookie выдаёт новый access-токен
  router.get("/refresh", async (req, res) => {
    const token = req.cookies?.[config.refresh.cookieName] as string | undefined;
    try {
      res.json(await service.refresh(token));
    } catch (e) {
      res.clearCookie(config.refresh.cookieName, cookieOptions);
      throw e;
    }
  });

  router.post("/logout", async (req, res) => {
    const token = req.cookies?.[config.refresh.cookieName] as string | undefined;
    await service.logout(token);
    res.clearCookie(config.refresh.cookieName, cookieOptions);
    // у прежних посетителей сайта в браузере может лежать cookie прошлой версии сервера
    // (корень домена) — убираем и её
    res.clearCookie("refreshToken", { path: "/" });
    res.json({ ok: true });
  });

  router.get("/activate/:link", async (req, res) => {
    const link = parse(activationLinkSchema, req.params["link"]);
    await service.activate(link);
    res.redirect(config.siteUrl);
  });

  return router;
}
