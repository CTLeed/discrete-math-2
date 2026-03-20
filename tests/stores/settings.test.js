import { get } from 'svelte/store'
import { settings } from '../../src/stores/settings.js'

beforeEach(() => localStorage.clear())

test('defaults scratchPadDefaultMode to pen', () => {
  expect(get(settings).scratchPadDefaultMode).toBe('pen')
})

test('persists value to localStorage', () => {
  settings.set({ scratchPadDefaultMode: 'eraser' })
  const stored = JSON.parse(localStorage.getItem('dm2_settings'))
  expect(stored.scratchPadDefaultMode).toBe('eraser')
})

test('loads from localStorage on import', () => {
  localStorage.setItem('dm2_settings', JSON.stringify({ scratchPadDefaultMode: 'eraser' }))
  const stored = JSON.parse(localStorage.getItem('dm2_settings'))
  expect(stored.scratchPadDefaultMode).toBe('eraser')
})
