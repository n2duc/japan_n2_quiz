"use client"

import { useSyncExternalStore } from "react"
import {
  defaultProgress,
  getStoredProgress,
  subscribeProgress,
} from "@/lib/storage"

/** Reads progress across client navigation and browser tabs. */
export function useProgress() {
  return useSyncExternalStore(
    subscribeProgress,
    getStoredProgress,
    () => defaultProgress
  )
}
