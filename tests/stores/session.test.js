import { get } from 'svelte/store'
import { session, saveSession, clearSession, loadSession } from '../../src/stores/session.js'

beforeEach(() => {
  localStorage.clear()
  clearSession()
})

test('starts with no session', () => {
  expect(get(session)).toBeNull()
})

test('saveSession persists to localStorage', () => {
  saveSession({ topic: 'algorithms', mode: 'quiz', problemIndex: 2, stepIndex: 0, scratchPadStrokes: [] })
  const stored = JSON.parse(localStorage.getItem('dm2_session'))
  expect(stored.version).toBe(1)
  expect(stored.topic).toBe('algorithms')
})

test('loadSession returns null for wrong version', () => {
  localStorage.setItem('dm2_session', JSON.stringify({ version: 99, topic: 'algorithms' }))
  expect(loadSession()).toBeNull()
})

test('clearSession removes from localStorage', () => {
  saveSession({ topic: 'algorithms', mode: 'quiz', problemIndex: 0, stepIndex: 0, scratchPadStrokes: [] })
  clearSession()
  expect(localStorage.getItem('dm2_session')).toBeNull()
  expect(get(session)).toBeNull()
})
