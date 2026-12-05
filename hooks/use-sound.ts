"use client"

import { useSyncExternalStore } from "react"
import { sounds } from "@/lib/sound"

/** Keeps the sound preference consistent across the home page and quizzes. */
export function useSoundEnabled() {
  return useSyncExternalStore(sounds.subscribe, sounds.isEnabled, () => true)
}
