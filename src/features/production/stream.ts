/**
 * The connection to `GET /production/events` (Server-Sent Events). The browser reconnects by itself when the server
 * ends a stream, which it does every few minutes. It gives up when a reconnect is refused (the access token has run
 * out, say); this then makes sure the session is usable again and opens a new stream.
 */
export const PRODUCTION_EVENTS_URL = '/api/1.0/production/events'

const FIRST_RETRY_MS = 2_000
const LAST_RETRY_MS = 60_000
/** `EventSource.CLOSED`: the browser will not try again. */
const CLOSED = 2

/** The part of an `EventSource` used here. */
export type EventStream = {
  readyState: number
  onopen: (() => void) | null
  onerror: (() => void) | null
  addEventListener: (type: string, listener: () => void) => void
  close: () => void
}

export type StreamHandlers = {
  open: () => EventStream
  /** The stream is up - the first time or again: read what may have been missed. */
  onOpen: () => void
  /** A run has built something. */
  onRun: () => void
  /** Called before a new stream is opened after a refusal: an ordinary call, which renews the session if needed. */
  recover: () => Promise<unknown>
}

/** Connects and stays connected until the function it returns is called. */
export function connectProductionStream({ open, onOpen, onRun, recover }: StreamHandlers) {
  let stream: EventStream | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let delay = FIRST_RETRY_MS
  let stopped = false

  const connect = () => {
    const next = open()
    stream = next
    next.onopen = () => {
      delay = FIRST_RETRY_MS
      onOpen()
    }
    next.addEventListener('production', onRun)
    next.onerror = () => {
      // Anything but CLOSED is the browser reconnecting on its own.
      if (stopped || next.readyState !== CLOSED) return
      next.close()
      retry()
    }
  }

  const retry = () => {
    timer = setTimeout(() => {
      void recover()
        .catch(() => undefined)
        .then(() => {
          if (!stopped) connect()
        })
    }, delay)
    delay = Math.min(delay * 2, LAST_RETRY_MS)
  }

  connect()

  return () => {
    stopped = true
    clearTimeout(timer)
    stream?.close()
  }
}
