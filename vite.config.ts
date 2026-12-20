import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = import.meta.dirname;
const watchedPrefixes = [
  path.join(rootDir, "src"),
  path.join(rootDir, "public"),
];
const watchedFiles = new Set([
  rootDir,
  path.join(rootDir, "index.html"),
  path.join(rootDir, "package.json"),
  path.join(rootDir, "tsconfig.json"),
  path.join(rootDir, "vite.config.ts"),
]);

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ["VITE_", "SUPABASE_"],
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
    },
  },
  server: {
    port: 3000,
    host: "0.0.0.0",
    watch: {
      ignored: (filePath: string) => {
        const normalized = path.resolve(filePath);
        if (watchedFiles.has(normalized)) return false;
        return !watchedPrefixes.some(
          (prefix) =>
            normalized === prefix || normalized.startsWith(prefix + path.sep),
        );
      },
    },
  },
  preview: {
    port: 3000,
    host: "0.0.0.0",
  },
});
