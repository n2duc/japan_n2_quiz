"use client"

import React, { useState, useEffect, useEffectEvent, useRef } from "react"
import dynamic from "next/dynamic"
import { API_BASE } from "@/lib/api-config"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AiChat01Icon,
  Robot01Icon,
  SparklesIcon,
  Cancel01Icon,
  RotateRight01Icon,
  ArrowRight01Icon,
  Copy01Icon,
  CheckmarkCircle01Icon,
  BookOpen01Icon,
  Maximize01Icon,
  Minimize01Icon,
} from "@hugeicons/core-free-icons"
import {
  ChatMessage,
  ChatSourceItem,
  checkChatHealth,
  sendChatMessageStream,
} from "@/lib/chat-api"
import { useLingui } from "@lingui/react"
import { uiMessages } from "@/lib/i18n/ui-messages"
import { useQuiz } from "@/lib/quiz-context"
import { cn } from "@/lib/utils"

const FormattedContent = dynamic(() => import("./chat-formatted-content").then((mod) => mod.FormattedContent))

export function ChatBot() {
  const { _: t } = useLingui()
  const { isQuizActive } = useQuiz()

  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [isServerHealthy, setIsServerHealthy] = useState<boolean | null>(null)
  const [expandedSourceIndex, setExpandedSourceIndex] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const activeRequest = useRef<{ controller: AbortController; id: string } | null>(null)
  const retryLabel = t(uiMessages.retryChat)
  const sendLabel = t(uiMessages.sendChat)

  const suggestions = [
    t(uiMessages.askGrammarExample),
    t(uiMessages.askGrammarDifference),
    t(uiMessages.askReading),
  ]

  const cancelResponse = () => {
    const request = activeRequest.current
    if (!request) return
    activeRequest.current = null
    request.controller.abort()
    setIsStreaming(false)
    setMessages((prev) => prev.filter((message) => message.id !== request.id && message.id !== `u-${request.id}`))
  }

  const closeChat = () => {
    cancelResponse()
    setIsOpen(false)
  }

  const handleSendMessage = async (textToSend = input) => {
    const query = textToSend.trim()
    if (!query || activeRequest.current) return
    const id = crypto.getRandomValues(new Uint32Array(2)).join("-")
    const controller = new AbortController()
    activeRequest.current = { controller, id }
    const createdAt = Date.now()
    const history = messages.filter((message, i) =>
      !message.error && !message.isStreaming && !messages[i + 1]?.error
    ).map(({ role, content }) => ({ role, content }))
    setMessages((prev) => [...prev,
      { id: `u-${id}`, role: "user", content: query, createdAt },
      { id, role: "assistant", content: "", isStreaming: true, createdAt },
    ])
    setInput("")
    setIsStreaming(true)

    let accumulated = ""
    let sources: ChatSourceItem[] = []
    let frame: number | undefined
    const updateAssistant = (update: Partial<ChatMessage>) => {
      if (activeRequest.current?.id !== id) return
      setMessages((prev) => prev.map((entry) => entry.id === id ? { ...entry, ...update } : entry))
    }

    const clearFrame = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
    }

    await sendChatMessageStream(query, history, {
      onSources: (result) => { sources = result },
      onToken: (token) => {
        accumulated += token
        if (frame !== undefined) return
        frame = requestAnimationFrame(() => {
          frame = undefined
          updateAssistant({ content: accumulated })
        })
      },
      onComplete: (content) => updateAssistant({ content, sources, isStreaming: false }),
      onError: (error) => updateAssistant({
        content: t(uiMessages.chatConnectionError.id, { url: API_BASE, detail: error.message }),
        isStreaming: false,
        error: true,
      }),
    }, controller.signal)
    clearFrame()
    if (activeRequest.current?.id === id) {
      activeRequest.current = null
      setIsStreaming(false)
    }
  }

  const openFromQuiz = useEffectEvent((event: Event) => {
    const detail = (event as CustomEvent<{ prompt?: string; autoSend?: boolean }>).detail
    setIsOpen(true)
    if (detail?.prompt && detail.autoSend && !activeRequest.current) {
      void handleSendMessage(detail.prompt)
    } else if (detail?.prompt) {
      setInput(detail.prompt)
    }
  })

  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen) return
    if (isExpanded) setIsExpanded(false)
    else closeChat()
  })

  useEffect(() => {
    const listener = (event: Event) => openFromQuiz(event)
    const escape = (event: KeyboardEvent) => handleEscape(event)
    window.addEventListener("open-n2-ai-chat", listener)
    window.addEventListener("keydown", escape)
    return () => {
      window.removeEventListener("open-n2-ai-chat", listener)
      window.removeEventListener("keydown", escape)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const controller = new AbortController()
    const refresh = () => {
      if (document.visibilityState === "hidden") return
      void checkChatHealth(controller.signal).then((healthy) => {
        if (!controller.signal.aborted) setIsServerHealthy(healthy)
      })
    }
    refresh()
    const interval = setInterval(refresh, 30_000)
    inputRef.current?.focus()
    return () => {
      clearInterval(interval)
      controller.abort()
    }
  }, [isOpen])

  useEffect(() => () => {
    const request = activeRequest.current
    activeRequest.current = null
    request?.controller.abort()
  }, [])

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ block: "end" })
  }, [isOpen, messages])

  const handleClearHistory = () => {
    cancelResponse()
    setMessages([])
    setExpandedSourceIndex(null)
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId((current) => current === id ? null : current), 2000)
    } catch {
      // Text remains selectable when clipboard access is unavailable.
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return
    event.preventDefault()
    void handleSendMessage()
  }

  return (
    <>
      {/* Floating Action Button */}
      {!isQuizActive && !isOpen && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2.5 rounded-full border border-[#5368a4]/30 bg-gradient-to-r from-[#5368a4] to-[#687db8] px-4 py-3 text-white shadow-xl shadow-[#5368a4]/30 backdrop-blur-md transition-all duration-300 hover:scale-105 hover:shadow-[#5368a4]/50 active:scale-95"
          >
            <div className="relative flex items-center justify-center">
              <HugeiconsIcon icon={AiChat01Icon} size={22} />
              {isServerHealthy && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>
            <span className="text-sm font-semibold tracking-wide">
              {t(uiMessages.assistantName)}
            </span>
          </button>
        </div>
      )}

      {/* Backdrop overlay when expanded */}
      {isOpen && isExpanded && (
        <div
          onClick={() => setIsExpanded(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 dark:bg-black/60"
        />
      )}

      {/* Floating Chat Modal / Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-labelledby="chat-title"
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out",
            "dark:border-zinc-800/90 dark:bg-[#121420]/95",
            isExpanded
              ? "bottom-2 right-2 left-2 top-2 md:bottom-5 md:right-5 md:left-auto md:top-auto md:h-[min(880px,calc(100vh-40px))] md:w-[min(860px,calc(100vw-40px))]"
              : "bottom-3 right-3 left-3 top-20 md:bottom-5 md:right-5 md:left-auto md:top-auto md:h-[620px] md:w-[440px]"
          )}
        >
          {/* Header */}
          <div
            onDoubleClick={() => setIsExpanded((prev) => !prev)}
            className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-4 py-3.5 select-none dark:border-zinc-800/80 dark:from-[#161928] dark:via-[#121420] dark:to-[#161928]"
            title={
              t(uiMessages.resizeChatHint)
            }
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#5368a4] to-[#7388c4] text-white shadow-md shadow-[#5368a4]/30">
                <HugeiconsIcon icon={SparklesIcon} size={18} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 id="chat-title" className="text-sm font-bold text-slate-900 dark:text-white">
                    {t(uiMessages.chatTitle)}
                  </h3>
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isServerHealthy
                        ? "bg-emerald-500"
                        : isServerHealthy === false
                          ? "bg-rose-500"
                          : "bg-amber-400"
                    )}
                    title={
                      isServerHealthy
                        ? t(uiMessages.chatOnline)
                        : t(uiMessages.chatOffline)
                    }
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {t(uiMessages.chatSubtitle)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearHistory}
                title={t(uiMessages.clearChat)}
                disabled={messages.length === 0}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <HugeiconsIcon icon={RotateRight01Icon} size={16} />
              </button>
              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                title={
                  isExpanded
                    ? (t(uiMessages.collapseChat))
                    : (t(uiMessages.expandChat))
                }
                aria-label={isExpanded ? t(uiMessages.collapseChat) : t(uiMessages.expandChat)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <HugeiconsIcon
                  icon={isExpanded ? Minimize01Icon : Maximize01Icon}
                  size={16}
                />
              </button>
              <button
                onClick={closeChat}
                title={t(uiMessages.close)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={18} />
              </button>
            </div>
          </div>

          {/* Warning banner if backend is not detected */}
          {isServerHealthy === false && (
            <div className="bg-amber-500/10 px-3 py-1.5 text-center text-xs text-amber-600 dark:text-amber-400">
              ⚠️{" "}
              {t(uiMessages.chatUnavailable)}
            </div>
          )}

          {/* Messages Body */}
          <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center p-2">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5368a4]/10 text-[#5368a4] dark:bg-[#5368a4]/20 dark:text-[#889be0]">
                  <HugeiconsIcon icon={Robot01Icon} size={30} />
                </div>
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t(uiMessages.chatGreeting)}
                </h4>
                <p className="mt-1 max-w-[280px] text-xs text-slate-500 dark:text-zinc-400">
                  {t(uiMessages.chatHelp)}
                </p>

                {/* Suggestions */}
                <div
                  className={cn(
                    "mt-4 flex w-full flex-col gap-2",
                    isExpanded && "md:grid md:grid-cols-3 md:gap-3 md:max-w-3xl"
                  )}
                >
                  {suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(item)}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 text-left text-xs text-slate-700 transition hover:border-[#5368a4]/40 hover:bg-[#5368a4]/5 hover:text-[#5368a4] dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-[#5368a4]/60 dark:hover:bg-[#5368a4]/10"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end w-full">
                    <div
                      className={cn(
                        "rounded-2xl bg-gradient-to-r from-[#5368a4] to-[#637ab8] px-4 py-2.5 text-sm text-white shadow-xs",
                        isExpanded ? "max-w-[75%]" : "max-w-[85%]"
                      )}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3 w-full py-1.5">
                    <div className="flex-1 min-w-0 text-sm text-slate-800 dark:text-zinc-200">
                      {msg.content ? (
                        msg.isStreaming || msg.error
                          ? <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          : <FormattedContent text={msg.content} />
                      ) : msg.isStreaming ? (
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 py-1">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5368a4]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5368a4] [animation-delay:0.2s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5368a4] [animation-delay:0.4s]" />
                          <span className="ml-1 text-[11px]">
                            {t(uiMessages.chatSearching)}
                          </span>
                        </div>
                      ) : null}

                      {msg.error && (
                        <button type="button" className="mt-2 font-semibold text-[#5368a4] underline dark:text-indigo-300"
                          disabled={isStreaming}
                          onClick={() => {
                            const prompt = messages.find((item) => item.id === `u-${msg.id}`)?.content
                            if (prompt) void handleSendMessage(prompt)
                          }}>{retryLabel}</button>
                      )}
                      {/* Streaming cursor */}
                      {msg.isStreaming && msg.content && (
                        <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-[#5368a4]" />
                      )}

                      {/* Sources section */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2.5 border-t border-slate-100 pt-2 dark:border-zinc-800/60">
                          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                            <HugeiconsIcon icon={BookOpen01Icon} size={12} />
                            <span>{t(uiMessages.chatSources)}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {msg.sources.map((source, sIdx) => {
                              const key = `${msg.id}_${sIdx}`
                              const isExpanded = expandedSourceIndex === key
                              return (
                                <div key={sIdx} className="w-full">
                                  <button
                                    onClick={() =>
                                      setExpandedSourceIndex(
                                        isExpanded ? null : key
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 transition hover:bg-slate-200 dark:bg-zinc-800/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
                                  >
                                    <span>📄</span>
                                    <span
                                      className={cn(
                                        "truncate",
                                        isExpanded ? "max-w-[420px]" : "max-w-[220px]"
                                      )}
                                    >
                                      {source.file_name}
                                    </span>
                                    {source.page && (
                                      <span className="text-slate-400 dark:text-zinc-500">
                                        {t(uiMessages.sourcePage.id, { page: source.page })}
                                      </span>
                                    )}
                                  </button>

                                  {/* Snippet dropdown */}
                                  {isExpanded && (
                                    <div className="mt-1 rounded-md border border-slate-200/60 bg-slate-50/80 p-2 text-[11px] text-slate-600 dark:border-zinc-800/80 dark:bg-zinc-900/80 dark:text-zinc-300">
                                      <p className="font-mono whitespace-pre-wrap">
                                        {source.snippet}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Message actions (copy) */}
                      {msg.content && !msg.isStreaming && (
                        <div className="mt-2 flex items-center gap-1">
                          <button
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                          >
                            <HugeiconsIcon
                              icon={
                                copiedId === msg.id
                                  ? CheckmarkCircle01Icon
                                  : Copy01Icon
                              }
                              size={12}
                            />
                            <span>{copiedId === msg.id ? (t(uiMessages.copiedMessage)) : (t(uiMessages.copyMessage))}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              )
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="border-t border-slate-100 bg-white p-3 dark:border-zinc-800/80 dark:bg-[#121420]">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2 transition focus-within:border-[#5368a4] focus-within:ring-2 focus-within:ring-[#5368a4]/20 dark:border-zinc-800 dark:bg-zinc-900/60 dark:focus-within:border-[#5368a4]"
            >
              <textarea
                ref={inputRef}
                aria-label={t(uiMessages.chatQuestion)}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={
                  t(uiMessages.chatPlaceholder)
                }
                className={cn(
                  "min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-zinc-100 dark:placeholder:text-zinc-500",
                  isExpanded ? "max-h-36" : "max-h-24"
                )}
              />
              {isStreaming && <button type="button" onClick={cancelResponse}
                className="min-h-9 rounded-md px-2 text-xs font-semibold">{t(uiMessages.stopChat)}</button>}
              <button
                type="submit"
                aria-label={sendLabel}
                title={sendLabel}
                disabled={!input.trim() || isStreaming}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#5368a4] text-white transition hover:bg-[#435588] active:scale-95 disabled:pointer-events-none disabled:opacity-40"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
