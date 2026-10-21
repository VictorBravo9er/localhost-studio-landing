import { defineConfig, globalIgnores } from "eslint/config";

const eslintConfig = defineConfig([
  globalIgnores([
    "dist/**",
    "node_modules/**",
    "volumes/**",
    "docker/**",
  ]),
]);

export default eslintConfig;
