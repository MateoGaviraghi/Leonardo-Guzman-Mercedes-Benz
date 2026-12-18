import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Cloudflare (D-086): salida del build de OpenNext y la entrada del worker.
    ".open-next/**",
    ".wrangler/**",
    "worker.ts",
    // Herramientas locales de carga de datos (gitignored, no se publican).
    "carga/**",
  ]),
]);

export default eslintConfig;
