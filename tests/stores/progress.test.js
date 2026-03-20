import { get } from 'svelte/store'
import { progress, recordFlashcard, recordPractice, recordQuiz, resetTopic, resetAll } from '../../src/stores/progress.js'

beforeEach(() => {
  localStorage.clear()
  resetAll()
})

const TOPICS = ['algorithms','number-theory-cryptography','induction-recursion',
  'counting-advanced-counting','discrete-probability','modeling-computation']

test('initializes all topics with zero counts', () => {
  const p = get(progress)
  TOPICS.forEach(t => {
    expect(p[t].flashcards.seen).toBe(0)
    expect(p[t].flashcards.mastered).toBe(0)
    expect(p[t].practice.attempted).toBe(0)
    expect(p[t].quiz.attempts).toBe(0)
  })
})

test('recordFlashcard increments mastered on got-it', () => {
  recordFlashcard('algorithms', 0, true)
  expect(get(progress).algorithms.flashcards.mastered).toBe(1)
  expect(get(progress).algorithms.flashcards.seen).toBe(1)
})

test('recordFlashcard does not double-count same card', () => {
  recordFlashcard('algorithms', 0, true)
  recordFlashcard('algorithms', 0, true)
  expect(get(progress).algorithms.flashcards.seen).toBe(1)
})

test('recordPractice increments attempted', () => {
  recordPractice('algorithms')
  expect(get(progress).algorithms.practice.attempted).toBe(1)
})

test('recordQuiz updates best and last score', () => {
  recordQuiz('algorithms', 0.7)
  expect(get(progress).algorithms.quiz.lastScore).toBe(0.7)
  expect(get(progress).algorithms.quiz.bestScore).toBe(0.7)
  recordQuiz('algorithms', 0.5)
  expect(get(progress).algorithms.quiz.lastScore).toBe(0.5)
  expect(get(progress).algorithms.quiz.bestScore).toBe(0.7)
})

test('resetTopic zeroes a topic', () => {
  recordPractice('algorithms')
  resetTopic('algorithms')
  expect(get(progress).algorithms.practice.attempted).toBe(0)
})

test('resetAll zeroes all topics', () => {
  recordPractice('algorithms')
  recordPractice('number-theory-cryptography')
  resetAll()
  const p = get(progress)
  expect(p.algorithms.practice.attempted).toBe(0)
  expect(p['number-theory-cryptography'].practice.attempted).toBe(0)
})

test('recordPractice persists to localStorage', () => {
  recordPractice('algorithms')
  const stored = JSON.parse(localStorage.getItem('dm2_progress'))
  expect(stored.algorithms.practice.attempted).toBe(1)
})
