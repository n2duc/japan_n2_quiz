/** Identifies the marked slot in a sentence-ordering exercise. */
export function getOrderingSlots(text) {
  const slots = [...text.matchAll(/_{2,}|＿{2,}|★/gu)]
  return { slots, star: slots.findIndex((slot) => slot[0] === "★") }
}

/** Reconstructs the sentence while preserving text outside and between its slots. */
export function buildOrderedSentence(text, options, sequence) {
  const { slots, star } = getOrderingSlots(text)
  if (star < 0 || slots.length !== sequence.length) return null
  let offset = 0
  const parts = slots.map((slot, index) => {
    const start = slot.index
    const part = {
      before: text.slice(offset, start),
      text: options[String(sequence[index])] ?? "",
      isStar: index === star,
    }
    offset = start + slot[0].length
    return part
  })
  return { parts, after: text.slice(offset) }
}

const numberedBlank =
  /(?:[\[【〖]\s*(\d+)(?:[-−‐]([a-z]))?\s*[\]】〗]|[（(]\s*(\d+)(?:[-−‐]([a-z]))?\s*[）)]|(?<!\S)([1-9])(?=\s))/giu

/** Splits a passage into text and numbered blanks, including compound labels. */
export function splitPassage(text) {
  const parts = []
  let offset = 0
  for (const match of text.matchAll(numberedBlank)) {
    const number = Number(match[1] ?? match[3] ?? match[5])
    const suffix = match[2] ?? match[4]
    if (match.index > offset)
      parts.push({ text: text.slice(offset, match.index), number: null })
    parts.push({
      text: suffix ? `${number}-${suffix}` : String(number),
      number,
    })
    offset = match.index + match[0].length
  }
  if (offset < text.length)
    parts.push({ text: text.slice(offset), number: null })
  return parts
}

/** Removes presentation tags and replaces blanks with a soundable marker. */
export function speechText(text) {
  return text
    .replace(/<\/?u>/giu, "")
    .replace(/(?:_{2,}|＿{2,}|★)(?:\s*(?:_{2,}|＿{2,}|★))*/gu, "なになに")
    .replace(/[（(]\s*[）)]|\[\s*\d+(?:[-−‐][a-z])?\s*\]/giu, "なになに")
}

/** Makes Japanese full-width characters and markup comparable in search. */
export function normalizeSearch(text) {
  return text
    .replace(/<\/?u>/giu, "")
    .normalize("NFKC")
    .toLowerCase()
    .trim()
}
