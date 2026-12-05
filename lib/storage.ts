export interface SectionProgress {
  completed: boolean
  score: number
  total: number
  lastPlayed: number
}

export interface ProgressState {
  answeredCount: number
  correctCount: number
  totalScore: number
  streak: number
  bestStreak: number
  answeredQuestionIds: string[]
  wrongQuestionIds: string[]
  bookmarkedQuestionIds: string[]
  sectionProgress: Record<string, SectionProgress>
}

export interface ChapterProgress {
  answeredQuestionIds: string[]
  wrongQuestionIds: string[]
  bookmarkedQuestionIds: string[]
  sectionProgress: Record<string, SectionProgress>
}

const STORAGE_KEY = "n2_quiz_progress_v1"
const LEGACY_DUPLICATE = "ch26-s2-q1"
const CORRECTED_DUPLICATE = "ch26-s2-q4"
const UPDATE_EVENT = "n2-progress-updated"
export const PROGRESS_ERROR_EVENT = "n2-progress-error"

export const defaultProgress: ProgressState = {
  answeredCount: 0,
  correctCount: 0,
  totalScore: 0,
  streak: 0,
  bestStreak: 0,
  answeredQuestionIds: [],
  wrongQuestionIds: [],
  bookmarkedQuestionIds: [],
  sectionProgress: {},
}

let lastRaw: string | null | undefined
let snapshot = defaultProgress
let pendingWrite = false

function count(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : 0
}

function identifiers(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === "string"))]
    : []
}

/** Reads the portable portion of a progress snapshot, including older saves. */
export function parseChapterProgress(data: unknown): ChapterProgress {
  const value =
    data && typeof data === "object" ? (data as Partial<ChapterProgress>) : {}
  const sectionProgress: Record<string, SectionProgress> = {}
  if (value.sectionProgress && typeof value.sectionProgress === "object") {
    for (const [key, section] of Object.entries(value.sectionProgress)) {
      if (!/^ch.+-s\d+$/.test(key) || !section || typeof section !== "object")
        continue
      const total = count(section.total)
      if (!total || count(section.score) > total) continue
      sectionProgress[key] = {
        completed: section.completed === true,
        score: count(section.score),
        total,
        lastPlayed: count(section.lastPlayed),
      }
    }
  }

  const wrongQuestionIds = identifiers(value.wrongQuestionIds)
  return {
    answeredQuestionIds: [
      ...new Set([
        ...identifiers(value.answeredQuestionIds),
        ...wrongQuestionIds,
      ]),
    ],
    wrongQuestionIds,
    bookmarkedQuestionIds: identifiers(value.bookmarkedQuestionIds),
    sectionProgress,
  }
}

/** Returns a stable snapshot suitable for React's external store subscription. */
export function getStoredProgress(): ProgressState {
  if (typeof window === "undefined") return defaultProgress
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (pendingWrite || raw === lastRaw) return snapshot
    lastRaw = raw
    if (!raw) return (snapshot = defaultProgress)
    const data = JSON.parse(raw) as
      (Partial<ProgressState> & { schemaVersion?: number }) | null
    const progress = parseChapterProgress(data)
    if (
      !data?.schemaVersion &&
      progress.bookmarkedQuestionIds.includes(LEGACY_DUPLICATE)
    ) {
      // The old key could be saved from either question. Preserve access to both.
      progress.bookmarkedQuestionIds = [
        ...new Set([...progress.bookmarkedQuestionIds, CORRECTED_DUPLICATE]),
      ]
    }
    snapshot = {
      ...progress,
      answeredCount: count(data?.answeredCount),
      correctCount: count(data?.correctCount),
      totalScore: count(data?.totalScore),
      streak: count(data?.streak),
      bestStreak: count(data?.bestStreak),
    }
    return snapshot
  } catch {
    return snapshot
  }
}

/** Subscribes to progress changes in the current document and other tabs. */
export function subscribeProgress(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }
  window.addEventListener(UPDATE_EVENT, listener)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(UPDATE_EVENT, listener)
    window.removeEventListener("storage", onStorage)
  }
}

function saveProgress(progress: ProgressState): boolean {
  if (typeof window === "undefined") return false
  snapshot = progress
  try {
    const raw = JSON.stringify({ ...progress, schemaVersion: 2 })
    localStorage.setItem(STORAGE_KEY, raw)
    lastRaw = raw
    pendingWrite = false
  } catch {
    pendingWrite = true
    window.dispatchEvent(new Event(PROGRESS_ERROR_EVENT))
  }
  window.dispatchEvent(new Event(UPDATE_EVENT))
  return !pendingWrite
}

/** Adds a graded answer to the lifetime counters and the latest wrong-answer list. */
export function recordQuestionResult(
  questionId: string,
  isCorrect: boolean
): void {
  const current = getStoredProgress()
  const streak = isCorrect ? current.streak + 1 : 0
  saveProgress({
    ...current,
    answeredCount: current.answeredCount + 1,
    correctCount: current.correctCount + Number(isCorrect),
    totalScore: current.totalScore + (isCorrect ? 10 : 0),
    streak,
    bestStreak: Math.max(streak, current.bestStreak),
    answeredQuestionIds: current.answeredQuestionIds.includes(questionId)
      ? current.answeredQuestionIds
      : [...current.answeredQuestionIds, questionId],
    wrongQuestionIds: isCorrect
      ? current.wrongQuestionIds.filter((id) => id !== questionId)
      : current.wrongQuestionIds.includes(questionId)
        ? current.wrongQuestionIds
        : [...current.wrongQuestionIds, questionId],
  })
}

