import manifest from "@/public/manifest.json"
import { createLocaleI18n } from "@/lib/i18n/catalogs"
import { locales, resolveLocale } from "@/lib/i18n/locale"
import { uiMessages } from "@/lib/i18n/ui-messages"

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string }> }
) {
  const locale = resolveLocale((await params).lang)
  const i18n = createLocaleI18n(locale)
  return Response.json(
    {
      ...manifest,
      lang: locale,
      id: "/",
      name: i18n._(uiMessages.appName),
      description: i18n._(uiMessages.websiteDescription),
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  )
}
