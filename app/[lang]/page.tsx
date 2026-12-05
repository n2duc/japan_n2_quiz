"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BookOpen01Icon,
  PlayIcon,
  SparklesIcon,
  RotateRight01Icon,
  Search01Icon,
  CheckmarkBadge01Icon,
  VolumeHighIcon,
  VolumeMute01Icon,
  StarIcon,
} from "@hugeicons/core-free-icons"
import {
  examChapters,
  getChapterAllQuestions,
  getChapterById,
  getQuestionsByIds,
  grammarChapters,
  questionChapterId,
  searchChapterIds,
} from "@/lib/chapters-data"
import type { ChapterSummary, QuizQuestionItem } from "@/lib/types"
import { getFullSectionProgress, resetAllProgress, toggleBookmarkQuestion, clearAllBookmarks } from "@/lib/storage"
import { sampleQuestions } from "@/lib/quiz-session"
import { useProgress } from "@/hooks/use-progress"
import { sounds } from "@/lib/sound"
import { useSoundEnabled } from "@/hooks/use-sound"
import { useLingui } from "@lingui/react"
import { uiMessages } from "@/lib/i18n/ui-messages"
import { pdfMessages } from "@/lib/i18n/pdf-messages"
import { LanguageToggle } from "@/components/language-toggle"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type HomeTab = "grammar" | "jlpt" | "favorites"

const QuizPlayer = dynamic(() => import("@/components/quiz-player").then((m) => m.QuizPlayer))
const FavoritesView = dynamic(() => import("@/components/favorites-view").then((m) => m.FavoritesView))

const grammarCount = grammarChapters.reduce((total, chapter) => total + chapter.questionCount, 0)
const examCount = examChapters.reduce((total, chapter) => total + chapter.questionCount, 0)

async function loadBank(chapters: readonly ChapterSummary[], limit?: number) {
  if (limit === undefined) {
    const data = await Promise.all(chapters.map((chapter) => getChapterById(chapter.chapter_id)))
    return data.flatMap((chapter) => (chapter ? getChapterAllQuestions(chapter) : []))
  }
  const samples = sampleQuestions(
    chapters.flatMap((chapter) => Array.from({ length: chapter.questionCount }, (_, index) => ({
      chapterId: chapter.chapter_id,
      index,
    }))),
    limit
  )
  const chaptersNeeded = [...new Set(samples.map((sample) => sample.chapterId))]
  const loaded = await Promise.all(chaptersNeeded.map(async (id) => {
    const chapter = await getChapterById(id)
    return [id, chapter ? getChapterAllQuestions(chapter) : []] as const
  }))
  const questions = new Map(loaded)
  return samples.flatMap(({ chapterId, index }) => {
    const question = questions.get(chapterId)?.[index]
    return question ? [question] : []
  })
}

