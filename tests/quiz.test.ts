import assert from "node:assert/strict"
import { test } from "node:test"
import { sampleQuestions, summarizeQuiz } from "../lib/quiz-session.ts"
import { buildOrderedSentence, splitPassage } from "../lib/question-format.mjs"
import type { QuizQuestionItem } from "../lib/types.ts"

const questions: QuizQuestionItem[] = [1, 2, 3, 4].map((questionNumber) => ({
  id: `ch1-s0-q${questionNumber}`,
  chapterId: 1,
  chapterName: "test",
  sectionIndex: questionNumber <= 2 ? 0 : 1,
  sectionName: "test",
  questionNumber,
  questionText: "?",
  options: { "1": "A", "2": "B" },
  answer: 2,
}))

test("a finished quiz separates skipped answers and records only fully answered sections", () => {
  const result = summarizeQuiz(questions, { 0: 2, 1: 1, 3: 2 }, true)
  assert.equal(result.correct, 2)
  assert.equal(result.wrong, 1)
  assert.equal(result.skipped, 1)
  assert.deepEqual(
    result.completedSections.map((section) => [
      section.sectionIndex,
      section.score,
      section.total,
    ]),
    [[0, 1, 2]]
  )
  assert.deepEqual(summarizeQuiz(questions, {}, true).completedSections, [])
})

test("chapter-wide attempts record every complete section and favorites record none", () => {
  assert.equal(
    summarizeQuiz(questions, { 0: 1, 1: 2, 2: 1, 3: 2 }, true).completedSections
      .length,
    2
  )
  assert.deepEqual(
    summarizeQuiz([questions[0]], { 0: 2 }, false).completedSections,
    []
  )
})

test("ordering and passage renderers preserve starred positions and compound blanks", () => {
  const sentence = buildOrderedSentence(
    "前 ___ ★ ___ ___ 後",
    { 1: "甲", 2: "乙", 3: "丙", 4: "丁" },
    [3, 4, 2, 1]
  )
  assert.deepEqual(
    sentence?.parts.map((part: { isStar: boolean; text: string }) => [
      part.isStar,
      part.text,
    ]),
    [
      [false, "丙"],
      [true, "丁"],
      [false, "乙"],
      [false, "甲"],
    ]
  )
  assert.deepEqual(
    splitPassage("前 [ 4-a ] 中 [ 4-b ] 後")
      .filter((part) => part.number === 4)
      .map((part) => part.text),
    ["4-a", "4-b"]
  )
})

test("sampling returns distinct choices and preserves the input", () => {
  const codes = [1, 2, 3, 4, 5]
  assert.equal(new Set(sampleQuestions(codes, 3)).size, 3)
  assert.deepEqual(codes, [1, 2, 3, 4, 5])
})
