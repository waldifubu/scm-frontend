import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { connectProductionStream, type EventStream } from './stream'

class FakeStream implements EventStream {
  readyState = 0
  closed = false
  onopen: (() => void) | null = null
  onerror: (() => void) | null = null
  private readonly listeners = new Map<string, () => void>()

  addEventListener(type: string, listener: () => void) {
    this.listeners.set(type, listener)
  }

  emit(type: string) {
    this.listeners.get(type)?.()
  }

  /** The browser giving up: what a refused connection looks like. */
  refuse() {
    this.readyState = 2
    this.onerror?.()
  }

  close() {
    this.closed = true
    this.readyState = 2
  }
}

function connected() {
  const streams: FakeStream[] = []
  const handlers = {
    open: () => {
      const stream = new FakeStream()
      streams.push(stream)
      return stream
    },
    onOpen: vi.fn(),
    onRun: vi.fn(),
    recover: vi.fn(() => Promise.resolve()),
  }
  const disconnect = connectProductionStream(handlers)
  return { streams, handlers, disconnect }
}

describe('the production stream', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('reports the opening and every production event', () => {
    const { streams, handlers } = connected()

    streams[0]!.onopen?.()
    streams[0]!.emit('production')
    streams[0]!.emit('production')

    expect(handlers.onOpen).toHaveBeenCalledTimes(1)
    expect(handlers.onRun).toHaveBeenCalledTimes(2)
  })

  it('leaves a stream alone that the browser is reconnecting itself', async () => {
    const { streams, handlers } = connected()

    streams[0]!.readyState = 0
    streams[0]!.onerror?.()
    await vi.advanceTimersByTimeAsync(120_000)

    expect(streams).toHaveLength(1)
    expect(handlers.recover).not.toHaveBeenCalled()
  })

  it('renews the session and opens a new stream after a refusal', async () => {
    const { streams, handlers } = connected()

    streams[0]!.refuse()
    await vi.advanceTimersByTimeAsync(2_000)

    expect(handlers.recover).toHaveBeenCalledTimes(1)
    expect(streams).toHaveLength(2)
    expect(streams[0]!.closed).toBe(true)
  })

  it('waits longer after each refusal in a row, and starts over once a stream opens', async () => {
    const { streams } = connected()

    streams[0]!.refuse()
    await vi.advanceTimersByTimeAsync(2_000)
    streams[1]!.refuse()
    await vi.advanceTimersByTimeAsync(3_999)
    expect(streams).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(streams).toHaveLength(3)

    streams[2]!.onopen?.()
    streams[2]!.refuse()
    await vi.advanceTimersByTimeAsync(2_000)
    expect(streams).toHaveLength(4)
  })

  it('opens a new stream even when the recovery fails', async () => {
    const { streams, handlers } = connected()
    handlers.recover.mockImplementation(() => Promise.reject(new Error('down')))

    streams[0]!.refuse()
    await vi.advanceTimersByTimeAsync(2_000)

    expect(streams).toHaveLength(2)
  })

  it('closes for good when disconnected, a pending retry included', async () => {
    const { streams, disconnect } = connected()

    streams[0]!.refuse()
    disconnect()
    await vi.advanceTimersByTimeAsync(120_000)

    expect(streams).toHaveLength(1)
    expect(streams[0]!.closed).toBe(true)
  })
})
