import { Router } from "express";
import { z } from "zod";
import type { Config } from "../../config.js";
import type { Logger } from "../../logger.js";
import { HttpError } from "../../lib/errors.js";
import { escapeHtml, singleLine } from "../../lib/html.js";
import { parse } from "../../lib/validate.js";
import type { Mailer } from "./mailer.js";

const requestSchema = z.object({
  formData: z.object({
    name: z.string().trim().min(1).max(200),
    email: z.string().trim().max(254).pipe(z.email()),
    phone: z.string().trim().min(3).max(40),
    message: z.string().trim().max(2000).default(""),
    courseName: z.string().trim().max(200).default(""),
  }),
});

export function createMailRouter(deps: {
  config: Config;
  mailer: Mailer;
  log: Logger;
  sendEmailLimiter: import("express").RequestHandler;
}) {
  const router = Router();

  // Заявка на курс с контактной формы. Получатель задаётся в настройках,
  // а не приходит от клиента.
  router.post("/send-email", deps.sendEmailLimiter, async (req, res) => {
    const { formData } = parse(requestSchema, req.body);
    const to = deps.config.mail.to;
    if (!to) {
      deps.log.warn("MAIL_TO не задан: заявка с формы не отправлена");
    }

    const course = formData.courseName || "без назви курсу";
    const rows: [string, string][] = [
      ["ПІБ", formData.name],
      ["Пошта", formData.email],
      ["Номер телефону", formData.phone],
      ["Додаткова інформація", formData.message || "—"],
    ];

    try {
      await deps.mailer.send({
        to: to ?? "",
        replyTo: formData.email,
        subject: singleLine(`Реєстрація на курс: ${course}`),
        text: [`Реєстрація на курс: ${course}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n"),
        html:
          `<h2>Реєстрація на курс: ${escapeHtml(course)}</h2>` +
          `<p><b>Контактна інформація:</b></p>` +
          `<ul>${rows
            .map(([k, v]) => `<li>${escapeHtml(k)}: ${escapeHtml(v)}</li>`)
            .join("")}</ul>`,
      });
    } catch (e) {
      deps.log.error({ err: e }, "не удалось отправить письмо");
      throw new HttpError(502, "Не вдалося надіслати повідомлення, спробуйте пізніше");
    }

    res.json({ ok: true });
  });

  return router;
}