/** Saves section attempts together while keeping scores and totals from the same version. */
export function recordCompletedSections(
  results: ReadonlyArray<{
    chapterId: number | string
    sectionIndex: number
    score: number
    total: number
  }>
): void {
  if (!results.length) return
  const current = getStoredProgress()
  const sectionProgress = { ...current.sectionProgress }
  for (const result of results) {
    const key = `ch${result.chapterId}-s${result.sectionIndex}`
    const previous = sectionProgress[key]
    const score =
      previous?.total === result.total
        ? Math.max(previous.score, result.score)
        : result.score
    sectionProgress[key] = {
      completed: true,
      score,
      total: result.total,
      lastPlayed: Date.now(),
    }
  }
  saveProgress({ ...current, sectionProgress })
}

/** Toggles a question bookmark in the current progress snapshot. */
export function toggleBookmarkQuestion(questionId: string): boolean {
  const current = getStoredProgress()
  const exists = current.bookmarkedQuestionIds.includes(questionId)
  saveProgress({
    ...current,
    bookmarkedQuestionIds: exists
      ? current.bookmarkedQuestionIds.filter((id) => id !== questionId)
      : [...current.bookmarkedQuestionIds, questionId],
  })
  return !exists
}

/** Clears bookmarks for the supplied question IDs, or for all questions. */
export function clearAllBookmarks(ids?: ReadonlySet<string>): void {
  const current = getStoredProgress()
  saveProgress({
    ...current,
    bookmarkedQuestionIds: ids
      ? current.bookmarkedQuestionIds.filter((id) => !ids.has(id))
      : [],
  })
}

/** Resets persistent and in-memory progress together. */
export function resetAllProgress(): void {
  saveProgress(defaultProgress)
}

/** Selects progress owned by a single chapter for export. */
export function selectChapterProgress(
  progress: ChapterProgress,
  chapterId: number | string
): ChapterProgress {
  const prefix = `ch${chapterId}-s`
  return {
    answeredQuestionIds: progress.answeredQuestionIds.filter((id) =>
      id.startsWith(prefix)
    ),
    wrongQuestionIds: progress.wrongQuestionIds.filter((id) =>
      id.startsWith(prefix)
    ),
    bookmarkedQuestionIds: progress.bookmarkedQuestionIds.filter((id) =>
      id.startsWith(prefix)
    ),
    sectionProgress: Object.fromEntries(
      Object.entries(progress.sectionProgress).filter(([id]) =>
        id.startsWith(prefix)
      )
    ),
  }
}

/** Rewrites progress keys when a restored exam receives a different ID. */
export function remapChapterProgress(
  progress: ChapterProgress,
  from: string,
  to: string
): ChapterProgress {
  const source = selectChapterProgress(progress, from)
  const rename = (key: string) => `ch${to}${key.slice(from.length + 2)}`
  return {
    answeredQuestionIds: source.answeredQuestionIds.map(rename),
    wrongQuestionIds: source.wrongQuestionIds.map(rename),
    bookmarkedQuestionIds: source.bookmarkedQuestionIds.map(rename),
    sectionProgress: Object.fromEntries(
      Object.entries(source.sectionProgress).map(([key, value]) => [
        rename(key),
        value,
      ])
    ),
  }
}

/** Merges imported per-exam progress and reports whether it could be persisted. */
export function mergeRestoredProgress(
  imports: readonly ChapterProgress[]
): boolean {
  if (!imports.length) return true
  const current = getStoredProgress()
  return saveProgress({
    ...current,
    answeredQuestionIds: [
      ...new Set([
        ...current.answeredQuestionIds,
        ...imports.flatMap((p) => p.answeredQuestionIds),
      ]),
    ],
    wrongQuestionIds: [
      ...new Set([
        ...current.wrongQuestionIds,
        ...imports.flatMap((p) => p.wrongQuestionIds),
      ]),
    ],
    bookmarkedQuestionIds: [
      ...new Set([
        ...current.bookmarkedQuestionIds,
        ...imports.flatMap((p) => p.bookmarkedQuestionIds),
      ]),
    ],
    sectionProgress: Object.assign(
      {},
      current.sectionProgress,
      ...imports.map((p) => p.sectionProgress)
    ),
  })
}

/** Invalidates exam progress after a grading change, or removes it after deletion. */
export function removeChapterProgress(
  chapterId: number | string,
  keepBookmarks: ReadonlySet<string> = new Set()
): void {
  const current = getStoredProgress()
  const prefix = `ch${chapterId}-s`
  const excludesChapter = (id: string) => !id.startsWith(prefix)
  saveProgress({
    ...current,
    answeredQuestionIds: current.answeredQuestionIds.filter(excludesChapter),
    wrongQuestionIds: current.wrongQuestionIds.filter(excludesChapter),
    bookmarkedQuestionIds: current.bookmarkedQuestionIds.filter(
      (id) => excludesChapter(id) || keepBookmarks.has(id)
    ),
    sectionProgress: Object.fromEntries(
      Object.entries(current.sectionProgress).filter(([id]) =>
        excludesChapter(id)
      )
    ),
  })
}

/** Ignores legacy records written for a subset of a section. */
export function getFullSectionProgress(
  progress: ChapterProgress,
  chapterId: string | number,
  index: number,
  total: number
): SectionProgress | undefined {
  const value = progress.sectionProgress[`ch${chapterId}-s${index}`]
  return value?.total === total ? value : undefined
}
