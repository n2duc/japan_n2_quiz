import assert from "node:assert/strict"
import test from "node:test"
import { setupI18n } from "@lingui/core"
import { messages as vi } from "../locales/vi/messages.ts"
import { messages as ja } from "../locales/ja/messages.ts"

test("the static locale catalogs contain the same message IDs", () => {
  assert.deepEqual(Object.keys(ja).sort(), Object.keys(vi).sort())
})

test("locale instances format review counts and quiz feedback independently", () => {
  const vietnamese = setupI18n({ locale: "vi", messages: { vi } })
  const japanese = setupI18n({ locale: "ja", messages: { ja } })
  const counts = { n: 3, skipped: 1 }

  assert.equal(japanese._("pdf.restored", counts), "3件を復元しました。無効な1件をスキップしました。")
  assert.equal(vietnamese._("pdf.restored", counts), "Đã khôi phục 3 đề. Bỏ qua 1 bản ghi không hợp lệ.")
  assert.equal(japanese._("ui.questionNumber", { number: 7 }), "第7問")
  assert.equal(vietnamese._("ui.questionNumber", { number: 7 }), "Câu 7")
})
