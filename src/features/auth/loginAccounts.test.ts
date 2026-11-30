import { describe, expect, it } from 'vite-plus/test'
import { showsLoginUsers } from './loginAccounts'

describe('showsLoginUsers', () => {
  it('is on for true only', () => {
    expect(showsLoginUsers('true')).toBe(true)
    expect(showsLoginUsers(' TRUE ')).toBe(true)
    expect(showsLoginUsers('false')).toBe(false)
    expect(showsLoginUsers('')).toBe(false)
    expect(showsLoginUsers('1')).toBe(false)
  })
})
