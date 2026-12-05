import { getOrderingSlots } from "./question-format.mjs"

const object = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value)
const nonempty = (value) => typeof value === "string" && Boolean(value.trim())
const optionalText = (value) => value === undefined || typeof value === "string"

/** Returns structural errors shared by the built-in bank, PDF imports and backups. */
export function validateChapter(
  value,
  { curated = false, requireId = true } = {}
) {
  if (!object(value)) return ["chapter must be an object"]
  const {
    chapter_id: id,
    chapter_name: name,
    sections,
    subtitle,
    category,
  } = value
  const errors = []
  if (requireId && !(Number.isSafeInteger(id) && id > 0) && !nonempty(id)) {
    errors.push("invalid chapter ID")
  }
  if (
    !nonempty(name) ||
    !optionalText(subtitle) ||
    (category !== undefined && !["grammar", "exam"].includes(category))
  ) {
    errors.push("invalid chapter metadata")
  }
  if (!Array.isArray(sections) || !sections.length)
    return [...errors, "chapter has no sections"]

  sections.forEach((section, index) => {
    const label = `section ${index + 1}`
    if (
      !object(section) ||
      !nonempty(section.section_name) ||
      !optionalText(section.context) ||
      !optionalText(section.instruction) ||
      !Array.isArray(section.questions) ||
      !section.questions.length
    ) {
      errors.push(`${label}: invalid section`)
      return
    }
    const numbers = new Set()
    section.questions.forEach((question, questionIndex) => {
      const loc = `${label}, question ${questionIndex + 1}`
      if (!object(question)) {
        errors.push(`${loc}: invalid question`)
        return
      }
      const {
        question_number: number,
        question_text: text,
        options,
        options_vi: translations,
        word,
        answer,
        ordered_sequence: sequence,
      } = question
      if (!Number.isSafeInteger(number) || number < 1 || numbers.has(number))
        errors.push(`${loc}: invalid or repeated question number`)
      numbers.add(number)
      if (
        (!nonempty(text) && !nonempty(word) && !nonempty(section.context)) ||
        !optionalText(text) ||
        !optionalText(word) ||
        !optionalText(question.full_sentence) ||
        (question.kind !== undefined &&
          question.kind !== "ordering" &&
          question.kind !== "choice")
      ) {
        errors.push(`${loc}: invalid prompt`)
      }
      if (!object(options)) {
        errors.push(`${loc}: invalid options`)
        return
      }
      const keys = Object.keys(options)
      if (
        keys.length < 2 ||
        !keys.every((key, i) => key === String(i + 1) && nonempty(options[key]))
      ) {
        errors.push(`${loc}: options must have consecutive numbers and text`)
      }
      if (!Number.isSafeInteger(answer) || !Object.hasOwn(options, answer))
        errors.push(`${loc}: invalid answer`)
      if (
        curated &&
        new Set(Object.values(options).map((option) => String(option).trim()))
          .size !== keys.length
      ) {
        errors.push(`${loc}: duplicated option text`)
      }
      if (
        translations !== undefined &&
        (!object(translations) ||
          !Object.values(translations).every(
            (entry) => typeof entry === "string"
          ))
      ) {
        errors.push(`${loc}: invalid option translations`)
      }
      if (
        curated &&
        typeof text === "string" &&
        text.includes("★") &&
        sequence === undefined
      ) {
        errors.push(`${loc}: ordering question has no validated sequence`)
      }
      if (sequence !== undefined) {
        if (
          !Array.isArray(sequence) ||
          sequence.length !== keys.length ||
          new Set(sequence).size !== keys.length ||
          !sequence.every(
            (entry) =>
              Number.isSafeInteger(entry) && Object.hasOwn(options, entry)
          )
        ) {
          errors.push(`${loc}: invalid ordered sequence`)
          return
        }
        if (curated) {
          const { slots, star } = getOrderingSlots(
            typeof text === "string" ? text : ""
          )
          if (
            star < 0 ||
            slots.length !== sequence.length ||
            sequence[star] !== answer
          ) {
            errors.push(
              `${loc}: ordering slots or answer disagree with the prompt`
            )
          }
        }
      }
    })
  })
  return errors
}
