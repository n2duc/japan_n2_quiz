import type { LinguiConfig } from "@lingui/conf"

export default {
  sourceLocale: "vi",
  locales: ["vi", "ja"],
  catalogs: [
    {
      path: "locales/{locale}/messages",
      include: ["app", "components", "hooks", "lib"],
    },
  ],
} satisfies LinguiConfig
