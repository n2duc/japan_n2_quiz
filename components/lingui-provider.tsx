"use client"

import { setupI18n, type Messages } from "@lingui/core"
import { I18nProvider } from "@lingui/react"
import { useEffect, useState, type ReactNode } from "react"
import { rememberLocale, type Locale } from "@/lib/i18n/locale"

interface LinguiProviderProps {
  children: ReactNode
  locale: Locale
  messages: Messages
}

export function LinguiProvider({
  children,
  locale,
  messages,
}: LinguiProviderProps) {
  const [i18n] = useState(() =>
    setupI18n({ locale, messages: { [locale]: messages } })
  )

  useEffect(() => {
    rememberLocale(locale)
  }, [locale])

  return <I18nProvider i18n={i18n}>{children}</I18nProvider>
}
