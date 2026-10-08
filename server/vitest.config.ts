import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Все тесты используют одну тестовую БД и пересоздают в ней схему,
    // поэтому файлы гоняем последовательно.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
