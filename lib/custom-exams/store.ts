import type { Chapter } from "../types.ts"
import { validateChapter } from "../chapter-validation.mjs"
import {
  getStoredProgress,
  mergeRestoredProgress,
  parseChapterProgress,
  remapChapterProgress,
  selectChapterProgress,
  type ChapterProgress,
} from "../storage.ts"

export interface CustomExamRecord {
  chapter: Chapter
  warnings: string[]
  createdAt: number
  updatedAt: number
}

type StoredExam = CustomExamRecord & { pendingProgress?: ChapterProgress }

interface BackupEntry {
  exam: CustomExamRecord
  progress: ChapterProgress
}

const DB_NAME = "n2_custom_exams"
const STORE = "exams"
const DEVICE_KEY = "n2_device_id"
const BACKUP_VERSION = 2
const EXAM_ID = /^custom-[a-z\d_-]{1,80}$/i

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"))
      return
    }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () =>
      req.result.createObjectStore(STORE, { keyPath: "chapter.chapter_id" })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(new Error("IndexedDB upgrade blocked"))
  })
}

async function transaction<T>(
  mode: IDBTransactionMode,
  prepare: (store: IDBObjectStore, complete: (value: T) => void) => void
): Promise<T> {
  const db = await openDb()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"))
      try {
        prepare(tx.objectStore(STORE), (value) => {
          result = value
        })
      } catch (error) {
        tx.abort()
        reject(error)
      }
    })
  } finally {
    db.close()
  }
}

function run<T>(
  mode: IDBTransactionMode,
  prepare: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return transaction(mode, (store, complete) => {
    const request = prepare(store)
    request.onsuccess = () => complete(request.result)
  })
}

function date(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : Date.now()
}

function parseRecord(input: unknown): CustomExamRecord | null {
  if (!input || typeof input !== "object") return null
  const record = input as Partial<CustomExamRecord>
  const chapter = record.chapter
  if (
    !chapter ||
    typeof chapter.chapter_id !== "string" ||
    !EXAM_ID.test(chapter.chapter_id) ||
    validateChapter(chapter).length
  )
    return null
  if (
    record.warnings !== undefined &&
    (!Array.isArray(record.warnings) ||
      !record.warnings.every((warning) => typeof warning === "string"))
  )
    return null
  return {
    chapter,
    warnings: record.warnings ?? [],
    createdAt: date(record.createdAt),
    updatedAt: date(record.updatedAt),
  }
}

async function applyPendingProgress(exams: StoredExam[]) {
  const pending = exams.filter((exam) => Boolean(exam.pendingProgress))
  if (
    !pending.length ||
    !mergeRestoredProgress(
      pending.flatMap((exam) => exam.pendingProgress ?? [])
    )
  )
    return
  await transaction<void>("readwrite", (store, complete) => {
    for (const exam of pending) {
      const request = store.get(exam.chapter.chapter_id)
      request.onsuccess = () => {
        const latest = request.result as StoredExam | undefined
        if (latest?.pendingProgress) {
          const clean = { ...latest }
          delete clean.pendingProgress
          store.put(clean)
        }
      }
    }
    complete()
  })
}

/** Lists validated exams, ordered by creation time. */
export async function listCustomExams(): Promise<CustomExamRecord[]> {
  const all = await run<StoredExam[]>("readonly", (store) => store.getAll())
  await applyPendingProgress(all)
  return all
    .flatMap((record) => parseRecord(record) ?? [])
    .sort((a, b) => b.createdAt - a.createdAt)
}

/** Looks up a single exam and applies any progress included with its restore. */
export async function getCustomExam(
  id: string
): Promise<CustomExamRecord | undefined> {
  const record = await run<StoredExam | undefined>("readonly", (store) =>
    store.get(id)
  )
  if (!record) return undefined
  await applyPendingProgress([record])
  return parseRecord(record) ?? undefined
}

/** Writes a validated exam and resolves after IndexedDB commits the write. */
export async function saveCustomExam(record: CustomExamRecord): Promise<void> {
  if (!parseRecord(record)) throw new Error("Invalid exam record")
  await transaction<void>("readwrite", (store, complete) => {
    const request = store.get(record.chapter.chapter_id)
    request.onsuccess = () => {
      const existing = request.result as StoredExam | undefined
      store.put(
        existing?.pendingProgress
          ? { ...record, pendingProgress: existing.pendingProgress }
          : record
      )
    }
    complete()
  })
}

/** Deletes an exam after the transaction commits. */
export async function deleteCustomExam(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id))
}

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  )
}

/** Returns the identifier sent to the configured import API. */
export function getDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_KEY)
    if (existing) return existing
    const id = randomId()
    localStorage.setItem(DEVICE_KEY, id)
    return id
  } catch {
    return "anonymous"
  }
}

/** Creates a unique exam identifier without requiring the UUID secure-context API. */
export function makeExamId(): string {
  return `custom-${randomId()}`
}

/** Exports exams and their progress in the versioned backup format. */
export async function exportAllExams(): Promise<string> {
  const exams = await listCustomExams()
  const progress = getStoredProgress()
  const entries: BackupEntry[] = exams.map((exam) => ({
    exam,
    progress: selectChapterProgress(progress, exam.chapter.chapter_id),
  }))
  return JSON.stringify({ version: BACKUP_VERSION, entries })
}

/** Restores valid records together, retaining existing exams and their keys. */
export async function importExamsFromJson(
  text: string
): Promise<{ imported: number; skipped: number }> {
  const parsed: unknown = JSON.parse(text)
  const legacy = Array.isArray(parsed)
  const envelope =
    parsed && typeof parsed === "object"
      ? (parsed as { version?: unknown; entries?: unknown })
      : {}
  const entries: unknown[] = legacy
    ? parsed
    : envelope.version === BACKUP_VERSION && Array.isArray(envelope.entries)
      ? envelope.entries
      : (() => {
          throw new Error("Unsupported backup format")
        })()

  const valid = entries.flatMap((item) => {
    const entry =
      item && typeof item === "object" ? (item as Partial<BackupEntry>) : {}
    const exam = parseRecord(legacy ? item : entry.exam)
    return exam
      ? [
          {
            exam,
            progress: legacy ? undefined : parseChapterProgress(entry.progress),
          },
        ]
      : []
  })
  const restored = await transaction<StoredExam[]>(
    "readwrite",
    (store, complete) => {
      const request = store.getAllKeys()
      request.onsuccess = () => {
        const ids = new Set(request.result.map(String))
        const records: StoredExam[] = valid.map(({ exam, progress }) => {
          const from = String(exam.chapter.chapter_id)
          let id = from
          while (ids.has(id)) id = makeExamId()
          ids.add(id)
          const record: StoredExam = {
            ...exam,
            chapter: { ...exam.chapter, chapter_id: id },
            updatedAt: Date.now(),
            ...(progress && {
              pendingProgress: remapChapterProgress(progress, from, id),
            }),
          }
          store.add(record)
          return record
        })
        complete(records)
      }
    }
  )
  await applyPendingProgress(restored)
  return {
    imported: restored.length,
    skipped: entries.length - restored.length,
  }
}
