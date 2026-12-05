import { notFound } from "next/navigation"
import { getChapterById } from "@/lib/chapters-data"
import { chapterSummaries } from "@/lib/chapters-registry"
import { locales } from "@/lib/i18n/locale"
import { ChapterClientPage } from "./chapter-client"

export function generateStaticParams() {
  const chapters = chapterSummaries
  const list: { lang: string; id: string }[] = []
  for (const lang of locales) {
    for (const ch of chapters) {
      list.push({
        lang,
        id: String(ch.chapter_id),
      })
    }
  }
  return list
}

interface ChapterPageProps {
  params: Promise<{ lang: string; id: string }>
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { lang, id } = await params
  if (lang !== "vi" && lang !== "ja") {
    notFound()
  }

  const chapter = await getChapterById(id)

  if (!chapter) {
    notFound()
  }

  return <ChapterClientPage chapter={chapter} source={chapter.category === "exam" ? "jlpt" : "grammar"} />
}
