"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import {
  getSectionQuestions,
  getChapterAllQuestions,
} from "@/lib/chapters-data"
import type { Chapter, ChapterSource } from "@/lib/types"
import { ChapterSectionsView } from "@/components/chapter-sections-view"
import { useLingui } from "@lingui/react"
import { uiMessages } from "@/lib/i18n/ui-messages"
import { useProgress } from "@/hooks/use-progress"

const QuizPlayer = dynamic(() =>
  import("@/components/quiz-player").then((m) => m.QuizPlayer)
)

interface ChapterClientPageProps {
  chapter: Chapter
  source: ChapterSource
  backHref?: string
}

/** Lets learners launch a complete chapter or an individual section. */
export function ChapterClientPage({
  chapter,
  source,
  backHref,
}: ChapterClientPageProps) {
  const router = useRouter()
  const { _: t, i18n } = useLingui()
  const language = i18n.locale
  const progress = useProgress()
  const [active, setActive] = useState<number | "all" | null>(null)

  if (active !== null) {
    const section =
      typeof active === "number" ? chapter.sections[active] : undefined
    const questions =
      typeof active === "number"
        ? getSectionQuestions(chapter, active)
        : getChapterAllQuestions(chapter)
    const nextIndex =
      typeof active === "number" ? active + 1 : chapter.sections.length
    const next = chapter.sections[nextIndex]
    return (
      <main className="flex h-dvh max-h-dvh w-full flex-col items-center justify-between overflow-y-auto bg-[#f6f8fc] p-2.5 text-slate-800 sm:p-4 lg:p-8 dark:bg-[#0f111a] dark:text-slate-100">
        <QuizPlayer
          key={active}
          questions={questions}
          title={
            section
              ? `${chapter.chapter_name} • ${section.section_name}`
              : chapter.chapter_name
          }
          subtitle={t(uiMessages.allQuestionsSubtitle.id, {
            count: questions.length,
          })}
          trackSections
          exitTo="sections"
          onExit={() => setActive(null)}
          nextSection={
            next
              ? { name: next.section_name, start: () => setActive(nextIndex) }
              : undefined
          }
        />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f6f8fc] pb-12 text-slate-800 dark:bg-[#0f111a] dark:text-slate-100">
      <ChapterSectionsView
        key={chapter.chapter_id}
        chapter={chapter}
        source={source}
        progress={progress}
        onBack={() => router.push(backHref ?? `/${language}/`)}
        onSelectSection={(_, index) => setActive(index)}
        onSelectChapterAll={() => setActive("all")}
      />
    </main>
  )
}
