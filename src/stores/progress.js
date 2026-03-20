import { writable } from 'svelte/store'

const KEY = 'dm2_progress'
const TOPIC_SLUGS = ['algorithms','number-theory-cryptography','induction-recursion',
  'counting-advanced-counting','discrete-probability','modeling-computation']

function emptyTopic() {
  return {
    flashcards: { seen: 0, mastered: 0, total: 0, seenIds: [] },
    practice: { attempted: 0 },
    quiz: { bestScore: null, lastScore: null, attempts: 0 }
  }
}

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY)) || {}
    const result = {}
    TOPIC_SLUGS.forEach(t => { result[t] = { ...emptyTopic(), ...stored[t] } })
    return result
  } catch { return Object.fromEntries(TOPIC_SLUGS.map(t => [t, emptyTopic()])) }
}

function save(v) { localStorage.setItem(KEY, JSON.stringify(v)) }

const { subscribe, update } = writable(load())

function mut(fn) { update(v => { fn(v); save(v); return v }) }

export const progress = { subscribe, update: (fn) => mut(fn) }

export function recordFlashcard(topic, cardIndex, gotIt) {
  mut(p => {
    const f = p[topic].flashcards
    if (!f.seenIds) f.seenIds = []
    if (!f.seenIds.includes(cardIndex)) {
      f.seenIds.push(cardIndex)
      f.seen = f.seenIds.length
    }
    if (gotIt) f.mastered = Math.min(f.mastered + 1, f.seen)
  })
}

export function recordPractice(topic) {
  mut(p => { p[topic].practice.attempted++ })
}

export function recordQuiz(topic, score) {
  mut(p => {
    const q = p[topic].quiz
    q.lastScore = score
    q.bestScore = q.bestScore === null ? score : Math.max(q.bestScore, score)
    q.attempts++
  })
}

export function resetTopic(topic) {
  mut(p => { p[topic] = emptyTopic() })
}

export function resetAll() {
  mut(p => { TOPIC_SLUGS.forEach(t => { p[t] = emptyTopic() }) })
}
