import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    // CRA поднимался на 3000 — сохраняем порт, чтобы не ломать привычки
    // и настройки CORS на бекенде.
    port: 3000,
  },

  build: {
    outDir: "build",
  },
});
