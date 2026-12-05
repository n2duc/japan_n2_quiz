"use client"

import { useEffect, useState } from "react"
import { useLingui } from "@lingui/react"
import { uiMessages } from "@/lib/i18n/ui-messages"
import { PROGRESS_ERROR_EVENT } from "@/lib/storage"

export function ProgressSaveNotice() {
  const { _: t } = useLingui()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onError = () => setVisible(true)
    window.addEventListener(PROGRESS_ERROR_EVENT, onError)
    return () => window.removeEventListener(PROGRESS_ERROR_EVENT, onError)
  }, [])

  return visible ? (
    <div
      role="alert"
      className="fixed inset-x-4 top-2 z-[70] mx-auto flex max-w-lg items-center justify-between gap-3 rounded-lg border border-amber-400 bg-amber-50 px-4 py-2 text-sm text-amber-950 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100"
    >
      <span>{t(uiMessages.saveProgressError)}</span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="shrink-0 underline"
      >
        {t(uiMessages.close)}
      </button>
    </div>
  ) : null
}
