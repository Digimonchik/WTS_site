import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

const NEWER_THAN_9_2 =
  /on conflict|gen_random_uuid|generated (always|by default) as identity|make_interval|jsonb|filter \(where|skip locked|index if not exists|column if not exists/i;

describe("совместимость с PostgreSQL 9.2 на хостинге", () => {
  it.each([...files(join(root, "src")), ...files(join(root, "migrations"))])(
    "%s не использует более новый SQL",
    (path) => {
      expect(readFileSync(path, "utf8")).not.toMatch(NEWER_THAN_9_2);
    },
  );
});
