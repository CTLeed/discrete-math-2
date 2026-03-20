import { test, expect } from 'vitest'
import { evaluate } from '../../src/lib/math.js'

test('evaluate returns result as string', () => {
  expect(evaluate('2 + 3')).toBe('5')
})

test('evaluate returns error string for invalid expression', () => {
  const result = evaluate('not valid math !!!')
  expect(typeof result).toBe('string')
  expect(result.length).toBeGreaterThan(0)
})
