import { describe, expect, it } from 'vite-plus/test'
import { pageSelection, togglePage } from './pageSelection'

describe('the box in the head of the requests table', () => {
  it('says none, some or all of the page', () => {
    expect(pageSelection([], [1, 2])).toBe('none')
    expect(pageSelection([9], [1, 2])).toBe('none')
    expect(pageSelection([2], [1, 2])).toBe('some')
    expect(pageSelection([2, 1, 9], [1, 2])).toBe('all')
  })

  it('says none for a page with nothing to tick', () => {
    expect(pageSelection([1], [])).toBe('none')
  })

  it('ticks the whole page, each row once', () => {
    expect(togglePage([], [1, 2])).toEqual([1, 2])
    expect(togglePage([2], [1, 2])).toEqual([2, 1])
  })

  it('unticks the page when all of it is ticked', () => {
    expect(togglePage([1, 2], [1, 2])).toEqual([])
  })

  it('keeps what was chosen on other pages, ticking and unticking', () => {
    expect(togglePage([9], [1, 2])).toEqual([9, 1, 2])
    expect(togglePage([9, 1, 2], [1, 2])).toEqual([9])
  })
})
