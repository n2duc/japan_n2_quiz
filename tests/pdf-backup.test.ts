import assert from "node:assert/strict"
import { test } from "node:test"
import "fake-indexeddb/auto"
import {
  exportAllExams,
  getCustomExam,
  importExamsFromJson,
  listCustomExams,
  saveCustomExam,
} from "../lib/custom-exams/store.ts"
import {
  getStoredProgress,
  recordCompletedSections,
  recordQuestionResult,
  resetAllProgress,
  toggleBookmarkQuestion,
} from "../lib/storage.ts"

const data = new Map<string, string>()
Object.defineProperty(globalThis, "window", { value: new EventTarget() })
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  },
})

const exam = {
  chapter: {
    chapter_id: "custom-original",
    chapter_name: "Example exam",
    sections: [
      {
        section_name: "Part A",
        questions: [
          {
            question_number: 1,
            question_text: "Question",
            answer: 2,
            options: { 1: "A", 2: "B" },
          },
        ],
      },
    ],
  },
  warnings: [],
  createdAt: 1,
  updatedAt: 1,
}

test("progress restores with a new key when backing up an exam with a conflicting ID", async () => {
  await saveCustomExam(exam)
  const originalKey = "chcustom-original-s0-q1"
  recordQuestionResult(originalKey, false)
  toggleBookmarkQuestion(originalKey)
  recordCompletedSections([
    { chapterId: "custom-original", sectionIndex: 0, score: 0, total: 1 },
  ])
  const backup = await exportAllExams()
  const result = await importExamsFromJson(backup)
  assert.deepEqual(result, { imported: 1, skipped: 0 })
  const restored = (await listCustomExams()).find(
    (entry) => entry.chapter.chapter_id !== exam.chapter.chapter_id
  )
  assert.ok(restored)
  const key = `ch${restored.chapter.chapter_id}-s0-q1`
  assert.equal(getStoredProgress().bookmarkedQuestionIds.includes(key), true)
  assert.equal(getStoredProgress().wrongQuestionIds.includes(key), true)
  assert.equal(
    getStoredProgress().sectionProgress[`ch${restored.chapter.chapter_id}-s0`]
      ?.completed,
    true
  )
  assert.equal(
    (await getCustomExam(exam.chapter.chapter_id))?.chapter.chapter_name,
    exam.chapter.chapter_name
  )
})

test("legacy backup rejects nested invalid records and retains valid records", async () => {
  const broken = {
    ...exam,
    chapter: { ...exam.chapter, sections: [{ section_name: "Invalid" }] },
  }
  assert.deepEqual(await importExamsFromJson(JSON.stringify([broken, exam])), {
    imported: 1,
    skipped: 1,
  })
  await assert.rejects(
    saveCustomExam({ ...exam, chapter: { ...exam.chapter, sections: [] } })
  )
})

test("progress reset clears fallback state and section totals stay paired with scores", () => {
  resetAllProgress()
  recordQuestionResult("ch1-s0-q1", false)
  recordCompletedSections([
    { chapterId: 1, sectionIndex: 0, score: 4, total: 5 },
  ])
  recordCompletedSections([
    { chapterId: 1, sectionIndex: 0, score: 1, total: 1 },
  ])
  assert.equal(getStoredProgress().sectionProgress["ch1-s0"].score, 1)
  assert.equal(getStoredProgress().sectionProgress["ch1-s0"].total, 1)
  resetAllProgress()
  assert.deepEqual(getStoredProgress().wrongQuestionIds, [])
})

test("PDF extraction sends both inputs and rejects an invalid response before storage", async (context) => {
  const { importExamPdf } = await import("../lib/custom-exams/api.ts")
  const requested: RequestInit[] = []
  context.mock.method(
    globalThis,
    "fetch",
    async (_url: string, request: RequestInit) => {
      requested.push(request)
      const result =
        requested.length === 1
          ? { chapter: exam.chapter, warnings: [] }
          : {
              chapter: {
                ...exam.chapter,
                sections: [{ section_name: "invalid" }],
              },
              warnings: [],
            }
      return Response.json(result)
    }
  )
  const input = {
    examPdf: new File(["exam"], "exam.pdf", { type: "application/pdf" }),
    answerPdf: new File(["answers"], "answers.pdf", {
      type: "application/pdf",
    }),
    title: " Test ",
  }
  assert.deepEqual(await importExamPdf(input), {
    chapter: exam.chapter,
    warnings: [],
  })
  const body = requested[0].body
  assert.ok(body instanceof FormData)
  assert.equal((body.get("exam_pdf") as File).name, "exam.pdf")
  assert.equal((body.get("answer_pdf") as File).name, "answers.pdf")
  assert.equal(body.get("title"), "Test")
  await assert.rejects(importExamPdf(input), /Invalid exam response/)
})
