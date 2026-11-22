import { z } from "zod";

const password = z
  .string()
  .min(8, "Пароль має бути не коротшим за 8 символів")
  .refine((p) => Buffer.byteLength(p, "utf8") <= 72, "Пароль задовгий");

const name = z.string().trim().min(1, "Обов'язкове поле").max(100);

export const registrationSchema = z.object({
  login: z.string().trim().min(4, "Логін має бути довшим за 3 символи").max(64),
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
  login: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(1024),
});

export const activationLinkSchema = z.uuid();
