import type { LinguiConfig } from "@lingui/conf";
import { formatter as poFormatter } from "@lingui/format-po";

const config: LinguiConfig = {
  sourceLocale: "en",
  locales: ["en", "de"],
  catalogs: [
    {
      path: "<rootDir>/src/locales/{locale}",
      include: ["src"],
      exclude: ["**/node_modules/**", "**/dist/**", "**/*.js"],
    },
  ],
  format: poFormatter({ lineNumbers: false }),
};

export default config;