export default function HomePage() {
  const { _: t, i18n } = useLingui()
  const language = i18n.locale
  const router = useRouter()
  const progress = useProgress()
  const soundEnabled = useSoundEnabled()
  const [mainTab, setMainTab] = useState<HomeTab>("grammar")
  const [quiz, setQuiz] = useState<{
    questions: QuizQuestionItem[]
    title: string
    subtitle?: string
    trackSections?: boolean
  } | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<{ query: string; ids: Set<string> } | null>(null)
  const [searchError, setSearchError] = useState(false)
  const [grammarFilter, setGrammarFilter] = useState<"all" | "1-10" | "11-20" | "21-30" | "incomplete">("all")
  const [favorites, setFavorites] = useState<{ ids: string[]; questions: QuizQuestionItem[] } | null>(null)
  const [favoritesError, setFavoritesError] = useState(false)
  const [launching, setLaunching] = useState(false)
  const launchingRef = useRef(false)
  const [launchError, setLaunchError] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)

  const bookmarkIds = progress.bookmarkedQuestionIds
  const bookmarkSet = useMemo(() => new Set(bookmarkIds), [bookmarkIds])
  const query = searchQuery.trim()
  useEffect(() => {
    if (mainTab === "favorites" || !query) return
    let active = true
    searchChapterIds(query).then(
      (ids) => { if (active) setSearchResults({ query, ids }) },
      () => { if (active) setSearchError(true) }
    )
    return () => { active = false }
  }, [mainTab, query])

  useEffect(() => {
    if (mainTab !== "favorites" || !bookmarkIds.length) return
    let active = true
    getQuestionsByIds(bookmarkIds).then(
      (questions) => { if (active) setFavorites({ ids: bookmarkIds, questions }) },
      () => { if (active) setFavoritesError(true) }
    )
    return () => { active = false }
  }, [mainTab, bookmarkIds])

  const bookmarkedQuestions = bookmarkIds.length > 0 ? favorites?.questions.filter((q) => bookmarkSet.has(q.id)) ?? [] : []
  const favoritesLoading = bookmarkIds.length > 0 && favorites?.ids !== bookmarkIds && !favoritesError
  const isSearchPending = Boolean(query && searchResults?.query !== query && !searchError)
  const matchesQuery = (chapter: ChapterSummary) => !query || isSearchPending || searchResults?.ids.has(String(chapter.chapter_id))
  const filteredGrammarChapters = grammarChapters.filter((chapter) => {
    const id = Number(chapter.chapter_id)
    if (grammarFilter === "1-10" && (id < 1 || id > 10)) return false
    if (grammarFilter === "11-20" && (id < 11 || id > 20)) return false
    if (grammarFilter === "21-30" && (id < 21 || id > 30)) return false
    if (grammarFilter === "incomplete" && chapter.sectionQuestionCounts.every((count, index) =>
      getFullSectionProgress(progress, id, index, count)?.completed)) return false
    return matchesQuery(chapter)
  })
  const filteredExamChapters = examChapters.filter(matchesQuery)

  const currentTabChapters = mainTab === "grammar" ? grammarChapters : examChapters
  const currentTabQuestionCount = mainTab === "grammar" ? grammarCount : examCount
  const currentChapterIds = useMemo(() => new Set(currentTabChapters.map((chapter) => String(chapter.chapter_id))), [currentTabChapters])
  const currentTabPracticedCount = progress.answeredQuestionIds.filter((id) => currentChapterIds.has(questionChapterId(id) ?? "")).length
  const mistakeIds = progress.wrongQuestionIds.filter((id) => currentChapterIds.has(questionChapterId(id) ?? ""))
  const customMistakeIds = progress.wrongQuestionIds.filter((id) => questionChapterId(id)?.startsWith("custom-"))
  const grammarBookmarkCount = bookmarkIds.filter((id) => /^ch\d+-s/.test(id)).length
  const examBookmarkCount = bookmarkIds.filter((id) => id.startsWith("chjlpt-")).length

  const handleTabChange = (tab: HomeTab) => {
    setMainTab(tab)
    setSearchQuery("")
    setSearchError(false)
    setLaunchError(false)
    setFavoritesError(false)
  }

  const handleSearchChange = (value: string) => {
    setSearchError(false)
    setSearchQuery(value)
  }

  const handleSelectChapter = (chapter: ChapterSummary) => {
    router.push(`/${language}/chapter/${chapter.chapter_id}/`)
  }

  const startQuiz = async (
    load: () => Promise<QuizQuestionItem[]>,
    title: string,
    subtitle: (count: number) => string,
    trackSections = false
  ) => {
    if (launchingRef.current) return
    launchingRef.current = true
    setLaunching(true)
    setLaunchError(false)
    try {
      const questions = await load()
      if (questions.length) setQuiz({ questions, title, subtitle: subtitle(questions.length), trackSections })
      else setLaunchError(true)
    } catch {
      setLaunchError(true)
    } finally {
      launchingRef.current = false
      setLaunching(false)
    }
  }

  const handlePlayAll = () => startQuiz(
    () => loadBank(currentTabChapters),
    mainTab === "grammar" ? t(uiMessages.grammarSectionTitle) : t(uiMessages.examSectionSubtitle),
    (count) => t(uiMessages.allQuestionsSubtitle.id, { count }),
    true
  )

  const handlePlayRandom = () => startQuiz(
    () => loadBank(currentTabChapters, 20),
    t(uiMessages.quickQuizTitle),
    (count) => t(uiMessages.randomQuestionCount.id, { count })
  )

  const handlePlayMistakes = (ids = mistakeIds) => startQuiz(
    () => getQuestionsByIds(ids),
    t(uiMessages.mistakesReviewTitle),
    (count) => t(uiMessages.mistakesReviewSubtitle.id, { count })
  )

  const handlePlayAllFavorites = (questionsList = bookmarkedQuestions) => {
    if (!questionsList.length) return
    setQuiz({ questions: questionsList, title: t(uiMessages.favoriteReviewTitle), subtitle: t(uiMessages.favoriteReviewSubtitle.id, { count: questionsList.length }) })
  }

  const handlePlayRandomFavorites = () => handlePlayAllFavorites(sampleQuestions(bookmarkedQuestions, 20))

  const handlePlaySingleQuestion = (question: QuizQuestionItem) => {
    setQuiz({
      questions: [question],
      title: question.chapterName,
      subtitle: question.sectionName,
    })
  }

  if (quiz) {
    return (
      <main className="flex h-dvh max-h-dvh w-full flex-col items-center justify-between overflow-y-auto bg-[#f6f8fc] p-2.5 text-slate-800 sm:p-4 dark:bg-[#0d0e14] dark:text-slate-100">
        <QuizPlayer {...quiz} exitTo="home" onExit={() => setQuiz(null)} />
      </main>
    )
  }

  const mistakesCount = mistakeIds.length

  return (
    <main className="min-h-screen bg-[#f6f8fc] pb-16 text-slate-800 transition-colors duration-150 dark:bg-[#0f111a] dark:text-slate-100">
      <div className="mx-auto w-full max-w-2xl px-4 py-6 lg:max-w-6xl xl:max-w-7xl lg:px-8 lg:py-10">
        {/* Top Header Bar */}
        <div className="mb-6 lg:mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 lg:h-14 lg:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#5368a4] text-white shadow-sm">
              <HugeiconsIcon icon={BookOpen01Icon} size={24} />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-base lg:text-lg font-bold tracking-tight text-slate-800 dark:text-white">
                {t(uiMessages.appName)}
              </h1>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {t(uiMessages.appTagline)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />

            <button
              onClick={() => sounds.toggle()}
              title={soundEnabled ? t(uiMessages.soundTooltipOn) : t(uiMessages.soundTooltipOff)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:text-slate-800 active:scale-95 dark:border-white/10 dark:bg-[#1a1c26] dark:text-slate-300 dark:hover:text-white"
            >
              <HugeiconsIcon
                icon={soundEnabled ? VolumeHighIcon : VolumeMute01Icon}
                size={18}
              />
            </button>

            <AlertDialog
              open={resetDialogOpen}
              onOpenChange={setResetDialogOpen}
            >
              <AlertDialogTrigger
                render={
                  <button
                    type="button"
                    title={t(uiMessages.resetTooltip)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition hover:text-rose-500 active:scale-95 dark:border-white/10 dark:bg-[#1a1c26] dark:text-slate-400 dark:hover:text-rose-400"
                  >
                    <HugeiconsIcon icon={RotateRight01Icon} size={16} />
                  </button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t(uiMessages.resetTitle)}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t(uiMessages.resetConfirm)}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel size="lg">{t(uiMessages.cancel)}</AlertDialogCancel>
                  <AlertDialogAction size="lg" onClick={() => { resetAllProgress(); setResetDialogOpen(false) }}>
                    {t(uiMessages.resetConfirmAction)}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Subtitle & Main Headline */}
        <div className="mb-5 lg:mb-6">
          <h2 className="mt-0.5 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t(uiMessages.heroHeading)}
          </h2>
        </div>

        <Link
          href={`/${language}/my-exams/`}
          className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#5368a4]/50 px-3 py-2 text-xs font-bold text-[#5368a4] transition hover:bg-[#5368a4]/10 dark:text-[#8ea2db]"
        >
          + {t(pdfMessages.homeLink)}
        </Link>

        {/* Main 3 Tabs Switcher: Grammar vs JLPT vs Favorites */}
        <div className="mb-4 lg:mb-5 grid grid-cols-3 rounded-2xl bg-slate-200/60 p-1 lg:max-w-xl dark:bg-[#181926]">
          <button
            aria-pressed={mainTab === "grammar"}
            onClick={() => handleTabChange("grammar")}
            className={`flex flex-col sm:flex-row cursor-pointer items-center justify-center gap-1 sm:gap-2 rounded-xl px-1 sm:px-3 py-2 sm:py-2.5 font-bold transition-all duration-200 ${
              mainTab === "grammar"
                ? "bg-white text-slate-900 shadow-xs dark:bg-[#5368a4] dark:text-white"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <HugeiconsIcon
              icon={BookOpen01Icon}
              size={18}
              className="shrink-0 sm:w-4 sm:h-4"
            />
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <span className="text-[11px] sm:text-sm font-bold whitespace-nowrap">
                {t(uiMessages.tabGrammar)}
              </span>
              <span
                className={`rounded-full px-1.5 sm:px-2 py-0.2 sm:py-0.5 text-[10px] sm:text-[11px] font-semibold transition shrink-0 ${
                  mainTab === "grammar"
                    ? "bg-slate-100 text-[#5368a4] dark:bg-white/20 dark:text-white"
                    : "bg-slate-300/60 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                }`}
              >
                {grammarChapters.length}
              </span>
            </div>
          </button>

          <button
            aria-pressed={mainTab === "jlpt"}
            onClick={() => handleTabChange("jlpt")}
            className={`flex flex-col sm:flex-row cursor-pointer items-center justify-center gap-1 sm:gap-2 rounded-xl px-1 sm:px-3 py-2 sm:py-2.5 font-bold transition-all duration-200 ${
              mainTab === "jlpt"
                ? "bg-white text-slate-900 shadow-xs dark:bg-[#5368a4] dark:text-white"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <HugeiconsIcon
              icon={CheckmarkBadge01Icon}
              size={18}
              className="shrink-0 sm:w-4 sm:h-4"
            />
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <span className="text-[11px] sm:text-sm font-bold whitespace-nowrap">
                {t(uiMessages.tabJlpt)}
              </span>
              <span
                className={`rounded-full px-1.5 sm:px-2 py-0.2 sm:py-0.5 text-[10px] sm:text-[11px] font-semibold transition shrink-0 ${
                  mainTab === "jlpt"
                    ? "bg-indigo-100 text-indigo-600 dark:bg-white/20 dark:text-white"
                    : "bg-slate-300/60 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                }`}
              >
                {examChapters.length}
              </span>
            </div>
          </button>

          <button
            aria-pressed={mainTab === "favorites"}
            onClick={() => handleTabChange("favorites")}
            className={`flex flex-col sm:flex-row cursor-pointer items-center justify-center gap-1 sm:gap-2 rounded-xl px-1 sm:px-3 py-2 sm:py-2.5 font-bold transition-all duration-200 ${
              mainTab === "favorites"
                ? "bg-white text-slate-900 shadow-xs dark:bg-amber-500 dark:text-white"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <HugeiconsIcon
              icon={StarIcon}
              size={18}
              className={`shrink-0 sm:w-4 sm:h-4 ${
                mainTab === "favorites"
                  ? "text-amber-500 fill-amber-500 dark:text-white dark:fill-white"
                  : bookmarkIds.length > 0
                    ? "text-amber-500 fill-amber-500"
                    : "text-slate-400"
              }`}
            />
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <span className="text-[11px] sm:text-sm font-bold whitespace-nowrap">
                {t(uiMessages.tabFavorites)}
              </span>
              <span
                className={`rounded-full px-1.5 sm:px-2 py-0.2 sm:py-0.5 text-[10px] sm:text-[11px] font-semibold transition shrink-0 ${
                  mainTab === "favorites"
                    ? "bg-amber-100 text-amber-700 dark:bg-white/20 dark:text-white"
                    : bookmarkIds.length > 0
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-bold"
                      : "bg-slate-300/60 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                }`}
              >
                {bookmarkIds.length}
              </span>
            </div>
          </button>
        </div>

        {/* 3 Stats Cards in a Row reflecting current tab */}
        <div className="mb-4 lg:mb-5 grid grid-cols-3 gap-2 sm:gap-3 lg:gap-3.5">
          <div className="rounded-2xl bg-white p-3.5 sm:p-4 text-center transition dark:bg-[#181926]">
            <span className="block text-xl leading-none font-bold text-[#38529a] sm:text-2xl dark:text-[#8ea2db]">
              {mainTab === "favorites"
                ? bookmarkIds.length
                : currentTabQuestionCount}
            </span>
            <span className="mt-1 block text-xs font-medium text-slate-400 dark:text-slate-400">
              {mainTab === "favorites"
                ? t(uiMessages.totalFavorites)
                : t(uiMessages.totalQuestions)}
            </span>
          </div>

          <div className="rounded-2xl bg-white p-3.5 sm:p-4 text-center transition dark:bg-[#181926]">
            <span className="block text-xl leading-none font-bold text-[#38529a] sm:text-2xl dark:text-[#8ea2db]">
              {mainTab === "favorites"
                ? grammarBookmarkCount
                : currentTabChapters.length}
            </span>
            <span className="mt-1 block text-xs font-medium text-slate-400 dark:text-slate-400">
              {mainTab === "favorites"
                ? t(uiMessages.grammarFavorites)
                : mainTab === "grammar"
                  ? t(uiMessages.totalChapters)
                  : t(uiMessages.examSetsUnit)}
            </span>
          </div>

          <div className="rounded-2xl bg-white p-3.5 sm:p-4 text-center transition dark:bg-[#181926]">
            <span className="block text-xl leading-none font-bold text-[#38529a] sm:text-2xl dark:text-[#8ea2db]">
              {mainTab === "favorites"
                ? examBookmarkCount
                : currentTabPracticedCount}
            </span>
            <span className="mt-1 block text-xs font-medium text-slate-400 dark:text-slate-400">
              {mainTab === "favorites"
                ? t(uiMessages.examFavorites)
                : t(uiMessages.questionsPracticed)}
            </span>
          </div>
        </div>

        {mainTab === "jlpt" && <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">{t(uiMessages.examSectionSubtitle)}</p>}
        {launching && <p role="status" className="mb-2 text-sm">{t(uiMessages.loadingQuestions)}</p>}
        {launchError && <p role="alert" className="mb-2 text-sm text-rose-700 dark:text-rose-300">{t(uiMessages.questionsLoadError)}</p>}
        {(isSearchPending || searchError) && (
          <p role={searchError ? "alert" : "status"} className="mb-2 text-sm">
            {searchError ? t(uiMessages.questionsLoadError) : t(uiMessages.loadingQuestions)}
          </p>
        )}
        {/* Quick Launch Action reflecting current tab */}
        <div className="mb-5 lg:mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          {mainTab === "favorites" ? (
            <>
              {bookmarkedQuestions.length > 0 && (
                <>
                  <button
                    onClick={() => handlePlayAllFavorites()}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#5368a4] px-5 py-3 text-xs sm:text-sm font-bold text-white transition hover:bg-[#475b94] hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
                  >
                    <HugeiconsIcon icon={PlayIcon} size={17} />
                    <span>
                      {t(uiMessages.practiceAllFavorites.id, {
                        count: bookmarkIds.length,
                      })}
                    </span>
                  </button>

                  {bookmarkIds.length >= 10 && (
                    <button
                      onClick={() => handlePlayRandomFavorites()}
                      className="flex sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-xs active:scale-[0.99] dark:border-white/10 dark:bg-[#181926] dark:text-slate-200 dark:hover:bg-[#202234]"
                    >
                      <HugeiconsIcon
                        icon={SparklesIcon}
                        size={15}
                        className="text-[#5368a4]"
                      />
                      <span>{t(uiMessages.practiceRandomFavorites)}</span>
                    </button>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <button
                disabled={launching}
                onClick={handlePlayAll}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#5368a4] px-5 py-3 text-xs sm:text-sm font-bold text-white transition hover:bg-[#475b94] hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
              >
                <HugeiconsIcon icon={PlayIcon} size={17} />
                {mainTab === "grammar"
                  ? `${t(uiMessages.practiceAll)} (${currentTabQuestionCount} ${t(uiMessages.questionsUnit)})`
                  : t(uiMessages.practiceEntireExam.id, {
                    count: currentTabQuestionCount,
                  })}
              </button>

              <button
                disabled={launching}
                onClick={handlePlayRandom}
                className="flex sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-xs active:scale-[0.99] dark:border-white/10 dark:bg-[#181926] dark:text-slate-200 dark:hover:bg-[#202234]"
              >
                <HugeiconsIcon
                  icon={SparklesIcon}
                  size={15}
                  className="text-[#5368a4]"
                />
                {t(uiMessages.practiceRandom)}
              </button>

              {mistakesCount > 0 && (
                <button
                  disabled={launching}
                  onClick={() => handlePlayMistakes()}
                  className="flex sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 hover:-translate-y-0.5 hover:shadow-xs active:scale-[0.99] dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/40"
                >
                  <HugeiconsIcon icon={RotateRight01Icon} size={15} />
                  {t(uiMessages.reviewMistakes.id, { count: mistakesCount })}
                </button>
              )}
            </>
          )}
        </div>

        {/* Tab 1 Content: GRAMMAR */}
        {mainTab === "grammar" && (
          <div className="animate-in duration-200 fade-in">
            {/* Search & Range Filters */}
            <div className="mb-5 lg:mb-6 space-y-3">
              <div className="relative">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={18}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
                <input
                  type="text"
                  placeholder={t(uiMessages.searchPlaceholder)}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full rounded-2xl bg-white py-2.5 lg:py-3 pr-4 pl-10 text-sm lg:text-base text-slate-800 placeholder-slate-400 transition focus:border-[#5368a4] focus:outline-none dark:bg-[#181926] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#7189d1]"
                />
                {searchQuery && (
                  <button
                    onClick={() => handleSearchChange("")}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {t(uiMessages.clear)}
                  </button>
                )}
              </div>

              <div className="flex scrollbar-none items-center gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    {
                      id: "all",
                      label: `${t(uiMessages.filterAll)} (${grammarChapters.length})`,
                    },
                    {
                      id: "1-10",
                      label: t(uiMessages.chapterRange1),
                    },
                    {
                      id: "11-20",
                      label: t(uiMessages.chapterRange2),
                    },
                    {
                      id: "21-30",
                      label: t(uiMessages.chapterRange3),
                    },
                    { id: "incomplete", label: t(uiMessages.filterIncomplete) },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    aria-pressed={grammarFilter === tab.id}
                    onClick={() => setGrammarFilter(tab.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 lg:px-4 lg:py-2 text-xs lg:text-sm font-semibold whitespace-nowrap transition ${grammarFilter === tab.id
                      ? "border-[#5368a4] bg-[#5368a4] text-white"
                      : "border-slate-200/80 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-[#181926] dark:text-slate-300 dark:hover:bg-[#202234]"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Section List / Chapter Grid: Responsive multi-column on laptop */}
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-sm lg:text-base font-bold tracking-tight text-slate-700 dark:text-slate-300">
                {`${t(uiMessages.chapterListTitle)} (${filteredGrammarChapters.length})`}
              </h3>
            </div>

            <div className="mb-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
              {filteredGrammarChapters.map((ch) => {
                const qCount = ch.questionCount
                const allSecCompleted = ch.sectionQuestionCounts.every((count, index) =>
                  getFullSectionProgress(progress, ch.chapter_id, index, count)?.completed)

                return (
                  <button
                    key={ch.chapter_id}
                    onClick={() => handleSelectChapter(ch)}
                    className="group flex min-h-23 lg:min-h-28 cursor-pointer flex-col justify-between rounded-xl lg:rounded-2xl bg-white p-4 lg:p-5 text-left transition-all duration-200 hover:bg-[#5368a4] hover:text-white hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] dark:border-white/5 dark:bg-[#181926] dark:hover:bg-[#5368a4]"
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <h4 className="line-clamp-1 text-base font-bold text-slate-700 transition group-hover:text-white sm:text-lg dark:text-slate-200">
                        {ch.chapter_name}
                      </h4>
                      {allSecCompleted && (
                        <span className="shrink-0 text-emerald-500 transition group-hover:text-white">
                          <HugeiconsIcon
                            icon={CheckmarkBadge01Icon}
                            size={18}
                          />
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs lg:text-sm text-slate-400 transition group-hover:text-white/80 dark:text-slate-400">
                      {qCount} {t(uiMessages.questionsUnit)}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab 2 Content: JLPT */}
        {mainTab === "jlpt" && (
          <div className="animate-in duration-200 fade-in">
            {/* Search Bar for JLPT */}
            <div className="mb-5 lg:mb-6">
              <div className="relative">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={18}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                />
                <input
                  type="text"
                  placeholder={
                    t(uiMessages.searchExamQuestions)
                  }
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full rounded-2xl bg-white py-2.5 lg:py-3 pr-4 pl-10 text-sm lg:text-base text-slate-800 placeholder-slate-400 transition focus:border-[#5368a4] focus:outline-none dark:bg-[#181926] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#7189d1]"
                />
                {searchQuery && (
                  <button
                    onClick={() => handleSearchChange("")}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {t(uiMessages.clear)}
                  </button>
                )}
              </div>
            </div>

            {/* List of JLPT Exams */}
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="text-sm lg:text-base font-bold tracking-tight text-slate-700 dark:text-slate-300">
                {t(uiMessages.filterExams)} ({filteredExamChapters.length})
              </h3>
            </div>

            <div className="mb-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3 lg:gap-4">
              {filteredExamChapters.map((exam) => {
                const examQCount = exam.questionCount
                const isExamCompleted = exam.sectionQuestionCounts.every((count, index) =>
                  getFullSectionProgress(progress, exam.chapter_id, index, count)?.completed)

                return (
                  <button
                    type="button"
                    key={exam.chapter_id}
                    onClick={() => handleSelectChapter(exam)}
                    className="group flex cursor-pointer flex-col justify-between gap-3.5 rounded-2xl bg-white p-4 text-left sm:px-5 sm:py-4 transition-all duration-200 hover:bg-[#5368a4] hover:text-white hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] dark:border-white/5 dark:bg-[#181926] dark:hover:bg-[#5368a4]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-slate-700 transition group-hover:text-white sm:text-lg dark:text-white dark:group-hover:text-white">
                          {exam.chapter_name}
                        </h4>
                        {isExamCompleted && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 p-1 text-xs font-semibold text-emerald-500 transition group-hover:bg-white/20 group-hover:text-white">
                            <HugeiconsIcon
                              icon={CheckmarkBadge01Icon}
                              size={14}
                            />
                          </span>
                        )}
                      </div>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs lg:text-sm text-slate-400 transition group-hover:text-white/80 dark:text-slate-400 dark:group-hover:text-white/80">
                        <span className="font-medium text-slate-600 transition group-hover:text-white dark:text-slate-300 dark:group-hover:text-white">
                          {examQCount} {t(uiMessages.questionsUnit)}
                        </span>
                        <span className="transition group-hover:text-white/60">•</span>
                        <span className="transition group-hover:text-white/90">
                          {exam.sectionCount}{" "}
                          {t(uiMessages.examSectionUnit)}
                        </span>
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab 3 Content: FAVORITES */}
        {mainTab === "favorites" && (
          <div className="animate-in duration-200 fade-in">
            {customMistakeIds.length > 0 && (
              <button type="button" disabled={launching} onClick={() => handlePlayMistakes(customMistakeIds)} className="mb-4 rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 dark:border-rose-800 dark:text-rose-300">
                {t(uiMessages.reviewCustomMistakes.id, { count: customMistakeIds.length })}
              </button>
            )}
            {favoritesError && <p role="alert" className="p-4 text-sm">{t(uiMessages.questionsLoadError)}</p>}
            {favoritesLoading ? <p role="status" className="p-4 text-sm">{t(uiMessages.loadingQuestions)}</p> : !favoritesError && <FavoritesView
              questions={bookmarkedQuestions}
              onPracticeAll={handlePlayAllFavorites}
              onPracticeSingle={handlePlaySingleQuestion}
              onToggleBookmark={toggleBookmarkQuestion}
              onClearAll={() => clearAllBookmarks()}
              onExploreGrammar={() => handleTabChange("grammar")}
              onExploreExams={() => handleTabChange("jlpt")}
            />}
          </div>
        )}

      </div>
    </main>
  )
}
