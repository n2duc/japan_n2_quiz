import type { Chapter, QuizQuestionItem } from "./types"
import { chapterLoaders, chapterSummaries } from "./chapters-registry"
import { normalizeSearch } from "./question-format.mjs"

export const grammarChapters = chapterSummaries.filter(
  (item) => item.category === "grammar"
)
export const examChapters = chapterSummaries.filter(
  (item) => item.category === "exam"
)

const pending = new Map<string, Promise<Chapter>>()

/** Loads a chapter once and allows a failed fetch to be retried. */
export function getChapterById(
  id: number | string
): Promise<Chapter | undefined> {
  const key =
    String(id).toLowerCase() === "31"
      ? "jlpt-2010-07"
      : String(id).toLowerCase()
  const loader = chapterLoaders[key]
  if (!Object.hasOwn(chapterLoaders, key) || !loader)
    return Promise.resolve(undefined)
  const existing = pending.get(key)
  if (existing) return existing
  const request = loader().catch((error: unknown) => {
    pending.delete(key)
    throw error
  })
  pending.set(key, request)
  return request
}

/** Builds stable IDs and supplies the shared prompt for passage questions. */
export function getSectionQuestions(
  chapter: Chapter,
  sectionIndex: number
): QuizQuestionItem[] {
  const sec = chapter.sections[sectionIndex]
  if (!sec) return []
  const isCustom = String(chapter.chapter_id).startsWith("custom-")
  return sec.questions.map((question) => ({
    id: `ch${chapter.chapter_id}-s${sectionIndex}-q${question.question_number}`,
    chapterId: chapter.chapter_id,
    chapterName: chapter.chapter_name,
    category: isCustom
      ? "custom"
      : (chapter.category ??
        (typeof chapter.chapter_id === "number" ? "grammar" : "exam")),
    sectionIndex,
    sectionName: sec.section_name,
    sectionInstruction: sec.instruction,
    context: sec.context,
    questionNumber: question.question_number,
    questionText:
      question.question_text ||
      question.word ||
      (sec.context
        ? `（ ${question.question_number} ）に入る最もよいものを選びなさい。`
        : `第${question.question_number}問`),
    word: question.word,
    options: question.options,
    optionsVi: question.options_vi,
    answer: question.answer,
    orderedSequence: question.ordered_sequence,
    fullSentence: question.full_sentence,
  }))
}

/** Returns all questions in the chapter's display order. */
export function getChapterAllQuestions(chapter: Chapter): QuizQuestionItem[] {
  return chapter.sections.flatMap((_, index) =>
    getSectionQuestions(chapter, index)
  )
}

/** Reads the chapter identifier without conflating built-in and imported IDs. */
export function questionChapterId(questionId: string): string | undefined {
  return /^ch(.+)-s\d+-q\d+$/.exec(questionId)?.[1]
}

/** Loads only the chapters referenced by the supplied question IDs. */
export async function getQuestionsByIds(
  ids: readonly string[]
): Promise<QuizQuestionItem[]> {
  const chapterIds = [
    ...new Set(ids.map(questionChapterId).filter((id) => id !== undefined)),
  ]
  const chapters = await Promise.all(
    chapterIds.map(async (id) => {
      if (id.startsWith("custom-")) {
        const { getCustomExam } = await import("./custom-exams/store")
        return (await getCustomExam(id))?.chapter
      }
      return getChapterById(id)
    })
  )
  const questions = new Map(
    chapters
      .flatMap((chapter) => (chapter ? getChapterAllQuestions(chapter) : []))
      .map((q) => [q.id, q])
  )
  return ids.flatMap((id) => {
    const result = questions.get(id)
    return result ? [result] : []
  })
}

/** Searches the separate, normalized index without loading question modules. */
export async function searchChapterIds(query: string): Promise<Set<string>> {
  const normalized = normalizeSearch(query)
  const { chapterSearchIndex } = await import("./chapter-search-index")
  return new Set(
    Object.entries(chapterSearchIndex)
      .filter(([, text]) => text.includes(normalized))
      .map(([id]) => id)
  )
}
