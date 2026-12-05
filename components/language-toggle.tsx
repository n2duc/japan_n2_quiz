"use client"

import { useLingui } from "@lingui/react"
import { rememberLocale, type Locale } from "@/lib/i18n/locale"
import { uiMessages } from "@/lib/i18n/ui-messages"

export function LanguageToggle() {
  const { _: t, i18n } = useLingui()
  const language = i18n.locale

  const handleSelectLanguage = (targetLang: Locale) => {
    if (targetLang === language) return
    rememberLocale(targetLang)
    const { pathname, search, hash } = window.location
    const target = pathname.replace(/^\/(vi|ja)(?=\/|$)/, `/${targetLang}`)
    // Load the locale's HTML so the theme bootstrap runs before React mounts.
    window.location.replace(`${target}${search}${hash}`)
  }

  return (
    <div
      role="group"
      aria-label={t(uiMessages.languageSelection)}
      className="relative grid h-10 w-22 grid-cols-2 rounded-full border border-slate-200 bg-white p-1 select-none dark:border-white/10 dark:bg-[#1a1c26]"
    >
      {/* Sliding active indicator pill */}
      <div
        className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#5368a4] transition-transform duration-200 ease-out will-change-transform ${language === "ja" ? "translate-x-full" : "translate-x-0"
          }`}
      />

      <button
        type="button"
        onClick={() => handleSelectLanguage("vi")}
        title="Tiếng Việt"
        aria-pressed={language === "vi"}
        className={`relative z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-colors duration-200 ${language === "vi"
          ? "text-white"
          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => handleSelectLanguage("ja")}
        title="日本語"
        aria-pressed={language === "ja"}
        className={`relative z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-colors duration-200 ${language === "ja"
          ? "text-white"
          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
      >
        JA
      </button>
    </div>
  )
}
