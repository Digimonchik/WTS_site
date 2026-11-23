import { z } from "zod";

export const PASSWORD_RULES = {
  minLength: 8,
  lower: /\p{Ll}/u,
  upper: /\p{Lu}/u,
  digit: /\d/,
} as const;

const password = z
  .string()
  .min(PASSWORD_RULES.minLength, "Пароль має бути не коротшим за 8 символів")
  .refine((p) => Buffer.byteLength(p, "utf8") <= 72, "Пароль задовгий")
  .refine(
    (p) => PASSWORD_RULES.lower.test(p) && PASSWORD_RULES.upper.test(p),
    "Пароль має містити велику та малу літеру",
  )
  .refine((p) => PASSWORD_RULES.digit.test(p), "Пароль має містити щонайменше одну цифру");

const name = z.string().trim().min(1, "Обов'язкове поле").max(100);

export const registrationSchema = z.object({
  login: z.string().trim().min(4, "Логін має бути довшим за 3 символи").max(64).optional(),
  password,
  firstName: name,
  lastName: name,
  patronymic: z.string().trim().max(100).default(""),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Некоректна пошта"))
    .transform((e) => e.toLowerCase()),
});

export const loginSchema = z.object({
  login: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(1024),
});

export const activationLinkSchema = z.uuid();
