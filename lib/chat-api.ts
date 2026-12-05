import { API_BASE, requestSignal } from "./api-config.ts"

export interface ChatSourceItem {
  file_name: string
  page?: number | null
  snippet: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  sources?: ChatSourceItem[]
  isStreaming?: boolean
  error?: boolean
  createdAt: number
}

/** Checks the configured backend using a bounded, simple GET request. */
export async function checkChatHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/ping`, {
      signal: requestSignal(5_000, signal),
    })
    if (!response.ok) return false
    const data = await response.json()
    return data?.status === "healthy"
  } catch {
    return false
  }
}

export interface StreamChatCallbacks {
  onSources?: (sources: ChatSourceItem[]) => void
  onToken?: (token: string) => void
  onComplete?: (fullText: string) => void
  onError?: (err: Error) => void
}

function isSource(value: unknown): value is ChatSourceItem {
  if (!value || typeof value !== "object") return false
  const source = value as Partial<ChatSourceItem>
  return (
    typeof source.file_name === "string" &&
    typeof source.snippet === "string" &&
    (source.page == null || Number.isInteger(source.page))
  )
}

/** Consumes complete SSE events, maintaining parser state across network chunks. */
export async function sendChatMessageStream(
  message: string,
  history: { role: string; content: string }[],
  callbacks: StreamChatCallbacks,
  signal?: AbortSignal
): Promise<void> {
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined
  let fullText = ""
  try {
    const response = await fetch(`${API_BASE}/api/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ message, history }),
      signal: requestSignal(120_000, signal),
    })
    if (!response.ok || !response.body)
      throw new Error(`HTTP ${response.status}`)
    reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""
    let type = ""
    let data: string[] = []
    let finished = false

    while (!finished) {
      const { done, value } = await reader.read()
      if (done) {
        if (!buffer.endsWith("\r")) break
        buffer += "\n"
        finished = true
      } else {
        buffer += decoder.decode(value, { stream: true })
      }
      let cursor = 0
      for (const separator of buffer.matchAll(/\r\n|\n|\r(?!$)/g)) {
        const line = buffer.slice(cursor, separator.index)
        cursor = separator.index + separator[0].length
        if (!line) {
          if (data.length && ["token", "sources", "error"].includes(type)) {
            const payload: unknown = JSON.parse(data.join("\n"))
            if (type === "sources") {
              if (!Array.isArray(payload) || !payload.every(isSource))
                throw new Error("Invalid chat sources")
              callbacks.onSources?.(payload)
            } else {
              if (type === "error") {
                const message =
                  payload && typeof payload === "object" && "error" in payload
                    ? payload.error
                    : ""
                throw new Error(
                  typeof message === "string" && message
                    ? message
                    : "AI response failed"
                )
              }
              if (
                !payload ||
                typeof payload !== "object" ||
                !("token" in payload) ||
                typeof payload.token !== "string"
              ) {
                throw new Error("Invalid chat response token")
              }
              fullText += payload.token
              callbacks.onToken?.(payload.token)
            }
          }
          if (type === "done") {
            finished = true
            break
          }
          type = ""
          data = []
          continue
        }
        const colon = line.indexOf(":")
        const key = colon < 0 ? line : line.slice(0, colon)
        const text = colon < 0 ? "" : line.slice(colon + 1).replace(/^ /, "")
        if (key === "event") type = text
        else if (key === "data") data.push(text)
      }
      buffer = buffer.slice(cursor)
    }
    if (!fullText.trim()) throw new Error("AI returned an empty response")
  } catch (error) {
    callbacks.onError?.(
      error instanceof Error ? error : new Error(String(error))
    )
    return
  } finally {
    if (reader) {
      void reader.cancel().catch(() => {})
      reader.releaseLock()
    }
  }
  callbacks.onComplete?.(fullText)
}
