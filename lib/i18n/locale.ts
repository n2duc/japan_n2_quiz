export const locales = ["vi", "ja"] as const
export type Locale = (typeof locales)[number]

const preferenceKey = "n2_quiz_lang"

export function resolveLocale(value: string | null): Locale {
  return value === "ja" ? "ja" : "vi"
}

export function readPreferredLocale(): Locale {
  try {
    return resolveLocale(localStorage.getItem(preferenceKey))
  } catch {
    return "vi"
  }
}

export function rememberLocale(locale: Locale) {
  try {
    localStorage.setItem(preferenceKey, locale)
  } catch {
    // The locale in the URL still works when storage is blocked.
  }
}
