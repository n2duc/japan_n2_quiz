/** Base URL baked into the static web and desktop builds. */
export const API_BASE = (
  process.env.NEXT_PUBLIC_CHAT_API_URL?.trim() || "http://localhost:8000"
).replace(/\/+$/, "")

/** Combines user cancellation with a deadline that covers headers and the body. */
export function requestSignal(
  timeout: number,
  signal?: AbortSignal
): AbortSignal {
  const deadline = AbortSignal.timeout(timeout)
  return signal ? AbortSignal.any([signal, deadline]) : deadline
}
