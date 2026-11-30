import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { lastSeenRun, markRunSeen } from './seen'

function storage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

describe('the newest run a user has seen', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is nothing at first', () => {
    vi.stubGlobal('localStorage', storage())
    expect(lastSeenRun(101)).toBe(0)
  })

  it('is kept per user and never goes back', () => {
    vi.stubGlobal('localStorage', storage())

    markRunSeen(102, 8)
    markRunSeen(102, 5)

    expect(lastSeenRun(102)).toBe(8)
    expect(lastSeenRun(103)).toBe(0)
  })

  it('is written to the storage, so it survives a reload', () => {
    const store = storage()
    vi.stubGlobal('localStorage', store)

    markRunSeen(104, 12)

    expect(store.getItem('scm.production.seen.104')).toBe('12')
  })

  it('still works for the open page when the storage refuses', () => {
    const refuse = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse })

    markRunSeen(105, 3)

    expect(lastSeenRun(105)).toBe(3)
  })
})
