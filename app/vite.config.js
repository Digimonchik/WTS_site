import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
  },

  build: {
    outDir: "build",
    rollupOptions: {
      output: {
        // Редко меняющиеся библиотеки — в отдельные чанки (лучше кэшируются).
        // @react-pdf/renderer сюда не входит: он подгружается динамически.
        manualChunks: {
          react: ["react", "react-dom", "react-router", "react-router-dom"],
          redux: ["@reduxjs/toolkit", "react-redux"],
        },
      },
    },
  },
});
