import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  globalIgnores([
    "dist/**",
    "node_modules/**",
    "supabase/**",
    "scripts/**",
  ]),
]);

export default eslintConfig;
