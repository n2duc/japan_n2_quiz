import assert from "node:assert/strict"
import { test } from "node:test"
import { sendChatMessageStream } from "../lib/chat-api.ts"

test("SSE preserves event type and Japanese bytes across all chunk boundaries", async (context) => {
  const stream = new TextEncoder().encode(
    'event: token\r\ndata: {"token":"日本語"}\r\n\r\n'
  )
  context.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (const byte of stream) controller.enqueue(Uint8Array.of(byte))
            controller.close()
          },
        })
      )
  )
  const tokens: string[] = []
  let response = ""
  await sendChatMessageStream("test", [], {
    onToken: (token) => tokens.push(token),
    onComplete: (text) => {
      response = text
    },
    onError: (error) => assert.fail(error.message),
  })
  assert.deepEqual(tokens, ["日本語"])
  assert.equal(response, "日本語")
})

test("a stream error ends the response exactly once", async (context) => {
  context.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        'event: token\ndata: {"token":"part"}\n\nevent: error\ndata: {"error":"failed"}\n\n'
      )
  )
  const events: string[] = []
  await sendChatMessageStream("test", [], {
    onToken: (token) => events.push(token),
    onError: (error) => events.push(error.message),
    onComplete: () => events.push("complete"),
  })
  assert.deepEqual(events, ["part", "failed"])
})

test("canceling a chat response does not produce a completion", async (context) => {
  const cancel = new AbortController()
  context.mock.method(
    globalThis,
    "fetch",
    async (_url: string, request: RequestInit) => {
      return new Promise((_, reject) => {
        request.signal?.addEventListener(
          "abort",
          () => reject(request.signal?.reason),
          { once: true }
        )
        cancel.abort()
      })
    }
  )
  const events: string[] = []
  await sendChatMessageStream(
    "test",
    [],
    {
      onError: (error) => events.push(error.name),
      onComplete: () => events.push("complete"),
    },
    cancel.signal
  )
  assert.deepEqual(events, ["AbortError"])
})
