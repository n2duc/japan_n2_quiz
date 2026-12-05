"use client"

import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function FormattedContent({ text }: { text: string }) {
  return (
    <div className="text-sm leading-relaxed text-slate-800 dark:text-zinc-200">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-3.5 mb-1.5 text-base font-bold text-slate-900 first:mt-0 dark:text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-3 mb-1.5 text-sm font-bold text-slate-900 first:mt-0 dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-2.5 mb-1 text-sm font-semibold text-[#5368a4] first:mt-0 dark:text-[#9bb0f0]">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-2 mb-1 text-xs font-semibold text-slate-800 first:mt-0 dark:text-zinc-200">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-2 leading-relaxed last:mb-0">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900 dark:text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="text-slate-700 italic dark:text-zinc-300">
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="mb-2.5 list-disc space-y-1 pl-4 last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-2.5 list-decimal space-y-1 pl-4 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed marker:text-[#5368a4] dark:marker:text-[#889be0]">
              {children}
            </li>
          ),
          hr: () => (
            <hr className="my-3 border-t border-slate-200 dark:border-zinc-800" />
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2 border-l-2 border-[#5368a4] pl-3 text-slate-600 italic dark:text-zinc-400">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => {
            const isInline = !className
            if (isInline) {
              return (
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-[#5368a4] dark:bg-zinc-800 dark:text-[#9bb0f0]">
                  {children}
                </code>
              )
            }
            return (
              <code className="block overflow-x-auto rounded-lg bg-slate-100 p-2.5 font-mono text-xs text-slate-800 dark:bg-zinc-900 dark:text-zinc-200">
                {children}
              </code>
            )
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}
