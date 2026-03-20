import { writable } from 'svelte/store'

const KEY = 'dm2_settings'
const DEFAULTS = { scratchPadDefaultMode: 'pen' }

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) } }
  catch { return DEFAULTS }
}

function createSettings() {
  const { subscribe, set, update } = writable(load())
  return {
    subscribe,
    set(v) { localStorage.setItem(KEY, JSON.stringify(v)); set(v) },
    update(fn) { update(v => { const n = fn(v); localStorage.setItem(KEY, JSON.stringify(n)); return n }) }
  }
}

export const settings = createSettings()
