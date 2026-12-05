import { getSiteMetadata, SiteDocument } from "@/components/site-document"
import { LinguiProvider } from "@/components/lingui-provider"
import { ProgressSaveNotice } from "@/components/progress-save-notice"

import { QuizProvider } from "@/lib/quiz-context"
import { ChatBot } from "@/components/chat-bot"
import { catalogs } from "@/lib/i18n/catalogs"
import { locales, resolveLocale } from "@/lib/i18n/locale"

export { viewport } from "@/components/site-document"

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

interface LangLayoutProps {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: Pick<LangLayoutProps, "params">) {
  return getSiteMetadata(resolveLocale((await params).lang))
}

export default async function LangLayout({
  children,
  params,
}: LangLayoutProps) {
  const { lang } = await params
  const locale = resolveLocale(lang)

  return (
    <SiteDocument language={locale}>
      <LinguiProvider key={locale} locale={locale} messages={catalogs[locale]}>
        <QuizProvider>
          {children}
          <ProgressSaveNotice />
          <ChatBot />
        </QuizProvider>
      </LinguiProvider>
    </SiteDocument>
  )
}
