import type { QuizQuestionItem } from "./types.ts"

/** Summarizes the answers in a session and the fully answered sections it represents. */
export function summarizeQuiz(
  questions: readonly QuizQuestionItem[],
  answers: Readonly<Record<number, number>>,
  trackSections: boolean
) {
  let correct = 0
  let answered = 0
  const sections = new Map<
    string,
    {
      chapterId: number | string
      sectionIndex: number
      answered: number
      score: number
      total: number
    }
  >()
  questions.forEach((question, index) => {
    const hasAnswer = Object.hasOwn(answers, index)
    const isCorrect = hasAnswer && answers[index] === question.answer
    answered += Number(hasAnswer)
    correct += Number(isCorrect)
    if (!trackSections) return
    const key = `ch${question.chapterId}-s${question.sectionIndex}`
    const section = sections.get(key) ?? {
      chapterId: question.chapterId,
      sectionIndex: question.sectionIndex,
      answered: 0,
      score: 0,
      total: 0,
    }
    section.total++
    section.answered += Number(hasAnswer)
    section.score += Number(isCorrect)
    sections.set(key, section)
  })
  return {
    correct,
    answered,
    wrong: answered - correct,
    skipped: questions.length - answered,
    completedSections: [...sections.values()].filter(
      (section) => section.answered === section.total
    ),
  }
}

/** Samples without replacement using a partial Fisher–Yates shuffle. */
export function sampleQuestions<T>(
  questions: readonly T[],
  count: number
): T[] {
  const pool = [...questions]
  const size = Math.min(count, pool.length)
  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}
