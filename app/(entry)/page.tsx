"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { readPreferredLocale } from "@/lib/i18n/locale"

export default function RootRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace(`/${readPreferredLocale()}/`)
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc] dark:bg-[#0f111a]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5368a4] border-t-transparent" />
    </div>
  )
}
