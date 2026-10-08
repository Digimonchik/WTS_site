import nodemailer from "nodemailer";
import type { Config } from "../../config.js";
import type { Logger } from "../../logger.js";

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export function createMailer(mail: Config["mail"], log: Logger): Mailer {
  // Без SMTP (разработка, тесты) письма не уходят, а пишутся в лог.
  if (!mail.smtp) {
    return {
      async send(message) {
        log.warn(
          { to: message.to, subject: message.subject },
          "SMTP не настроен: письмо не отправлено",
        );
      },
    };
  }

  const { host, port, tls, user, pass } = mail.smtp;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: tls === "implicit",
    requireTLS: tls === "starttls",
    ignoreTLS: tls === "none",
    auth: user ? { user, pass: pass ?? "" } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

  return {
    async send(message) {
      await transport.sendMail({ from: mail.from, ...message });
    },
  };
}
