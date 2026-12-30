import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", ".next-autosave/**", ".next-verify/**", ".next-audit/**", ".next-editor/**", ".next-seo-check/**", ".next-commentfix/**", ".next-savefix/**", ".turbo/**", "out/**", "build/**", "next-env.d.ts", "data/**", "scripts/**", "bildungsdoc-ci-setup/**", "notes/**"]),
]);
