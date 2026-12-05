import { API_BASE, requestSignal } from "../api-config.ts"
import { validateChapter } from "../chapter-validation.mjs"
import type { Chapter } from "../types.ts"
import { getDeviceId } from "./store.ts"

export interface ImportResult {
  chapter: Chapter
  warnings: string[]
}

/** Extracts a PDF exam with a deadline and validates the result before storage. */
export async function importExamPdf(opts: {
  examPdf: File
  answerPdf?: File | null
  title?: string
  signal?: AbortSignal
}): Promise<ImportResult> {
  const form = new FormData()
  form.append("exam_pdf", opts.examPdf)
  if (opts.answerPdf) form.append("answer_pdf", opts.answerPdf)
  if (opts.title?.trim()) form.append("title", opts.title.trim())

  const response = await fetch(`${API_BASE}/api/exams/import`, {
    method: "POST",
    headers: { "X-Device-Id": getDeviceId() },
    body: form,
    signal: requestSignal(180_000, opts.signal),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(
      typeof body?.detail === "string" ? body.detail : `HTTP ${response.status}`
    )
  }

  const result: unknown = await response.json()
  if (!result || typeof result !== "object")
    throw new Error("Invalid exam response")
  const { chapter, warnings } = result as Partial<ImportResult>
  if (
    !chapter ||
    validateChapter(chapter, { requireId: false }).length ||
    !Array.isArray(warnings) ||
    !warnings.every((warning) => typeof warning === "string")
  ) {
    throw new Error("Invalid exam response")
  }
  return { chapter, warnings }
}
