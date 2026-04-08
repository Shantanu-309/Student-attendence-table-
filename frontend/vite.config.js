import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: path.resolve(__dirname, "../src/main/resources/static"),
    emptyOutDir: true,
  },
  server: {
    port:      5173,
    proxy: {
      "/students": { target: "http://localhost:8080", changeOrigin: true },
      "/attendance": { target: "http://localhost:8080", changeOrigin: true },
      "/performance": { target: "http://localhost:8080", changeOrigin: true },
      "/report": { target: "http://localhost:8080", changeOrigin: true },
    },
  },
});
