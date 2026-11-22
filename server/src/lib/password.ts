import bcrypt from "bcryptjs";

export function createPasswordHasher(cost: number) {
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
