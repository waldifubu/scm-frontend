import { useSyncExternalStore } from 'react'

/**
 * The newest production run a user has looked at, remembered in this browser only. Storage may be unavailable
 * (private window, blocked site data); the value then lasts as long as the page does.
 */
const memory = new Map<number, number>()
const listeners = new Set<() => void>()

const key = (userId: number) => `scm.production.seen.${userId}`

export function lastSeenRun(userId: number): number {
  const held = memory.get(userId) ?? 0
  try {
    const stored = Number(localStorage.getItem(key(userId)))
    return Number.isFinite(stored) ? Math.max(stored, held) : held
  } catch {
    return held
  }
}

/** Remembers `runId` as looked at. An older run never takes the mark back. */
export function markRunSeen(userId: number, runId: number): void {
  if (runId <= lastSeenRun(userId)) return
  memory.set(userId, runId)
  try {
    localStorage.setItem(key(userId), String(runId))
  } catch {
    // Kept in memory above.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Another tab of the same browser marking a run as seen.
  globalThis.addEventListener?.('storage', listener)
  return () => {
    listeners.delete(listener)
    globalThis.removeEventListener?.('storage', listener)
  }
}

export function useLastSeenRun(userId: number): number {
  return useSyncExternalStore(subscribe, () => lastSeenRun(userId))
}
