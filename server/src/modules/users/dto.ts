import type { Role } from "../../lib/tokens.js";

export interface UserRow {
  id: string;
  login: string;
  email: string;
  first_name: string;
  last_name: string;
  patronymic: string;
  phone: string;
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
  created_at: Date;
}

export const toUserDto = (u: UserRow) => ({ login: u.login, id: u.id });

export const toUserInfoDto = (u: UserRow) => ({
  login: u.login,
  id: u.id,
  firstName: u.first_name,
  lastName: u.last_name,
  patronymic: u.patronymic,
  email: u.email,
  phone: u.phone,
  role: u.role,
});

export const toTestDone = (t: TestDoneRow) => ({
  bearer: t.bearer,
  testName: t.test_name,
  issuedAt: t.created_at.toISOString(),
});

export const toBalance = (u: Pick<UserRow, "balance">) => Number(u.balance);
