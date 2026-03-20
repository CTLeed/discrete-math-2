import { writable } from 'svelte/store'

const KEY = 'dm2_session'
const VERSION = 1

export function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (!s || s.version !== VERSION) return null
    return s
  } catch { return null }
}

const { subscribe, set } = writable(loadSession())
export const session = { subscribe }

export function saveSession(data) {
  const s = { version: VERSION, timestamp: Date.now(), ...data }
  localStorage.setItem(KEY, JSON.stringify(s))
  set(s)
}

export function clearSession() {
  localStorage.removeItem(KEY)
  set(null)
}
