import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

import seoPages from "./scripts/seo-plugin.js";

export default defineConfig({
  plugins: [react(), svgr(), seoPages()],

  server: {
    port: 3000,
    proxy: {
      "/server": "http://localhost:5000",
    },
  },

  build: {
    outDir: "build",
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router", "react-router-dom"],
          redux: ["@reduxjs/toolkit", "react-redux"],
        },
      },
    },
  },
});
