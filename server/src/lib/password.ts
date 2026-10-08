import bcrypt from "bcryptjs";

/**
 * Хеширование паролей (bcrypt). Если стоимость (BCRYPT_COST) со временем повысят,
 * хеши пользователей обновляются при их следующем входе (needsRehash).
 */
export function createPasswordHasher(cost: number) {
  // Для несуществующего логина всё равно считаем bcrypt, чтобы время ответа
  // не выдавало, есть такой пользователь или нет.
  const dummyHash = bcrypt.hashSync("wts-dummy-password", cost);

  return {
    hash: (password: string) => bcrypt.hash(password, cost),
    verify: (password: string, hash: string) => bcrypt.compare(password, hash),
    verifyDummy: (password: string) => bcrypt.compare(password, dummyHash),
    needsRehash(hash: string): boolean {
      try {
        return bcrypt.getRounds(hash) < cost;
      } catch {
        return true;
      }
    },
  };
}

export type PasswordHasher = ReturnType<typeof createPasswordHasher>;
