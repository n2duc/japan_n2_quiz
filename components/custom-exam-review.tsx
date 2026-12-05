"use client"

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { LanguageToggle } from "@/components/language-toggle"
import { ThemeToggle } from "@/components/theme-toggle"
import { useLingui } from "@lingui/react"
import { useQuiz } from "@/lib/quiz-context"
import { validateChapter } from "@/lib/chapter-validation.mjs"
import { removeChapterProgress } from "@/lib/storage"
import {
  getCustomExam,
  saveCustomExam,
  type CustomExamRecord,
} from "@/lib/custom-exams/store"
import { pdfMessages } from "@/lib/i18n/pdf-messages"
import type { Chapter, RawQuestion, RawSection } from "@/lib/types"

const primary =
  "inline-flex min-h-10 items-center justify-center rounded-xl bg-[#5368a4] px-4 text-sm font-bold text-white hover:bg-[#465a93] disabled:opacity-50"
const secondary =
  "inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/10"
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus-visible:ring-2 focus-visible:ring-[#5368a4] dark:border-white/15 dark:bg-[#0f111a]"
const label =
  "block space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-300"
const errorStyle = "text-sm text-rose-700 dark:text-rose-300"
const noWarnings: readonly string[] = []

type Translate = ReturnType<typeof useLingui>["_"]
type DraftQuestion = RawQuestion & { sequenceInput?: string }
type DraftSection = Omit<RawSection, "questions"> & {
  questions: DraftQuestion[]
}
type DraftChapter = Omit<Chapter, "sections"> & { sections: DraftSection[] }
type Draft = Omit<CustomExamRecord, "chapter"> & { chapter: DraftChapter }
type FormErrorField = "text" | "options" | "answer" | "sequence"
type FormErrors = Partial<Record<FormErrorField, string>>
type Issue = {
  id: string
  message: string
  section?: number
  question?: number
  field?: FormErrorField
}

const saveTime = () => Date.now()
const warningKey = (sectionName: string, questionNumber: number) =>
  `${sectionName} câu ${questionNumber}`
const draftKey = (id: string) => `n2_exam_draft_${id}`
const questionId = (
  section: number,
  question: number,
  control: FormErrorField
) => `exam-${section}-${question}-${control}`
const optionKeys = (q: RawQuestion) => Object.keys(q.options)
const isOrdering = (q: RawQuestion) =>
  q.kind === "ordering" ||
  (q.kind !== "choice" &&
    Boolean(
      q.ordered_sequence?.length ||
      q.full_sentence ||
      q.question_text?.includes("★")
    ))

function sequenceValue(question: DraftQuestion): string {
  return question.sequenceInput ?? question.ordered_sequence?.join(", ") ?? ""
}

function parseSequence(raw: string, options: string[]): number[] | null {
  const parts = raw
    .trim()
    .split(/[\s,→]+/)
    .filter(Boolean)
  if (!parts.length) return []
  if (
    parts.length !== options.length ||
    new Set(parts).size !== options.length ||
    !parts.every((part) => options.includes(part))
  )
    return null
  return parts.map(Number)
}

function validate(chapter: DraftChapter, t: Translate): Issue[] {
  const issues: Issue[] = []
  if (!chapter.sections.some((section) => section.questions.length))
    issues.push({ id: "add-exam-section", message: t(pdfMessages.errNoQuestions) })
  chapter.sections.forEach((section, si) => {
    if (!section.section_name.trim())
      issues.push({
        id: `exam-section-${si}`,
        message: t(pdfMessages.errSectionName),
        section: si,
      })
    section.questions.forEach((q, qi) => {
      const keys = optionKeys(q)
      const add = (field: FormErrorField, message: string) =>
        issues.push({
          id: questionId(si, q.question_number, field),
          message,
          section: si,
          question: qi,
          field,
        })
      if (!(
        q.question_text?.trim() ||
        q.word?.trim() ||
        section.context?.trim()
      ))
        add("text", t(pdfMessages.errNeedText))
      if (keys.length < 2 || keys.some((k) => !q.options[k].trim()))
        add("options", t(pdfMessages.errNeedOptions))
      if (!Object.hasOwn(q.options, q.answer)) add("answer", t(pdfMessages.errAnswer))
      if (isOrdering(q) && parseSequence(sequenceValue(q), keys) === null)
        add("sequence", t(pdfMessages.errSequence))
    })
  })
  return issues
}

function normalize(chapter: DraftChapter, fallbackTitle: string): Chapter {
  return {
    ...chapter,
    chapter_name: chapter.chapter_name.trim() || fallbackTitle,
    sections: chapter.sections.map((section) => ({
      ...section,
      section_name: section.section_name.trim(),
      instruction: section.instruction?.trim() || undefined,
      questions: section.questions.map((q) => {
        const { sequenceInput, ...base } = q
        const sequence = parseSequence(
          sequenceInput ?? q.ordered_sequence?.join(", ") ?? "",
          optionKeys(q)
        )
        const optionsVi = Object.entries(q.options_vi ?? {}).filter(
          ([, value]) => value.trim()
        )
        return {
          ...base,
          kind: isOrdering(q) ? "ordering" : q.kind,
          question_text: q.question_text?.trim(),
          word: q.word?.trim(),
          full_sentence: q.full_sentence?.trim() || undefined,
          ordered_sequence: sequence?.length ? sequence : undefined,
          options: Object.fromEntries(
            Object.entries(q.options).map(([key, value]) => [key, value.trim()])
          ),
          options_vi: optionsVi.length
            ? Object.fromEntries(
                optionsVi.map(([key, value]) => [key, value.trim()])
              )
            : undefined,
        }
      }),
    })),
  }
}

function gradingSignature(chapter: Chapter) {
  return JSON.stringify(
    chapter.sections.map((section) => [
      (section.context ?? "").trim(),
      section.questions.map((q) => [
        q.question_number,
        (q.question_text ?? "").trim(),
        (q.word ?? "").trim(),
        Object.entries(q.options).map(([key, value]) => [key, value.trim()]),
        q.answer,
      ]),
    ])
  )
}

function keepBookmarks(previous: Chapter, next: Chapter) {
  const bookmarks = new Set<string>()
  next.sections.forEach((section, si) => {
    for (const q of section.questions) {
      const old = previous.sections[si]?.questions.find(
        (item) => item.question_number === q.question_number
      )
      if (
        old &&
        (old.question_text ?? old.word) === (q.question_text ?? q.word) &&
        (previous.sections[si]?.context ?? "") === (section.context ?? "")
      ) {
        bookmarks.add(`ch${next.chapter_id}-s${si}-q${q.question_number}`)
      }
    }
  })
  return bookmarks
}

function loadDraft(id: string, original: CustomExamRecord): Draft | null {
  try {
    const raw = sessionStorage.getItem(draftKey(id))
    if (!raw) return null
    const draft = JSON.parse(raw) as Draft
    if (
      draft.chapter.chapter_id !== id ||
      draft.updatedAt !== original.updatedAt ||
      !Array.isArray(draft.warnings) ||
      !Array.isArray(draft.chapter.sections)
    )
      return null
    return draft
  } catch {
    return null
  }
}

function replaceSection(
  chapter: DraftChapter,
  index: number,
  update: (section: DraftSection) => DraftSection
): DraftChapter {
  return {
    ...chapter,
    sections: chapter.sections.map((section, i) =>
      i === index ? update(section) : section
    ),
  }
}

function addBlank(chapter: DraftChapter): DraftQuestion {
  const last = chapter.sections.reduce(
    (max, section) =>
      section.questions.reduce(
        (next, q) => Math.max(next, q.question_number),
        max
      ),
    0
  )
  return {
    question_number: last + 1,
    question_text: "",
    options: { "1": "", "2": "", "3": "", "4": "" },
    answer: 0,
  }
}

function dropOption(q: DraftQuestion, key: string): DraftQuestion {
  const keys = optionKeys(q).filter((item) => item !== key)
  const renumber = (values: Record<string, string>) =>
    Object.fromEntries(
      keys.map((item, index) => [String(index + 1), values[item] ?? ""])
    )
  return {
    ...q,
    kind: isOrdering(q) ? "ordering" : q.kind,
    options: renumber(q.options),
    options_vi: q.options_vi ? renumber(q.options_vi) : undefined,
    answer: keys.indexOf(String(q.answer)) + 1,
    ordered_sequence: undefined,
    sequenceInput: "",
  }
}

interface QuestionEditorProps {
  question: DraftQuestion
  sectionIndex: number
  questionIndex: number
  warnings: readonly string[]
  errors?: FormErrors
  t: Translate
  onUpdate: (
    section: number,
    index: number,
    updater: (question: DraftQuestion) => DraftQuestion
  ) => void
  onRemove: (section: number, index: number) => void
  onMarkChecked: (section: number, index: number) => void
}

const QuestionEditor = memo(function QuestionEditor({
  question: q,
  sectionIndex: si,
  questionIndex: qi,
  warnings,
  errors,
  t,
  onUpdate,
  onRemove,
  onMarkChecked,
}: QuestionEditorProps) {
  const keys = optionKeys(q)
  const ordering = isOrdering(q)
  const change = (updater: (question: DraftQuestion) => DraftQuestion) =>
    onUpdate(si, qi, updater)
  const target = (control: FormErrorField) =>
    questionId(si, q.question_number, control)
  const describe = (control: FormErrorField) =>
    errors?.[control] ? `${target(control)}-error` : undefined
  const error = (control: FormErrorField) =>
    errors?.[control] && (
      <p id={describe(control)} className={errorStyle}>
        {errors[control]}
      </p>
    )
  return (
    <article
      className={`space-y-3 rounded-2xl border p-4 ${
        warnings.length
          ? "border-amber-300 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/20"
          : "border-slate-200 bg-white dark:border-white/10 dark:bg-[#1a1c26]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex flex-wrap items-center gap-2 text-sm font-bold">
          #{q.question_number}
          {warnings.length > 0 && (
            <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs text-amber-950 dark:bg-amber-900 dark:text-amber-100">
              {t(pdfMessages.flagged)}
            </span>
          )}
        </h3>
        <div className="flex flex-wrap gap-2">
          {warnings.length > 0 && (
            <button
              type="button"
              className={secondary}
              onClick={() => onMarkChecked(si, qi)}
            >
              {t(pdfMessages.markChecked)}
            </button>
          )}
          <button
            type="button"
            className={`${secondary} text-rose-700 dark:text-rose-300`}
            onClick={() => onRemove(si, qi)}
          >
            {t(pdfMessages.removeQuestion)}
          </button>
        </div>
      </div>
      {warnings.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900 dark:text-amber-200">
          {warnings.map((warning, index) => (
            <li key={index}>{warning}</li>
          ))}
        </ul>
      )}
      <label className={label}>
        {t(pdfMessages.questionText)}
        <textarea
          id={target("text")}
          rows={2}
          aria-invalid={Boolean(errors?.text)}
          aria-describedby={describe("text")}
          className={`${field} scroll-mb-28`}
          value={q.question_text ?? q.word ?? ""}
          onChange={({ target }) => {
            const value = target.value
            change((current) =>
              current.word && current.question_text === undefined
                ? { ...current, word: value }
                : { ...current, question_text: value }
            )
          }}
        />
      </label>
      {error("text")}

      <fieldset
        id={target("options")}
        tabIndex={-1}
        aria-describedby={describe("options")}
        className="scroll-mb-28 space-y-2"
      >
        <legend
          id={target("answer")}
          tabIndex={-1}
          aria-describedby={describe("answer")}
          className="mb-2 scroll-mb-28 text-xs font-semibold"
        >
          {t(pdfMessages.correctAnswer)}
        </legend>
        {keys.map((key) => (
          <div
            key={key}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2"
          >
            <label className="mt-2 inline-flex min-w-9 items-center gap-1 text-sm font-semibold">
              <input
                type="radio"
                name={target("answer")}
                aria-label={`${t(pdfMessages.correctAnswer)} ${key}`}
                checked={q.answer === Number(key)}
                onChange={() =>
                  change((current) => ({ ...current, answer: Number(key) }))
                }
              />
              {key}
            </label>
            <div className="grid min-w-0 gap-2 sm:grid-cols-2">
              <label className={label}>
                <span className="sr-only">
                  {t(pdfMessages.answerOption)} {key}
                </span>
                <input
                  className={field}
                  value={q.options[key]}
                  onChange={({ target }) => {
                    const value = target.value
                    change((current) => ({
                      ...current,
                      options: { ...current.options, [key]: value },
                    }))
                  }}
                />
              </label>
              <label className={label}>
                <span className="sr-only">
                  {t(pdfMessages.translation)} {key}
                </span>
                <input
                  className={field}
                  placeholder={t(pdfMessages.translation)}
                  value={q.options_vi?.[key] ?? ""}
                  onChange={({ target }) => {
                    const value = target.value
                    change((current) => ({
                      ...current,
                      options_vi: { ...current.options_vi, [key]: value },
                    }))
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              className={secondary}
              disabled={keys.length <= 2}
              aria-label={`${t(pdfMessages.removeOption)} ${key}`}
              onClick={() => change((current) => dropOption(current, key))}
            >
              ×
            </button>
          </div>
        ))}
        {error("options")}
        {error("answer")}
        <button
          type="button"
          className={secondary}
          onClick={() =>
            change((current) => ({
              ...current,
              kind: isOrdering(current) ? "ordering" : current.kind,
              options: {
                ...current.options,
                [String(optionKeys(current).length + 1)]: "",
              },
              ordered_sequence: undefined,
              sequenceInput: "",
            }))
          }
        >
          + {t(pdfMessages.addOption)}
        </button>
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={ordering}
          onChange={({ target }) => {
            const enabled = target.checked
            change((current) => ({
              ...current,
              kind: enabled ? "ordering" : "choice",
              ...(!enabled && {
                ordered_sequence: undefined,
                sequenceInput: "",
              }),
            }))
          }}
        />
        {t(pdfMessages.orderingQuestion)}
      </label>
      {ordering && (
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={label}>
            {t(pdfMessages.fullSentence)}
            <input
              className={field}
              value={q.full_sentence ?? ""}
              onChange={({ target }) => {
                const value = target.value
                change((current) => ({ ...current, full_sentence: value }))
              }}
            />
          </label>
          <div>
            <label className={label}>
              {t(pdfMessages.orderedSequence)}
              <input
                id={target("sequence")}
                aria-invalid={Boolean(errors?.sequence)}
                aria-describedby={describe("sequence")}
                className={`${field} scroll-mb-28`}
                value={sequenceValue(q)}
                onChange={({ target }) => {
                  const value = target.value
                  change((current) => ({
                    ...current,
                    kind: "ordering",
                    sequenceInput: value,
                  }))
                }}
              />
            </label>
            {error("sequence")}
          </div>
        </div>
      )}
    </article>
  )
})

/** Edits an imported exam and resumes its unsaved draft after navigation. */
export function CustomExamReview({ id }: { id: string }) {
  const { _: t, i18n } = useLingui()
  const language = i18n.locale
  const { setIsQuizActive } = useQuiz()
  const [original, setOriginal] = useState<CustomExamRecord | null>(null)
  const [record, setRecord] = useState<Draft | null>(null)
  const [status, setStatus] = useState<"loading" | "missing" | "ready">(
    "loading"
  )
  const [onlyFlagged, setOnlyFlagged] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [draftError, setDraftError] = useState(false)
  const [focusTarget, setFocusTarget] = useState<{ id: string } | null>(null)

  useEffect(() => {
    let alive = true
    getCustomExam(id)
      .then((stored) => {
        if (!alive) return
        if (!stored) return setStatus("missing")
        const draft = loadDraft(id, stored)
        setOriginal(stored)
        setRecord(draft ?? stored)
        setDirty(Boolean(draft))
        setStatus("ready")
      })
      .catch(() => {
        if (alive) setStatus("missing")
      })
    return () => {
      alive = false
    }
  }, [id])

  useEffect(() => {
    setIsQuizActive(true)
    return () => setIsQuizActive(false)
  }, [setIsQuizActive])

  useEffect(() => {
    if (!focusTarget) return
    const target = document.getElementById(focusTarget.id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: "center" })
  }, [focusTarget])

  const latestDraft = useRef<Draft | null>(null)
  useEffect(() => {
    latestDraft.current = dirty ? record : null
    if (!dirty || !record) return
    const persist = () => {
      try {
        sessionStorage.setItem(draftKey(id), JSON.stringify(record))
        setDraftError(false)
      } catch {
        setDraftError(true)
      }
    }
    const timer = setTimeout(persist, 200)
    return () => clearTimeout(timer)
  }, [dirty, id, record])

  useEffect(() => {
    const persist = (event?: BeforeUnloadEvent) => {
      if (!latestDraft.current) return
      try {
        sessionStorage.setItem(
          draftKey(id),
          JSON.stringify(latestDraft.current)
        )
      } catch {
        event?.preventDefault()
      }
    }
    window.addEventListener("beforeunload", persist)
    return () => {
      window.removeEventListener("beforeunload", persist)
      persist()
    }
  }, [id])

  const edit = useCallback((update: (value: Draft) => Draft) => {
    setRecord((value) => value && update(value))
    setDirty(true)
    setSaved(false)
  }, [])

  const editQuestion = useCallback(
    (
      section: number,
      index: number,
      update: (q: DraftQuestion) => DraftQuestion
    ) =>
      edit((value) => ({
        ...value,
        chapter: replaceSection(value.chapter, section, (item) => ({
          ...item,
          questions: item.questions.map((q, i) =>
            i === index ? update(q) : q
          ),
        })),
      })),
    [edit]
  )

  const removeQuestion = useCallback(
    (si: number, qi: number) =>
      edit((value) => {
        const section = value.chapter.sections[si]
        const key = warningKey(
          section.section_name,
          section.questions[qi].question_number
        )
        const chapter =
          section.questions.length === 1
            ? {
                ...value.chapter,
                sections: value.chapter.sections.filter(
                  (_, index) => index !== si
                ),
              }
            : replaceSection(value.chapter, si, (item) => ({
                ...item,
                questions: item.questions.filter((_, index) => index !== qi),
              }))
        return {
          ...value,
          chapter,
          warnings: value.warnings.filter(
            (warning) => warning.split(":")[0] !== key
          ),
        }
      }),
    [edit]
  )

  const markChecked = useCallback(
    (si: number, qi: number) =>
      edit((value) => {
        const section = value.chapter.sections[si]
        const key = warningKey(
          section.section_name,
          section.questions[qi].question_number
        )
        return {
          ...value,
          warnings: value.warnings.filter(
            (warning) => warning.split(":")[0] !== key
          ),
        }
      }),
    [edit]
  )

  const issues = attempted && record ? validate(record.chapter, t) : []
  const byQuestion = new Map<string, FormErrors>()
  for (const issue of issues) {
    if (
      issue.section === undefined ||
      issue.question === undefined ||
      !issue.field
    )
      continue
    const key = `${issue.section}-${issue.question}`
    byQuestion.set(key, {
      ...byQuestion.get(key),
      [issue.field]: issue.message,
    })
  }
  const warningList = record?.warnings
  const warnings = useMemo(() => {
    const grouped = new Map<string, string[]>()
    for (const warning of warningList ?? []) {
      const i = warning.indexOf(":")
      const key = i < 0 ? warning : warning.slice(0, i)
      const message = i < 0 ? warning : warning.slice(i + 1).trim()
      grouped.set(key, [...(grouped.get(key) ?? []), message])
    }
    return grouped
  }, [warningList])

  const handleSave = async () => {
    if (!record || !original || saving) return
    setSaveError("")
    setAttempted(true)
    if (validate(record.chapter, t).length) {
      setFocusTarget({ id: "exam-error-summary" })
      return
    }
    const chapter = normalize(record.chapter, t(pdfMessages.reviewTitle))
    if (validateChapter(chapter).length) {
      setSaveError(t(pdfMessages.saveFail))
      return
    }
    const updated = { ...record, chapter, updatedAt: saveTime() }
    setSaving(true)
    try {
      await saveCustomExam(updated)
      if (gradingSignature(original.chapter) !== gradingSignature(chapter)) {
        removeChapterProgress(
          chapter.chapter_id,
          keepBookmarks(original.chapter, chapter)
        )
      }
      latestDraft.current = null
      try {
        sessionStorage.removeItem(draftKey(id))
      } catch {
        // The persisted exam controls which draft version can be loaded.
      }
      setOriginal(updated)
      setRecord(updated)
      setDirty(false)
      setAttempted(false)
      setDraftError(false)
      setSaved(true)
    } catch {
      setSaveError(t(pdfMessages.saveFail))
    } finally {
      setSaving(false)
    }
  }

  const backHref = `/${language}/my-exams/`
  return (
    <main className="min-h-dvh bg-[#f6f8fc] pb-36 text-slate-800 dark:bg-[#0f111a] dark:text-slate-100">
      <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <Link
            href={backHref}
            className={secondary}
            onClick={(event) => {
              if (dirty && draftError && !window.confirm(t(pdfMessages.draftStorageError)))
                event.preventDefault()
            }}
          >
            ← {t(pdfMessages.back)}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
        {status === "loading" && (
          <p role="status" className="text-sm">
            {t(pdfMessages.loading)}
          </p>
        )}
        {status === "missing" && (
          <p role="status" className="text-sm">
            {t(pdfMessages.notFound)}
          </p>
        )}
        {record && (
          <>
            <h1 className="text-2xl font-bold tracking-tight">
              {t(pdfMessages.reviewTitle)}
            </h1>
            <p className="mt-1 mb-4 text-sm text-slate-600 dark:text-slate-400">
              {t(pdfMessages.reviewDesc)}
            </p>
            {saveError && (
              <p role="alert" className={`mb-3 ${errorStyle}`}>
                {saveError}
              </p>
            )}
            {draftError && (
              <p
                role="status"
                className="mb-3 text-sm text-amber-800 dark:text-amber-300"
              >
                {t(pdfMessages.draftStorageError)}
              </p>
            )}
            {issues.length > 0 && (
              <section
                id="exam-error-summary"
                tabIndex={-1}
                aria-labelledby="exam-error-heading"
                className="mb-4 rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
              >
                <h2 id="exam-error-heading" className="font-bold">
                  {t(pdfMessages.fixErrors)}
                </h2>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {issues.map((issue) => (
                    <li key={issue.id}>
                      <a
                        href={`#${issue.id}`}
                        className="underline underline-offset-2"
                        onClick={(event) => {
                          event.preventDefault()
                          if (!document.getElementById(issue.id))
                            setOnlyFlagged(false)
                          setFocusTarget({ id: issue.id })
                        }}
                      >
                        {issue.section !== undefined &&
                          `${record.chapter.sections[issue.section].section_name} `}
                        {issue.section !== undefined &&
                          issue.question !== undefined &&
                          `#${record.chapter.sections[issue.section].questions[issue.question].question_number} · `}
                        {issue.message}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <fieldset disabled={saving} className="space-y-5">
              <label className={label}>
                {t(pdfMessages.examTitle)}
                <input
                  className={`${field} font-bold`}
                  maxLength={120}
                  value={record.chapter.chapter_name}
                  onChange={({ target }) => {
                    const value = target.value
                    edit((draft) => ({
                      ...draft,
                      chapter: { ...draft.chapter, chapter_name: value },
                    }))
                  }}
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={onlyFlagged}
                  onChange={(event) => setOnlyFlagged(event.target.checked)}
                />
                {t(pdfMessages.onlyFlagged)} ({warnings.size})
              </label>
              {record.chapter.sections.map((section, si) => {
                if (
                  onlyFlagged &&
                  section.questions.every(
                    (q) =>
                      !warnings.has(
                        warningKey(section.section_name, q.question_number)
                      )
                  )
                )
                  return null
                const sectionIssue = issues.find(
                  (issue) => issue.id === `exam-section-${si}`
                )
                return (
                  <section key={si} className="space-y-3">
                    <div className="grid items-end gap-2 rounded-xl border border-[#5368a4]/30 bg-[#5368a4]/5 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
                      <div>
                        <label className={label}>
                          {t(pdfMessages.sectionName)}
                          <input
                            id={`exam-section-${si}`}
                            className={field}
                            aria-invalid={Boolean(sectionIssue)}
                            aria-describedby={
                              sectionIssue
                                ? `exam-section-${si}-error`
                                : undefined
                            }
                            value={section.section_name}
                            onChange={({ target }) => {
                              const value = target.value
                              edit((draft) => {
                                const prefix = `${draft.chapter.sections[si].section_name} câu `
                                return {
                                  ...draft,
                                  warnings: draft.warnings.map((warning) =>
                                    warning.startsWith(prefix)
                                      ? `${value} câu ${warning.slice(prefix.length)}`
                                      : warning
                                  ),
                                  chapter: replaceSection(
                                    draft.chapter,
                                    si,
                                    (item) => ({ ...item, section_name: value })
                                  ),
                                }
                              })
                            }}
                          />
                        </label>
                        {sectionIssue && (
                          <p
                            id={`exam-section-${si}-error`}
                            className={errorStyle}
                          >
                            {sectionIssue.message}
                          </p>
                        )}
                      </div>
                      <label className={label}>
                        {t(pdfMessages.sectionInstruction)}
                        <input
                          className={field}
                          value={section.instruction ?? ""}
                          onChange={({ target }) => {
                            const value = target.value
                            edit((draft) => ({
                              ...draft,
                              chapter: replaceSection(
                                draft.chapter,
                                si,
                                (item) => ({ ...item, instruction: value })
                              ),
                            }))
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className={`${secondary} text-rose-700 dark:text-rose-300`}
                        onClick={() =>
                          edit((draft) => {
                            const keys = new Set(
                              section.questions.map((q) =>
                                warningKey(
                                  section.section_name,
                                  q.question_number
                                )
                              )
                            )
                            return {
                              ...draft,
                              warnings: draft.warnings.filter(
                                (warning) => !keys.has(warning.split(":")[0])
                              ),
                              chapter: {
                                ...draft.chapter,
                                sections: draft.chapter.sections.filter(
                                  (_, i) => i !== si
                                ),
                              },
                            }
                          })
                        }
                      >
                        {t(pdfMessages.removeSection)}
                      </button>
                    </div>
                    {section.questions.map((question, qi) => {
                      const messages =
                        warnings.get(
                          warningKey(
                            section.section_name,
                            question.question_number
                          )
                        ) ?? noWarnings
                      return !onlyFlagged || messages.length ? (
                        <QuestionEditor
                          key={question.question_number}
                          question={question}
                          sectionIndex={si}
                          questionIndex={qi}
                          warnings={messages}
                          errors={byQuestion.get(`${si}-${qi}`)}
                          t={t}
                          onUpdate={editQuestion}
                          onRemove={removeQuestion}
                          onMarkChecked={markChecked}
                        />
                      ) : null
                    })}
                    {!onlyFlagged && (
                      <button
                        type="button"
                        className={secondary}
                        onClick={() =>
                          edit((draft) => ({
                            ...draft,
                            chapter: replaceSection(
                              draft.chapter,
                              si,
                              (item) => ({
                                ...item,
                                questions: [
                                  ...item.questions,
                                  addBlank(draft.chapter),
                                ],
                              })
                            ),
                          }))
                        }
                      >
                        + {t(pdfMessages.addQuestion)}
                      </button>
                    )}
                  </section>
                )
              })}
              {!onlyFlagged && (
                <button
                  id="add-exam-section"
                  type="button"
                  className={secondary}
                  onClick={() =>
                    edit((draft) => ({
                      ...draft,
                      chapter: {
                        ...draft.chapter,
                        sections: [
                          ...draft.chapter.sections,
                          {
                            section_name: `${t(pdfMessages.newSection)} ${draft.chapter.sections.length + 1}`,
                            questions: [addBlank(draft.chapter)],
                          },
                        ],
                      },
                    }))
                  }
                >
                  + {t(pdfMessages.addSection)}
                </button>
              )}
            </fieldset>
            <div className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-white/10 dark:bg-[#0f111a]/95">
              <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
                <button
                  type="button"
                  className={primary}
                  disabled={!dirty || saving}
                  onClick={handleSave}
                >
                  {t(pdfMessages.save)}
                </button>
                {dirty || saving ? (
                  <button type="button" className={secondary} disabled>
                    {t(pdfMessages.practice)}
                  </button>
                ) : (
                  <Link
                    href={`/${language}/my-exams/view/?id=${encodeURIComponent(id)}`}
                    className={secondary}
                  >
                    {t(pdfMessages.practice)}
                  </Link>
                )}
                <span
                  role="status"
                  className="text-sm text-slate-600 dark:text-slate-300"
                >
                  {saving
                    ? t(pdfMessages.loading)
                    : dirty
                      ? t(pdfMessages.unsaved)
                      : saved
                        ? t(pdfMessages.saved)
                        : ""}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
