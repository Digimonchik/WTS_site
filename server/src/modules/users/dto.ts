import type { Role } from "../../lib/tokens.js";

/** Строка таблицы users, как её возвращает pg (numeric приходит строкой). */
export interface UserRow {
  id: string;
  login: string;
  email: string;
  first_name: string;
  last_name: string;
  patronymic: string;
  password_hash: string;
  role: Role;
  is_activated: boolean;
  activation_link: string | null;
  balance: string;
  created_at: Date;
}

export interface TestDoneRow {
  test_name: string;
  bearer: string;
}

// Формы ответов — те, которые ожидает фронтенд (user, userInfo, info.testsDone).

export const toUserDto = (u: UserRow) => ({ login: u.login, id: u.id });

export const toUserInfoDto = (u: UserRow) => ({
  login: u.login,
  id: u.id,
  firstName: u.first_name,
  lastName: u.last_name,
  patronymic: u.patronymic,
  email: u.email,
  role: u.role,
});

export const toTestDone = (t: TestDoneRow) => ({
  bearer: t.bearer,
  testName: t.test_name,
});

export const toBalance = (u: Pick<UserRow, "balance">) => Number(u.balance);
