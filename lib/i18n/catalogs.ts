import { setupI18n } from "@lingui/core"
import { messages as ja } from "@/locales/ja/messages"
import { messages as vi } from "@/locales/vi/messages"
import type { Locale } from "./locale"

export const catalogs = { vi, ja }

export function createLocaleI18n(locale: Locale) {
  return setupI18n({ locale, messages: { [locale]: catalogs[locale] } })
}
