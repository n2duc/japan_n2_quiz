import type { Metadata, Viewport } from "next"

import "@/app/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { createLocaleI18n } from "@/lib/i18n/catalogs"
import { uiMessages } from "@/lib/i18n/ui-messages"
import type { Locale } from "@/lib/i18n/locale"

export function getSiteMetadata(locale: Locale): Metadata {
  const i18n = createLocaleI18n(locale)
  return {
    title: i18n._(uiMessages.websiteTitle),
    description: i18n._(uiMessages.websiteDescription),
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: i18n._(uiMessages.appName),
    },
    manifest: `/${locale}/manifest.webmanifest`,
    icons: {
      icon: [
        { url: "/192.png", sizes: "192x192", type: "image/png" },
        { url: "/512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/192.png", sizes: "192x192", type: "image/png" }],
    },
  }
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f111a" },
  ],
}

/** Supplies theme and document metadata to each statically exported locale. */
export function SiteDocument({
  children,
  language,
}: Readonly<{
  children: React.ReactNode
  language: Locale
}>) {
  return (
    <html
      lang={language}
      suppressHydrationWarning
      className="font-sans antialiased"
    >
      <body className="min-h-dvh bg-[#f6f8fc] text-slate-800 transition-colors duration-150 selection:bg-[#5368a4] selection:text-white dark:bg-[#0f111a] dark:text-slate-100">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
