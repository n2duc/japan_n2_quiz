"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ChapterClientPage } from "../../chapter/[id]/chapter-client"
import { getCustomExam } from "@/lib/custom-exams/store"
import { pdfMessages } from "@/lib/i18n/pdf-messages"
import { useLingui } from "@lingui/react"
import type { Chapter } from "@/lib/types"

function ViewContent() {
  const id = useSearchParams().get("id") ?? ""
  const { _: t, i18n } = useLingui()
  const language = i18n.locale
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    let alive = true
    getCustomExam(id)
      .then((r) => {
        if (!alive) return
        if (!r) return setMissing(true)
        setChapter(r.chapter)
      })
      .catch(() => alive && setMissing(true))
    return () => {
      alive = false
    }
  }, [id])

  if (missing) {
    return (
      <main className="p-6 text-sm">
        {t(pdfMessages.notFound)}{" "}
        <Link className="underline" href={`/${language}/my-exams/`}>
          {t(pdfMessages.back)}
        </Link>
      </main>
    )
  }
  if (!chapter) return <main className="p-6 text-sm">{t(pdfMessages.loading)}</main>
  return <ChapterClientPage key={id} chapter={chapter} source="pdf" backHref={`/${language}/my-exams/`} />
}

export default function ViewPage() {
  return (
    <Suspense fallback={null}>
      <ViewContent />
    </Suspense>
  )
}
