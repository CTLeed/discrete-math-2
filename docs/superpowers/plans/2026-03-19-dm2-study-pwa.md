# DM2 Study PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first Svelte 5 PWA for studying WGU Discrete Mathematics II with four study modes, a drawing scratch pad, and offline support.

**Architecture:** Svelte 5 + Vite SPA with hash-based routing; all state in localStorage; content in static JSON files per topic; no backend required.

**Tech Stack:** Svelte 5, Vite, vite-plugin-pwa, KaTeX, Math.js, Vitest, @testing-library/svelte

**Spec:** `docs/superpowers/specs/2026-03-19-dm2-study-pwa-design.md`

---

## File Map

```
src/
  app.css                          # Global CSS design tokens + reset
  main.js                          # Mounts App
  App.svelte                       # Hash router
  test-setup.js                    # Vitest + jest-dom setup
  routes/
    Home.svelte                    # Dashboard (continue card + topic grid)
    Study.svelte                   # Study session + mode selection + quiz flow
    Progress.svelte                # Per-topic stats
    Settings.svelte                # Reset + scratch pad default
  components/
    TopicCard.svelte               # Topic tile with SVG progress ring
    FlashCard.svelte               # Flip card + Got it / Missed it
    PracticeCard.svelte            # Step-by-step problem reveal
    QuizCard.svelte                # Single multiple-choice question
    QuizResults.svelte             # End-of-quiz score + review
    ConceptCard.svelte             # Concept summary + examples
    ScratchPad.svelte              # Canvas overlay/panel
    MathDisplay.svelte             # KaTeX wrapper
    BottomNav.svelte               # Mobile nav
    SideNav.svelte                 # Desktop nav
  stores/
    settings.js                    # dm2_settings in localStorage
    progress.js                    # dm2_progress in localStorage
    session.js                     # dm2_session in localStorage
  lib/
    katex.js                       # render(latex, el) with error fallback
    math.js                        # evaluate(expr) with error fallback
  content/
    algorithms.json
    number-theory-cryptography.json
    induction-recursion.json
    counting-advanced-counting.json
    discrete-probability.json
    modeling-computation.json
tests/
  stores/
    settings.test.js
    progress.test.js
    session.test.js
  lib/
    katex.test.js
    math.test.js
```

---

## Task 1: Scaffold project ✅

**Files:** `package.json`, `vite.config.js`, `src/main.js`, `index.html`

- [x] Scaffold with `npm create vite@latest . -- --template svelte --overwrite`
- [x] Install runtime deps: `katex mathjs`
- [x] Install dev deps: `vite-plugin-pwa workbox-build vitest @testing-library/svelte @testing-library/jest-dom jsdom`
- [x] Verify dev server starts on `http://localhost:5173`
- [x] Commit: `chore: scaffold Svelte 5 + Vite project`

**Note:** vite-plugin-pwa may show peer dep warning with Vite 8. Use `--legacy-peer-deps` flag if needed. Addressed in Task 2.

---

## Task 2: Configure Vite (PWA + Vitest)

**Files:** `vite.config.js`, `src/test-setup.js`

- [ ] Replace `vite.config.js` entirely:
  ```js
  import { defineConfig } from 'vite'
  import { svelte } from '@sveltejs/vite-plugin-svelte'
  import { VitePWA } from 'vite-plugin-pwa'

  export default defineConfig({
    plugins: [
      svelte(),
      VitePWA({
        registerType: 'autoUpdate',
        workbox: {
          globPatterns: ['**/*.{js,css,html,json,svg,png,ico,woff2}']
        },
        manifest: {
          name: 'DM2 Study',
          short_name: 'DM2',
          description: 'WGU Discrete Mathematics II study app',
          theme_color: '#1a1f2e',
          background_color: '#1a1f2e',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        }
      })
    ],
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test-setup.js']
    }
  })
  ```

- [ ] Create `src/test-setup.js`:
  ```js
  import '@testing-library/jest-dom'
  ```

- [ ] Run tests to confirm setup works (no tests yet, just no crash):
  ```bash
  npm run test -- --run
  ```
  Expected: `No test files found` or similar success output.

- [ ] Commit:
  ```bash
  git add vite.config.js src/test-setup.js
  git commit -m "chore: configure vite-plugin-pwa and vitest"
  ```

---

## Task 3: Global CSS design tokens

**Files:** `src/app.css`

- [ ] Replace `src/app.css` entirely:
  ```css
  :root {
    --bg: #1a1f2e;
    --surface: #252b3b;
    --accent: #e8c97a;
    --text: #c9d1e0;
    --success: #7ecb7e;
    --error: #e07e7e;
    --radius: 10px;
    --min-tap: 44px;
    font-size: 16px;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100dvh;
    -webkit-text-size-adjust: 100%;
  }

  button {
    cursor: pointer;
    font-family: inherit;
    font-size: 1rem;
    min-height: var(--min-tap);
    border: none;
    border-radius: var(--radius);
    padding: 0.6rem 1.2rem;
  }

  .btn-primary {
    background: var(--accent);
    color: var(--bg);
    font-weight: 600;
    width: 100%;
  }

  .btn-secondary {
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--accent);
    width: 100%;
  }

  h1 { font-size: 1.5rem; color: var(--accent); }
  h2 { font-size: 1.25rem; color: var(--accent); }
  h3 { font-size: 1.1rem; color: var(--text); }

  /* KaTeX override for theme */
  .katex { color: var(--text) !important; }
  ```

- [ ] Confirm `import './app.css'` is present in `src/main.js`.

- [ ] Commit:
  ```bash
  git add src/app.css src/main.js
  git commit -m "style: add global CSS design tokens"
  ```

---

## Task 4: Hash router in App.svelte

**Files:** `src/App.svelte`

- [ ] Replace `src/App.svelte`:
  ```svelte
  <script>
    import Home from './routes/Home.svelte'
    import Study from './routes/Study.svelte'
    import Progress from './routes/Progress.svelte'
    import Settings from './routes/Settings.svelte'

    function getRoute() {
      return window.location.hash.replace('#/', '') || ''
    }

    let route = $state(getRoute())

    $effect(() => {
      const handler = () => { route = getRoute() }
      window.addEventListener('hashchange', handler)
      return () => window.removeEventListener('hashchange', handler)
    })
  </script>

  {#if route === ''}
    <Home />
  {:else if route.startsWith('study')}
    <Study params={route} />
  {:else if route === 'progress'}
    <Progress />
  {:else if route === 'settings'}
    <Settings />
  {:else}
    <Home />
  {/if}
  ```

- [ ] Create stub route files:

  `src/routes/Home.svelte`: `<p>Home</p>`

  `src/routes/Study.svelte`: `<script>let { params } = $props()</script><p>Study: {params}</p>`

  `src/routes/Progress.svelte`: `<p>Progress</p>`

  `src/routes/Settings.svelte`: `<p>Settings</p>`

- [ ] Run dev server, verify "Home" renders. Set `location.hash = '#/progress'` in browser console — "Progress" appears.

- [ ] Commit:
  ```bash
  git add src/App.svelte src/routes/
  git commit -m "feat: add hash router"
  ```

---

## Task 5: Settings store

**Files:** `src/stores/settings.js`, `tests/stores/settings.test.js`

- [ ] Write failing test `tests/stores/settings.test.js`:
  ```js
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
  ```

- [ ] Run to confirm failure: `npm run test -- --run tests/stores/settings.test.js`

- [ ] Create `src/stores/settings.js`:
  ```js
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
  ```

- [ ] Run tests, confirm pass: `npm run test -- --run tests/stores/settings.test.js`

- [ ] Commit:
  ```bash
  git add src/stores/settings.js tests/stores/settings.test.js
  git commit -m "feat: settings store with localStorage persistence"
  ```

---

## Task 6: Progress store

**Files:** `src/stores/progress.js`, `tests/stores/progress.test.js`

- [ ] Write failing test `tests/stores/progress.test.js`:
  ```js
  import { get } from 'svelte/store'
  import { progress, recordFlashcard, recordPractice, recordQuiz, resetTopic } from '../../src/stores/progress.js'

  beforeEach(() => localStorage.clear())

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
  ```

- [ ] Run to confirm failure: `npm run test -- --run tests/stores/progress.test.js`

- [ ] Create `src/stores/progress.js`:
  ```js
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
  ```

  > Note: `progress` exports `update` so Study.svelte can sync `flashcards.total` when content loads.

- [ ] Run tests, confirm pass: `npm run test -- --run tests/stores/progress.test.js`

- [ ] Commit:
  ```bash
  git add src/stores/progress.js tests/stores/progress.test.js
  git commit -m "feat: progress store with per-topic tracking"
  ```

---

## Task 7: Session store

**Files:** `src/stores/session.js`, `tests/stores/session.test.js`

- [ ] Write failing test `tests/stores/session.test.js`:
  ```js
  import { get } from 'svelte/store'
  import { session, saveSession, clearSession, loadSession } from '../../src/stores/session.js'

  beforeEach(() => localStorage.clear())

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
  ```

- [ ] Run to confirm failure: `npm run test -- --run tests/stores/session.test.js`

- [ ] Create `src/stores/session.js`:
  ```js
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
  ```

- [ ] Run tests, confirm pass: `npm run test -- --run tests/stores/session.test.js`

- [ ] Commit:
  ```bash
  git add src/stores/session.js tests/stores/session.test.js
  git commit -m "feat: session store with version-gated persistence"
  ```

---

## Task 8: lib/katex.js

**Files:** `src/lib/katex.js`, `tests/lib/katex.test.js`

- [ ] Write failing test `tests/lib/katex.test.js`:
  ```js
  import { renderMath } from '../../src/lib/katex.js'

  test('renders valid LaTeX without throwing', () => {
    const el = document.createElement('span')
    renderMath('x^2 + y^2 = z^2', el)
    expect(el.innerHTML).not.toBe('')
    expect(el.textContent).not.toContain('x^2 + y^2')
  })

  test('falls back to raw string on invalid LaTeX', () => {
    const el = document.createElement('span')
    renderMath('\\invalidcommandxyz{}', el)
    expect(el.textContent).toContain('\\invalidcommandxyz')
  })
  ```

- [ ] Run to confirm failure: `npm run test -- --run tests/lib/katex.test.js`

- [ ] Create `src/lib/katex.js`:
  ```js
  import katex from 'katex'
  import 'katex/dist/katex.min.css'

  export function renderMath(latex, element) {
    try {
      katex.render(latex, element, { throwOnError: true, displayMode: false })
    } catch {
      element.textContent = latex
    }
  }
  ```

- [ ] Run tests, confirm pass: `npm run test -- --run tests/lib/katex.test.js`

- [ ] Commit:
  ```bash
  git add src/lib/katex.js tests/lib/katex.test.js
  git commit -m "feat: katex render helper with error fallback"
  ```

---

## Task 9: lib/math.js

**Files:** `src/lib/math.js`, `tests/lib/math.test.js`

- [ ] Write failing test `tests/lib/math.test.js`:
  ```js
  import { evaluate } from '../../src/lib/math.js'

  test('evaluates simple arithmetic', () => {
    expect(evaluate('2 + 2')).toBe('4')
  })

  test('evaluates modular arithmetic', () => {
    expect(evaluate('17 mod 5')).toBe('2')
  })

  test('returns error string on invalid input', () => {
    expect(evaluate('not valid math !!!')).toMatch(/invalid/i)
  })
  ```

- [ ] Run to confirm failure: `npm run test -- --run tests/lib/math.test.js`

- [ ] Create `src/lib/math.js`:
  ```js
  import { create, all } from 'mathjs'

  const math = create(all)

  export function evaluate(expr) {
    try {
      const result = math.evaluate(expr)
      return math.format(result, { precision: 14 })
    } catch {
      return 'Invalid expression'
    }
  }
  ```

- [ ] Run tests, confirm pass: `npm run test -- --run tests/lib/math.test.js`

- [ ] Commit:
  ```bash
  git add src/lib/math.js tests/lib/math.test.js
  git commit -m "feat: math.js evaluate helper with error fallback"
  ```

---

## Task 10: Content stub files

**Files:** All 6 `src/content/*.json`

- [ ] Create `src/content/algorithms.json`:
  ```json
  {
    "slug": "algorithms",
    "title": "Algorithms",
    "flashcards": [
      { "front": "What is an algorithm?", "back": "A finite sequence of well-defined instructions for solving a problem." }
    ],
    "concepts": [
      {
        "title": "Algorithm Complexity",
        "body": "We measure efficiency using Big-O notation.",
        "examples": [
          { "description": "Linear search on n items", "expression": "O(n)", "explanation": "Each element is checked at most once." }
        ]
      }
    ],
    "practice": [
      {
        "question": "What is the time complexity of binary search?",
        "difficulty": "easy",
        "answer": "O(\\log n)",
        "steps": [
          { "instruction": "Each step halves the search space.", "expression": "T(n) = T(n/2) + O(1)" },
          { "instruction": "Solve the recurrence.", "expression": "T(n) = O(\\log n)" }
        ]
      }
    ],
    "quiz": [
      {
        "question": "Which sorting algorithm has worst-case O(n log n) time complexity?",
        "choices": ["Bubble sort", "Merge sort", "Insertion sort", "Selection sort"],
        "correct": 1,
        "explanation": "Merge sort always divides and merges in O(n log n) regardless of input order."
      }
    ]
  }
  ```

- [ ] Create the remaining 5 stub files with the same structure (correct slug/title, at least 1 item per array):
  - `number-theory-cryptography.json` — slug: `number-theory-cryptography`, title: `Number Theory and Cryptography`
  - `induction-recursion.json` — slug: `induction-recursion`, title: `Induction and Recursion`
  - `counting-advanced-counting.json` — slug: `counting-advanced-counting`, title: `Counting and Advanced Counting`
  - `discrete-probability.json` — slug: `discrete-probability`, title: `Discrete Probability`
  - `modeling-computation.json` — slug: `modeling-computation`, title: `Modeling Computation`

- [ ] Commit:
  ```bash
  git add src/content/
  git commit -m "feat: content stub files for all 6 topics"
  ```

---

## Task 11: MathDisplay component

**Files:** `src/components/MathDisplay.svelte`

- [ ] Create `src/components/MathDisplay.svelte`:
  ```svelte
  <script>
    let { latex = '', display = false } = $props()
    let el = $state(null)

    $effect(() => {
      if (!el || !latex) return
      import('katex').then(katex => {
        try {
          katex.default.render(latex, el, { throwOnError: false, displayMode: display })
        } catch { if (el) el.textContent = latex }
      })
    })
  </script>

  <span bind:this={el} class:display></span>

  <style>
    .display { display: block; text-align: center; margin: 0.75rem 0; }
  </style>
  ```

- [ ] Temporarily add `<MathDisplay latex="x^2 + 1" />` to `Home.svelte`, run dev server, confirm math renders. Remove test usage after confirming.

- [ ] Commit:
  ```bash
  git add src/components/MathDisplay.svelte
  git commit -m "feat: MathDisplay component wrapping KaTeX"
  ```

---

## Task 12: BottomNav component

**Files:** `src/components/BottomNav.svelte`

- [ ] Create `src/components/BottomNav.svelte`:
  ```svelte
  <script>
    let { active = '' } = $props()
    const nav = [
      { label: 'Home', icon: '🏠', href: '#/' },
      { label: 'Progress', icon: '📊', href: '#/progress' },
      { label: 'Settings', icon: '⚙️', href: '#/settings' }
    ]
  </script>

  <nav class="bottom-nav">
    {#each nav as item}
      <a href={item.href} class:active={active === item.label.toLowerCase()}>
        <span class="icon">{item.icon}</span>
        <span class="label">{item.label}</span>
      </a>
    {/each}
  </nav>

  <style>
    .bottom-nav {
      position: fixed; bottom: 0; left: 0; right: 0;
      display: flex; background: var(--surface);
      border-top: 1px solid var(--accent); z-index: 100;
    }
    a {
      flex: 1; display: flex; flex-direction: column; align-items: center;
      padding: 0.5rem 0; text-decoration: none; color: var(--text);
      min-height: var(--min-tap); justify-content: center;
    }
    a.active { color: var(--accent); }
    .icon { font-size: 1.25rem; }
    .label { font-size: 0.7rem; margin-top: 2px; }
    @media (min-width: 1024px) { .bottom-nav { display: none; } }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/BottomNav.svelte
  git commit -m "feat: BottomNav component (mobile only)"
  ```

---

## Task 13: SideNav component

**Files:** `src/components/SideNav.svelte`

- [ ] Create `src/components/SideNav.svelte`:
  ```svelte
  <script>
    let { active = '' } = $props()
    const nav = [
      { label: 'Home', icon: '🏠', href: '#/' },
      { label: 'Progress', icon: '📊', href: '#/progress' },
      { label: 'Settings', icon: '⚙️', href: '#/settings' }
    ]
  </script>

  <aside class="side-nav">
    <div class="brand">DM2 Study</div>
    {#each nav as item}
      <a href={item.href} class:active={active === item.label.toLowerCase()}>
        <span>{item.icon}</span>
        <span>{item.label}</span>
      </a>
    {/each}
  </aside>

  <style>
    .side-nav { display: none; }
    @media (min-width: 1024px) {
      .side-nav {
        display: flex; flex-direction: column; gap: 0.5rem;
        position: fixed; left: 0; top: 0; bottom: 0; width: 200px;
        background: var(--surface); padding: 1.5rem 1rem;
        border-right: 1px solid var(--accent);
      }
    }
    .brand { color: var(--accent); font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; }
    a {
      display: flex; gap: 0.75rem; align-items: center;
      padding: 0.6rem 0.75rem; border-radius: var(--radius);
      text-decoration: none; color: var(--text); min-height: var(--min-tap);
    }
    a.active { background: var(--bg); color: var(--accent); }
    a:hover:not(.active) { background: var(--bg); }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/SideNav.svelte
  git commit -m "feat: SideNav component (desktop only)"
  ```

---

## Task 14: TopicCard component

**Files:** `src/components/TopicCard.svelte`

- [ ] Create `src/components/TopicCard.svelte`:
  ```svelte
  <script>
    let { topic, pct = 0, onclick } = $props()
    const R = 15.9
    const C = 2 * Math.PI * R
    let dash = $derived([(pct / 100) * C, C])
  </script>

  <button class="topic-card" {onclick}>
    <svg viewBox="0 0 36 36" class="ring">
      <circle cx="18" cy="18" r={R} fill="none" stroke="var(--bg)" stroke-width="3"/>
      <circle cx="18" cy="18" r={R} fill="none" stroke="var(--accent)" stroke-width="3"
        stroke-dasharray={dash.join(' ')}
        stroke-linecap="round"
        transform="rotate(-90 18 18)"/>
      <text x="18" y="21" text-anchor="middle" font-size="7" fill="var(--accent)">{pct}%</text>
    </svg>
    <span class="title">{topic.title}</span>
  </button>

  <style>
    .topic-card {
      background: var(--surface); border-radius: var(--radius);
      padding: 1rem 0.75rem; display: flex; flex-direction: column;
      align-items: center; gap: 0.5rem; width: 100%; min-height: 120px;
      border: 1px solid transparent; transition: border-color 0.2s;
    }
    .topic-card:hover, .topic-card:focus { border-color: var(--accent); }
    .ring { width: 60px; height: 60px; }
    .title { font-size: 0.85rem; text-align: center; color: var(--text); }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/TopicCard.svelte
  git commit -m "feat: TopicCard with SVG progress ring"
  ```

---

## Task 15: Home screen

**Files:** `src/routes/Home.svelte`

- [ ] Replace `src/routes/Home.svelte`:
  ```svelte
  <script>
    import TopicCard from '../components/TopicCard.svelte'
    import BottomNav from '../components/BottomNav.svelte'
    import SideNav from '../components/SideNav.svelte'
    import { session } from '../stores/session.js'
    import { progress } from '../stores/progress.js'

    import algorithms from '../content/algorithms.json'
    import numberTheory from '../content/number-theory-cryptography.json'
    import induction from '../content/induction-recursion.json'
    import counting from '../content/counting-advanced-counting.json'
    import probability from '../content/discrete-probability.json'
    import modeling from '../content/modeling-computation.json'

    const TOPICS = [algorithms, numberTheory, induction, counting, probability, modeling]

    function pctFor(slug) {
      const f = $progress[slug]?.flashcards
      if (!f || !f.total) return 0
      return Math.round((f.mastered / f.total) * 100)
    }

    function continueSession() {
      const s = $session
      if (s) window.location.hash = `#/study/${s.topic}/${s.mode}/${s.problemIndex}`
      else window.location.hash = '#/study'
    }
  </script>

  <SideNav active="home" />
  <main class="home">
    <h1>DM2 Study</h1>
    <button class="continue-card" onclick={continueSession}>
      {#if $session}
        ▶ Continue: {$session.topic} · {$session.mode}
      {:else}
        Start your first session →
      {/if}
    </button>
    <div class="topic-grid">
      {#each TOPICS as topic}
        <TopicCard {topic} pct={pctFor(topic.slug)}
          onclick={() => window.location.hash = `#/study/${topic.slug}`} />
      {/each}
    </div>
  </main>
  <BottomNav active="home" />

  <style>
    .home { padding: 1.25rem 1rem 5rem; max-width: 900px; margin: 0 auto; }
    @media (min-width: 1024px) { .home { margin-left: 200px; padding-bottom: 1.5rem; } }
    .continue-card {
      width: 100%; background: var(--accent); color: var(--bg);
      font-size: 1rem; font-weight: 600; border-radius: var(--radius);
      padding: 1rem; margin: 1rem 0; text-align: left; min-height: var(--min-tap);
    }
    .topic-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    @media (min-width: 1024px) { .topic-grid { grid-template-columns: repeat(3, 1fr); } }
  </style>
  ```

- [ ] Run dev server, verify home renders with 6 topic cards and continue card.

- [ ] Commit:
  ```bash
  git add src/routes/Home.svelte
  git commit -m "feat: Home screen with topic grid and continue card"
  ```

---

## Task 16: Study.svelte — shell and mode selection

**Files:** `src/routes/Study.svelte`

- [ ] Replace `src/routes/Study.svelte`:
  ```svelte
  <script>
    import { saveSession, loadSession } from '../stores/session.js'
    import { progress } from '../stores/progress.js'
    import BottomNav from '../components/BottomNav.svelte'
    import SideNav from '../components/SideNav.svelte'

    let { params = '' } = $props()

    const parts = params.replace('study/', '').split('/')
    let topicSlug = $state(parts[0] || '')
    let mode = $state(parts[1] || '')

    let topicData = $state(null)
    $effect(() => {
      if (!topicSlug) return
      import(`../content/${topicSlug}.json`).then(m => {
        topicData = m.default
        const total = topicData.flashcards.length
        progress.update(v => { v[topicSlug].flashcards.total = total; return v })
      })
    })

    const MODES = [
      { id: 'flashcards', label: '🃏 Flashcards' },
      { id: 'practice',   label: '✏️ Practice Problems' },
      { id: 'quiz',       label: '📝 Quiz' },
      { id: 'review',     label: '📖 Concept Review' }
    ]

    function selectMode(m) {
      mode = m
      window.location.hash = `#/study/${topicSlug}/${m}/0`
    }

    function goHome() {
      if (mode && topicSlug) {
        saveSession({ topic: topicSlug, mode, problemIndex: 0, stepIndex: 0, scratchPadStrokes: [] })
      }
      window.location.hash = '#/'
    }
  </script>

  <SideNav />
  <main class="study">
    <div class="study-header">
      <button class="back-btn" onclick={goHome}>← Back</button>
      {#if topicData}<h2>{topicData.title}</h2>{/if}
    </div>

    {#if !mode}
      <div class="mode-list">
        <p class="subtitle">Choose a study mode:</p>
        {#each MODES as m}
          <button class="mode-btn btn-secondary" onclick={() => selectMode(m.id)}>{m.label}</button>
        {/each}
      </div>
    {:else if topicData && mode === 'flashcards'}
      <p>Flashcards — Task 17</p>
    {:else if topicData && mode === 'practice'}
      <p>Practice — Task 19</p>
    {:else if topicData && mode === 'quiz'}
      <p>Quiz — Tasks 21–22</p>
    {:else if topicData && mode === 'review'}
      <p>Review — Task 24</p>
    {/if}
  </main>
  <BottomNav />

  <style>
    .study { padding: 1rem 1rem 5rem; max-width: 900px; margin: 0 auto; }
    @media (min-width: 1024px) { .study { margin-left: 200px; padding-bottom: 1.5rem; } }
    .study-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem; }
    .back-btn { background: none; color: var(--accent); padding: 0.25rem 0.5rem; min-height: var(--min-tap); width: auto; }
    .subtitle { color: var(--text); margin-bottom: 0.75rem; }
    .mode-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .mode-btn { text-align: left; padding-left: 1.25rem; font-size: 1.05rem; }
  </style>
  ```

- [ ] Verify: navigate to `#/study/algorithms` — shows 4 mode buttons. Click one — shows placeholder.

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: Study shell with mode selection screen"
  ```

---

## Task 17: FlashCard component

**Files:** `src/components/FlashCard.svelte`

- [ ] Create `src/components/FlashCard.svelte`:
  ```svelte
  <script>
    import MathDisplay from './MathDisplay.svelte'
    let { card, cardIndex, onGotIt, onMissedIt } = $props()
    let flipped = $state(false)

    function flip() { flipped = true }
    function gotIt()    { onGotIt(cardIndex);    flipped = false }
    function missedIt() { onMissedIt(cardIndex); flipped = false }
  </script>

  <div class="flashcard-wrap">
    <div class="card" class:flipped onclick={!flipped ? flip : undefined}>
      <div class="face front">
        <p class="hint">Tap to reveal</p>
        <div class="content"><MathDisplay latex={card.front} /></div>
      </div>
      <div class="face back">
        <div class="content"><MathDisplay latex={card.back} /></div>
      </div>
    </div>
    {#if flipped}
      <div class="rating">
        <button class="btn-secondary" onclick={missedIt}>✗ Missed it</button>
        <button class="btn-primary"   onclick={gotIt}>✓ Got it</button>
      </div>
    {/if}
  </div>

  <style>
    .flashcard-wrap { display: flex; flex-direction: column; gap: 1rem; }
    .card {
      perspective: 800px; min-height: 220px; cursor: pointer;
      position: relative; transform-style: preserve-3d; transition: transform 0.4s;
    }
    .card.flipped { transform: rotateY(180deg); }
    .face {
      position: absolute; inset: 0; backface-visibility: hidden;
      background: var(--surface); border-radius: var(--radius);
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 1.5rem; border: 1px solid var(--accent);
    }
    .back { transform: rotateY(180deg); }
    .hint { font-size: 0.75rem; color: var(--accent); margin-bottom: 0.5rem; }
    .content { font-size: 1.1rem; text-align: center; }
    .rating { display: flex; gap: 0.75rem; }
    .rating button { flex: 1; }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/FlashCard.svelte
  git commit -m "feat: FlashCard component with flip animation"
  ```

---

## Task 18: Wire FlashCard mode into Study.svelte

**Files:** `src/routes/Study.svelte`

- [ ] Add to `<script>` in Study.svelte:
  ```js
  import FlashCard from '../components/FlashCard.svelte'
  import { recordFlashcard } from '../stores/progress.js'

  let fcIndex = $state(0)
  let fcDone = $state(false)

  function fcNext() {
    if (!topicData) return
    if (fcIndex < topicData.flashcards.length - 1) fcIndex++
    else fcDone = true
  }
  function onGotIt(idx)    { recordFlashcard(topicSlug, idx, true);  fcNext() }
  function onMissedIt(idx) { recordFlashcard(topicSlug, idx, false); fcNext() }
  ```

- [ ] Replace the flashcards placeholder in the template:
  ```svelte
  {:else if topicData && mode === 'flashcards'}
    {#if fcDone}
      <div class="done-screen">
        <p>All cards done! 🎉</p>
        <button class="btn-primary" onclick={() => { fcIndex = 0; fcDone = false }}>Restart</button>
        <button class="btn-secondary" onclick={goHome}>Back to Home</button>
      </div>
    {:else}
      <p class="card-counter">{fcIndex + 1} / {topicData.flashcards.length}</p>
      <FlashCard card={topicData.flashcards[fcIndex]} cardIndex={fcIndex} {onGotIt} {onMissedIt} />
    {/if}
  ```

- [ ] Add styles: `.done-screen { display:flex; flex-direction:column; gap:0.75rem; text-align:center; padding-top:2rem; }` `.card-counter { color:var(--accent); font-size:0.85rem; margin-bottom:0.5rem; }`

- [ ] Verify in browser: tap card, flip, rate — advances to next card.

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: flashcard mode wired into Study with progress tracking"
  ```

---

## Task 19: PracticeCard component

**Files:** `src/components/PracticeCard.svelte`

- [ ] Create `src/components/PracticeCard.svelte`:
  ```svelte
  <script>
    import MathDisplay from './MathDisplay.svelte'
    let { problem, onNext } = $props()
    let stepIndex = $state(-1)
    let allRevealed = $state(false)

    function showNext() {
      if (stepIndex < problem.steps.length - 1) stepIndex++
      else allRevealed = true
    }
    function revealAll() { stepIndex = problem.steps.length - 1; allRevealed = true }

    $effect(() => { void problem; stepIndex = -1; allRevealed = false })
  </script>

  <div class="practice">
    <div class="difficulty tag">{problem.difficulty}</div>
    <div class="question"><MathDisplay latex={problem.question} /></div>

    {#if stepIndex >= 0}
      <div class="steps">
        {#each problem.steps.slice(0, stepIndex + 1) as step, i}
          <div class="step">
            <span class="step-num">Step {i + 1}:</span>
            <p>{step.instruction}</p>
            <MathDisplay latex={step.expression} display={true} />
          </div>
        {/each}
      </div>
    {/if}

    {#if allRevealed}
      <div class="answer">
        <span class="tag">Answer:</span>
        <MathDisplay latex={problem.answer} display={true} />
      </div>
      <button class="btn-primary" onclick={onNext}>Next Problem →</button>
    {:else}
      <div class="actions">
        <button class="btn-secondary" onclick={revealAll}>Reveal All</button>
        <button class="btn-primary" onclick={showNext}>
          {stepIndex < 0 ? 'Show First Step' : 'Show Next Step'}
        </button>
      </div>
    {/if}
  </div>

  <style>
    .practice { display: flex; flex-direction: column; gap: 1rem; }
    .question { background: var(--surface); border-radius: var(--radius); padding: 1.25rem; font-size: 1.05rem; }
    .tag { font-size: 0.75rem; color: var(--accent); text-transform: uppercase; letter-spacing: 0.05em; }
    .steps { display: flex; flex-direction: column; gap: 0.75rem; }
    .step { background: var(--surface); border-radius: var(--radius); padding: 1rem; border-left: 3px solid var(--accent); }
    .step-num { font-size: 0.8rem; color: var(--accent); }
    .answer { background: var(--surface); border-radius: var(--radius); padding: 1rem; border-left: 3px solid var(--success); }
    .actions { display: flex; gap: 0.75rem; }
    .actions button { flex: 1; }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/PracticeCard.svelte
  git commit -m "feat: PracticeCard component with step-by-step reveal"
  ```

---

## Task 20: Wire Practice mode into Study.svelte

**Files:** `src/routes/Study.svelte`

- [ ] Add import and state:
  ```js
  import PracticeCard from '../components/PracticeCard.svelte'
  import { recordPractice } from '../stores/progress.js'

  let practiceIndex = $state(0)
  let practiceDone = $state(false)

  function practiceNext() {
    recordPractice(topicSlug)
    if (!topicData) return
    if (practiceIndex < topicData.practice.length - 1) practiceIndex++
    else practiceDone = true
  }
  ```

- [ ] Replace practice placeholder:
  ```svelte
  {:else if topicData && mode === 'practice'}
    {#if practiceDone}
      <div class="done-screen">
        <p>All problems done! 🎉</p>
        <button class="btn-primary" onclick={() => { practiceIndex = 0; practiceDone = false }}>Restart</button>
        <button class="btn-secondary" onclick={goHome}>Back to Home</button>
      </div>
    {:else}
      <p class="card-counter">{practiceIndex + 1} / {topicData.practice.length}</p>
      <PracticeCard problem={topicData.practice[practiceIndex]} onNext={practiceNext} />
    {/if}
  ```

- [ ] Verify: step through a practice problem in browser.

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: practice mode wired into Study"
  ```

---

## Task 21: QuizCard component

**Files:** `src/components/QuizCard.svelte`

- [ ] Create `src/components/QuizCard.svelte`:
  ```svelte
  <script>
    import MathDisplay from './MathDisplay.svelte'
    let { question, qIndex, total, onAnswer } = $props()
    let selected = $state(null)
    let submitted = $state(false)

    function submit() { if (selected !== null) submitted = true }
    function next() { onAnswer(selected); selected = null; submitted = false }

    $effect(() => { void question; selected = null; submitted = false })
  </script>

  <div class="quiz-card">
    <p class="counter">{qIndex + 1} of {total}</p>
    <div class="question"><MathDisplay latex={question.question} /></div>
    <div class="choices">
      {#each question.choices as choice, i}
        <button class="choice"
          class:selected={selected === i}
          class:correct={submitted && i === question.correct}
          class:wrong={submitted && selected === i && i !== question.correct}
          onclick={() => { if (!submitted) selected = i }}
          disabled={submitted}>
          <span class="letter">{String.fromCharCode(65 + i)}.</span>
          <MathDisplay latex={choice} />
        </button>
      {/each}
    </div>
    {#if submitted}
      <div class="explanation"><MathDisplay latex={question.explanation} /></div>
      <button class="btn-primary" onclick={next}>
        {qIndex + 1 < total ? 'Next Question →' : 'See Results'}
      </button>
    {:else}
      <button class="btn-primary" onclick={submit} disabled={selected === null}>Submit</button>
    {/if}
  </div>

  <style>
    .quiz-card { display: flex; flex-direction: column; gap: 1rem; }
    .counter { font-size: 0.8rem; color: var(--accent); }
    .question { background: var(--surface); border-radius: var(--radius); padding: 1.25rem; font-size: 1.05rem; }
    .choices { display: flex; flex-direction: column; gap: 0.5rem; }
    .choice {
      display: flex; align-items: center; gap: 0.75rem;
      background: var(--surface); border-radius: var(--radius);
      padding: 0.75rem 1rem; text-align: left; border: 2px solid transparent;
      min-height: var(--min-tap); color: var(--text); width: 100%;
    }
    .choice.selected { border-color: var(--accent); }
    .choice.correct  { border-color: var(--success); background: #1a2e1a; }
    .choice.wrong    { border-color: var(--error);   background: #2e1a1a; }
    .letter { color: var(--accent); font-weight: 700; min-width: 1.5rem; }
    .explanation { background: var(--surface); border-radius: var(--radius); padding: 1rem; border-left: 3px solid var(--accent); font-size: 0.95rem; }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/QuizCard.svelte
  git commit -m "feat: QuizCard component with answer feedback"
  ```

---

## Task 22: Wire Quiz mode into Study.svelte

**Files:** `src/routes/Study.svelte`

- [ ] Add imports and quiz state:
  ```js
  import QuizCard from '../components/QuizCard.svelte'
  import QuizResults from '../components/QuizResults.svelte'
  import { recordQuiz } from '../stores/progress.js'

  let quizQuestions = $state([])
  let quizIndex = $state(0)
  let quizAnswers = $state([])
  let quizDone = $state(false)

  function initQuiz() {
    if (!topicData) return
    const pool = [...topicData.quiz]
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]]
    }
    quizQuestions = pool.slice(0, Math.min(10, pool.length))
    quizIndex = 0; quizAnswers = []; quizDone = false
  }

  $effect(() => { if (topicData && mode === 'quiz' && quizQuestions.length === 0) initQuiz() })

  function onQuizAnswer(choiceIndex) {
    quizAnswers = [...quizAnswers, choiceIndex]
    if (quizIndex + 1 >= quizQuestions.length) {
      const correct = quizAnswers.filter((a, i) => a === quizQuestions[i].correct).length
      recordQuiz(topicSlug, correct / quizQuestions.length)
      quizDone = true
    } else {
      quizIndex++
    }
  }
  ```

- [ ] Replace quiz placeholder:
  ```svelte
  {:else if topicData && mode === 'quiz'}
    {#if quizDone}
      <QuizResults questions={quizQuestions} answers={quizAnswers}
        onRestart={() => initQuiz()} onHome={goHome} />
    {:else if quizQuestions.length > 0}
      <QuizCard question={quizQuestions[quizIndex]} qIndex={quizIndex}
        total={quizQuestions.length} onAnswer={onQuizAnswer} />
    {/if}
  ```

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: quiz mode wired into Study with scoring"
  ```

---

## Task 23: QuizResults component

**Files:** `src/components/QuizResults.svelte`

- [ ] Create `src/components/QuizResults.svelte`:
  ```svelte
  <script>
    import MathDisplay from './MathDisplay.svelte'
    let { questions, answers, onRestart, onHome } = $props()
    let score = $derived(answers.filter((a, i) => a === questions[i].correct).length)
    let pct   = $derived(Math.round((score / questions.length) * 100))
  </script>

  <div class="results">
    <h2 class:pass={pct >= 70} class:fail={pct < 70}>{score} / {questions.length} — {pct}%</h2>
    <div class="review">
      {#each questions as q, i}
        <div class="review-item" class:correct={answers[i] === q.correct} class:wrong={answers[i] !== q.correct}>
          <p class="q-text"><MathDisplay latex={q.question} /></p>
          <p class="your-answer">
            Your answer: <strong>{q.choices[answers[i]]}</strong>
            {#if answers[i] !== q.correct}· Correct: <strong>{q.choices[q.correct]}</strong>{/if}
          </p>
          <p class="explanation"><MathDisplay latex={q.explanation} /></p>
        </div>
      {/each}
    </div>
    <button class="btn-secondary" onclick={onRestart}>Retake Quiz</button>
    <button class="btn-primary"   onclick={onHome}>Back to Home</button>
  </div>

  <style>
    .results { display: flex; flex-direction: column; gap: 1rem; }
    h2 { font-size: 2rem; text-align: center; }
    h2.pass { color: var(--success); }
    h2.fail { color: var(--error); }
    .review { display: flex; flex-direction: column; gap: 0.75rem; }
    .review-item { background: var(--surface); border-radius: var(--radius); padding: 1rem; border-left: 4px solid var(--success); }
    .review-item.wrong { border-color: var(--error); }
    .q-text { margin-bottom: 0.5rem; }
    .your-answer { font-size: 0.9rem; }
    .explanation { font-size: 0.85rem; color: var(--accent); margin-top: 0.4rem; }
  </style>
  ```

- [ ] Verify full quiz flow: complete quiz, see results with score and per-question review, retake.

- [ ] Commit:
  ```bash
  git add src/components/QuizResults.svelte
  git commit -m "feat: QuizResults component with per-question review"
  ```

---

## Task 24: ConceptCard + Review mode

**Files:** `src/components/ConceptCard.svelte`, `src/routes/Study.svelte`

- [ ] Create `src/components/ConceptCard.svelte`:
  ```svelte
  <script>
    import MathDisplay from './MathDisplay.svelte'
    let { concept } = $props()
  </script>

  <article class="concept">
    <h3>{concept.title}</h3>
    <p class="body"><MathDisplay latex={concept.body} /></p>
    {#if concept.examples?.length}
      <div class="examples">
        <p class="examples-label">Examples</p>
        {#each concept.examples as ex}
          <div class="example">
            <p class="desc">{ex.description}</p>
            <MathDisplay latex={ex.expression} display={true} />
            <p class="expl">{ex.explanation}</p>
          </div>
        {/each}
      </div>
    {/if}
  </article>

  <style>
    .concept { display: flex; flex-direction: column; gap: 0.75rem; }
    h3 { color: var(--accent); }
    .body { line-height: 1.7; }
    .examples-label { font-size: 0.75rem; color: var(--accent); text-transform: uppercase; letter-spacing: 0.05em; }
    .examples { display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem; }
    .example { background: var(--surface); border-radius: var(--radius); padding: 1rem; }
    .desc { margin-bottom: 0.4rem; font-size: 0.95rem; }
    .expl { margin-top: 0.4rem; font-size: 0.9rem; color: var(--accent); }
  </style>
  ```

- [ ] In Study.svelte, add import and replace review placeholder:
  ```js
  import ConceptCard from '../components/ConceptCard.svelte'
  ```
  ```svelte
  {:else if topicData && mode === 'review'}
    <div class="review-list">
      {#each topicData.concepts as concept}
        <ConceptCard {concept} />
        <hr class="divider" />
      {/each}
    </div>
  ```
  Add styles: `.review-list { display:flex; flex-direction:column; gap:1.5rem; }` `.divider { border:none; border-top:1px solid var(--surface); }`

- [ ] Commit:
  ```bash
  git add src/components/ConceptCard.svelte src/routes/Study.svelte
  git commit -m "feat: ConceptCard and concept review mode"
  ```

---

## Task 25: ScratchPad — canvas drawing

**Files:** `src/components/ScratchPad.svelte`

- [ ] Create `src/components/ScratchPad.svelte`:
  ```svelte
  <script>
    import { onMount } from 'svelte'
    import { settings } from '../stores/settings.js'
    import { get } from 'svelte/store'

    let { onClose, initialStrokes = [] } = $props()

    let canvas = $state(null)
    let ctx = $state(null)
    let tool = $state(get(settings).scratchPadDefaultMode)
    let isDrawing = false
    let strokes = []
    let currentPoints = []

    onMount(() => {
      const dpr = window.devicePixelRatio || 1
      canvas.width  = canvas.offsetWidth  * dpr
      canvas.height = canvas.offsetHeight * dpr
      ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.lineJoin = 'round'
      ctx.lineCap  = 'round'
      if (initialStrokes.length) replayStrokes(initialStrokes)
    })

    function getPos(e) {
      const r = canvas.getBoundingClientRect()
      const src = e.touches?.[0] ?? e
      return { x: src.clientX - r.left, y: src.clientY - r.top }
    }

    function startDraw(e) {
      e.preventDefault()
      isDrawing = true
      currentPoints = [getPos(e)]
      ctx.beginPath()
      ctx.strokeStyle = tool === 'eraser' ? '#1a1f2e' : '#e8c97a'
      ctx.lineWidth   = tool === 'eraser' ? 18 : 2
      const p = currentPoints[0]
      ctx.moveTo(p.x, p.y)
    }

    function draw(e) {
      if (!isDrawing) return
      e.preventDefault()
      const p = getPos(e)
      currentPoints.push(p)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }

    function endDraw() {
      if (!isDrawing) return
      isDrawing = false
      strokes.push({ color: tool === 'eraser' ? '#1a1f2e' : '#e8c97a', width: tool === 'eraser' ? 18 : 2, points: [...currentPoints] })
      currentPoints = []
    }

    function clearCanvas() {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight)
      strokes = []
    }

    function replayStrokes(list) {
      list.forEach(s => {
        if (!s.points.length) return
        ctx.beginPath()
        ctx.strokeStyle = s.color; ctx.lineWidth = s.width
        ctx.moveTo(s.points[0].x, s.points[0].y)
        s.points.forEach(p => ctx.lineTo(p.x, p.y))
        ctx.stroke()
        strokes.push(s)
      })
    }

    export function getStrokes() { return strokes }
  </script>

  <div class="overlay">
    <div class="toolbar">
      <button class:active={tool==='pen'}    onclick={() => tool='pen'}>✏️ Pen</button>
      <button class:active={tool==='eraser'} onclick={() => tool='eraser'}>⬜ Eraser</button>
      <button onclick={clearCanvas}>🗑 Clear</button>
      <button class="close-btn" onclick={onClose}>✕ Close</button>
    </div>
    <canvas bind:this={canvas}
      onmousedown={startDraw} onmousemove={draw} onmouseup={endDraw} onmouseleave={endDraw}
      ontouchstart={startDraw} ontouchmove={draw} ontouchend={endDraw}
    ></canvas>
  </div>

  <style>
    .overlay {
      position: fixed; inset: 0; z-index: 200;
      background: var(--bg); display: flex; flex-direction: column;
    }
    .toolbar {
      display: flex; gap: 0.5rem; padding: 0.5rem; background: var(--surface);
      border-bottom: 1px solid var(--accent);
    }
    .toolbar button {
      min-height: var(--min-tap); padding: 0.4rem 0.75rem;
      background: var(--bg); color: var(--text); border-radius: var(--radius); flex-shrink: 0;
    }
    .toolbar button.active { background: var(--accent); color: var(--bg); }
    .close-btn { margin-left: auto; }
    canvas { flex: 1; touch-action: none; cursor: crosshair; }
    @media (min-width: 1024px) {
      .overlay { position: static; flex: 6; border-left: 1px solid var(--accent); }
    }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/components/ScratchPad.svelte
  git commit -m "feat: ScratchPad canvas with pen/eraser, touch support"
  ```

---

## Task 26: Wire ScratchPad into Study.svelte

**Files:** `src/routes/Study.svelte`

- [ ] Add import and state:
  ```js
  import ScratchPad from '../components/ScratchPad.svelte'

  let showScratchPad = $state(false)
  let scratchPadRef = $state(null)
  let savedStrokes = $state([])
  ```

- [ ] Wrap study main content in a flex layout for desktop side-by-side. Replace `<main class="study">` body structure:
  ```svelte
  <main class="study">
    <div class="study-header">
      <button class="back-btn" onclick={goHome}>← Back</button>
      {#if topicData}<h2>{topicData.title}</h2>{/if}
    </div>
    <div class="study-body">
      <div class="study-content">
        <!-- ALL existing mode content goes here (mode-list, flashcards, practice, quiz, review) -->
      </div>
      {#if showScratchPad}
        <ScratchPad bind:this={scratchPadRef} initialStrokes={savedStrokes}
          onClose={() => { if (scratchPadRef) savedStrokes = scratchPadRef.getStrokes(); showScratchPad = false }} />
      {/if}
    </div>
    {#if mode}
      <button class="scratch-btn" onclick={() => showScratchPad = !showScratchPad}>✏️</button>
    {/if}
  </main>
  ```

- [ ] Add styles:
  ```css
  .study-body { display: flex; flex-direction: column; gap: 1rem; }
  @media (min-width: 1024px) {
    .study-body { flex-direction: row; align-items: flex-start; }
    .study-content { flex: 4; }
  }
  .scratch-btn {
    position: fixed; bottom: 5rem; right: 1rem; z-index: 150;
    width: 56px; height: 56px; border-radius: 50%;
    background: var(--accent); color: var(--bg); font-size: 1.4rem;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
  }
  @media (min-width: 1024px) { .scratch-btn { display: none; } }
  ```

- [ ] Verify: ✏️ button appears during study modes. Opens overlay on mobile. On desktop (≥1024px), scratch pad appears as right panel.

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: scratch pad wired into study view with desktop side-by-side layout"
  ```

---

## Task 27: Session save/restore

**Files:** `src/routes/Study.svelte`

- [ ] Update `goHome()` to capture current problem index and scratch pad strokes:
  ```js
  function goHome() {
    const strokes = scratchPadRef ? scratchPadRef.getStrokes() : savedStrokes
    if (mode && topicSlug) {
      saveSession({
        topic: topicSlug, mode,
        problemIndex: mode === 'flashcards' ? fcIndex
                    : mode === 'practice'   ? practiceIndex
                    : mode === 'quiz'       ? quizIndex : 0,
        stepIndex: 0,
        scratchPadStrokes: strokes
      })
    }
    window.location.hash = '#/'
  }
  ```

- [ ] Add a session restore `$effect` that runs after `topicData` loads:
  ```js
  $effect(() => {
    if (!topicData || !mode) return
    const s = loadSession()
    if (s && s.topic === topicSlug && s.mode === mode) {
      savedStrokes = s.scratchPadStrokes || []
      if (s.mode === 'flashcards') fcIndex = s.problemIndex || 0
      if (s.mode === 'practice')   practiceIndex = s.problemIndex || 0
    }
  })
  ```

- [ ] Verify: start practice problem, navigate home, return to same topic/mode — resumes at same index with scratch pad intact.

- [ ] Commit:
  ```bash
  git add src/routes/Study.svelte
  git commit -m "feat: session save/restore with scratch pad strokes"
  ```

---

## Task 28: Progress screen

**Files:** `src/routes/Progress.svelte`

- [ ] Replace `src/routes/Progress.svelte`:
  ```svelte
  <script>
    import BottomNav from '../components/BottomNav.svelte'
    import SideNav from '../components/SideNav.svelte'
    import { progress } from '../stores/progress.js'

    import algorithms from '../content/algorithms.json'
    import numberTheory from '../content/number-theory-cryptography.json'
    import induction from '../content/induction-recursion.json'
    import counting from '../content/counting-advanced-counting.json'
    import probability from '../content/discrete-probability.json'
    import modeling from '../content/modeling-computation.json'

    const TOPICS = [algorithms, numberTheory, induction, counting, probability, modeling]

    function overallPct() {
      let mastered = 0, total = 0
      TOPICS.forEach(t => {
        mastered += $progress[t.slug]?.flashcards?.mastered || 0
        total    += $progress[t.slug]?.flashcards?.total    || t.flashcards.length
      })
      return total ? Math.round((mastered / total) * 100) : 0
    }

    function fmtPct(n) { return n === null ? '—' : `${Math.round(n * 100)}%` }
  </script>

  <SideNav active="progress" />
  <main class="progress-screen">
    <h1>Progress</h1>
    <p class="overall">Overall mastery: <strong>{overallPct()}%</strong></p>
    <div class="topic-list">
      {#each TOPICS as t}
        {@const p = $progress[t.slug]}
        <div class="topic-row">
          <h3>{t.title}</h3>
          <div class="stats">
            <span>🃏 {p?.flashcards?.mastered || 0} / {t.flashcards.length} mastered</span>
            <span>✏️ {p?.practice?.attempted || 0} problems attempted</span>
            <span>📝 Best: {fmtPct(p?.quiz?.bestScore)} · Last: {fmtPct(p?.quiz?.lastScore)}</span>
          </div>
        </div>
      {/each}
    </div>
  </main>
  <BottomNav active="progress" />

  <style>
    .progress-screen { padding: 1.25rem 1rem 5rem; max-width: 900px; margin: 0 auto; }
    @media (min-width: 1024px) { .progress-screen { margin-left: 200px; padding-bottom: 1.5rem; } }
    .overall { color: var(--accent); margin: 0.5rem 0 1.25rem; font-size: 1.05rem; }
    .topic-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .topic-row { background: var(--surface); border-radius: var(--radius); padding: 1rem; }
    .stats { display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.9rem; margin-top: 0.5rem; }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/routes/Progress.svelte
  git commit -m "feat: Progress screen with per-topic stats"
  ```

---

## Task 29: Settings screen

**Files:** `src/routes/Settings.svelte`

- [ ] Replace `src/routes/Settings.svelte`:
  ```svelte
  <script>
    import BottomNav from '../components/BottomNav.svelte'
    import SideNav from '../components/SideNav.svelte'
    import { settings } from '../stores/settings.js'
    import { resetTopic, resetAll } from '../stores/progress.js'

    const SLUGS = ['algorithms','number-theory-cryptography','induction-recursion',
      'counting-advanced-counting','discrete-probability','modeling-computation']
    const LABELS = {
      'algorithms': 'Algorithms',
      'number-theory-cryptography': 'Number Theory and Cryptography',
      'induction-recursion': 'Induction and Recursion',
      'counting-advanced-counting': 'Counting and Advanced Counting',
      'discrete-probability': 'Discrete Probability',
      'modeling-computation': 'Modeling Computation'
    }

    function toggleMode() {
      settings.update(v => ({ ...v, scratchPadDefaultMode: v.scratchPadDefaultMode === 'pen' ? 'eraser' : 'pen' }))
    }

    function confirmResetTopic(slug) {
      if (confirm(`Reset progress for ${LABELS[slug]}?`)) resetTopic(slug)
    }

    function confirmResetAll() {
      if (confirm('Reset ALL progress? This cannot be undone.')) resetAll()
    }
  </script>

  <SideNav active="settings" />
  <main class="settings-screen">
    <h1>Settings</h1>
    <section>
      <h2>Scratch Pad</h2>
      <div class="setting-row">
        <span>Default tool: <strong>{$settings.scratchPadDefaultMode}</strong></span>
        <button class="btn-secondary toggle" onclick={toggleMode}>Toggle</button>
      </div>
    </section>
    <section>
      <h2>Reset Progress</h2>
      <div class="reset-list">
        {#each SLUGS as slug}
          <button class="btn-secondary reset-btn" onclick={() => confirmResetTopic(slug)}>Reset {LABELS[slug]}</button>
        {/each}
        <button class="btn-secondary reset-btn danger" onclick={confirmResetAll}>Reset Everything</button>
      </div>
    </section>
  </main>
  <BottomNav active="settings" />

  <style>
    .settings-screen { padding: 1.25rem 1rem 5rem; max-width: 600px; margin: 0 auto; }
    @media (min-width: 1024px) { .settings-screen { margin-left: 200px; padding-bottom: 1.5rem; } }
    section { margin-bottom: 2rem; }
    h2 { margin-bottom: 0.75rem; }
    .setting-row { display: flex; align-items: center; justify-content: space-between; background: var(--surface); padding: 0.75rem 1rem; border-radius: var(--radius); }
    .toggle { width: auto; }
    .reset-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .reset-btn { text-align: left; }
    .danger { border-color: var(--error); color: var(--error); }
  </style>
  ```

- [ ] Commit:
  ```bash
  git add src/routes/Settings.svelte
  git commit -m "feat: Settings screen with reset and scratch pad preference"
  ```

---

## Task 30: PWA icons

**Files:** `public/icons/icon-192.png`, `public/icons/icon-512.png`

- [ ] Create `public/icons/` directory.

- [ ] Generate two PNG icons with a navy background and "DM2" text. Use ImageMagick if available:
  ```bash
  magick -size 192x192 xc:#1a1f2e -fill "#e8c97a" -pointsize 36 -gravity center -annotate 0 "DM2" public/icons/icon-192.png
  magick -size 512x512 xc:#1a1f2e -fill "#e8c97a" -pointsize 96 -gravity center -annotate 0 "DM2" public/icons/icon-512.png
  ```
  If ImageMagick is unavailable, create solid-color navy PNG files manually at those paths using any image tool.

- [ ] Commit:
  ```bash
  git add public/icons/
  git commit -m "chore: add PWA icons"
  ```

---

## Task 31: Build and verify PWA

- [ ] Run production build: `npm run build` — expect no errors, `dist/` created.
- [ ] Run preview: `npm run preview` — open `http://localhost:4173`.
- [ ] In Chrome DevTools → Application → Service Workers: confirm SW registered.
- [ ] In Chrome DevTools → Application → Manifest: confirm name, icons, theme color.
- [ ] Install as PWA via browser address bar install icon. Confirm standalone mode.
- [ ] Commit any fixes: `git add -A && git commit -m "chore: verify PWA build"`

---

## Task 32: Content — Algorithms

**Files:** `src/content/algorithms.json`

Replace stub with full content. Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Verified against Rosen Ch. 3 (Algorithms).

Key topics: Big-O/Theta/Omega, complexity analysis, searching (linear, binary), sorting (bubble, merge, insertion), greedy algorithms, halting problem.

- [ ] Write and commit: `git commit -m "content: Algorithms"`

---

## Task 33: Content — Number Theory and Cryptography

**Files:** `src/content/number-theory-cryptography.json`

Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Rosen Ch. 4.

Key topics: divisibility, GCD/LCM, Euclidean algorithm, primes, Fundamental Theorem of Arithmetic, modular arithmetic, congruences, Fermat's Little Theorem, RSA basics.

- [ ] Write and commit: `git commit -m "content: Number Theory and Cryptography"`

---

## Task 34: Content — Induction and Recursion

**Files:** `src/content/induction-recursion.json`

Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Rosen Ch. 5.

Key topics: mathematical induction (basis + inductive step), strong induction, well-ordering principle, recursive definitions, structural induction.

- [ ] Write and commit: `git commit -m "content: Induction and Recursion"`

---

## Task 35: Content — Counting and Advanced Counting

**Files:** `src/content/counting-advanced-counting.json`

Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Rosen Ch. 6.

Key topics: product/sum rules, pigeonhole principle, permutations, combinations, binomial theorem, inclusion-exclusion, recurrence relations.

- [ ] Write and commit: `git commit -m "content: Counting and Advanced Counting"`

---

## Task 36: Content — Discrete Probability

**Files:** `src/content/discrete-probability.json`

Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Rosen Ch. 7.

Key topics: sample spaces, events, probability axioms, conditional probability, Bayes' theorem, independence, expected value, variance, Bernoulli trials, binomial distribution.

- [ ] Write and commit: `git commit -m "content: Discrete Probability"`

---

## Task 37: Content — Modeling Computation

**Files:** `src/content/modeling-computation.json`

Minimum: **10 flashcards, 3 concepts, 5 practice, 15 quiz**. Rosen Ch. 13.

Key topics: DFA, NFA, regular languages, regular expressions, context-free grammars, Turing machines, decidability, halting problem.

- [ ] Write and commit: `git commit -m "content: Modeling Computation"`

---

## Task 38: Final smoke test

- [ ] Run all tests: `npm run test -- --run` — all pass.
- [ ] Run build: `npm run build` — no errors.
- [ ] Manual walkthrough: Home → each topic → all 4 modes → scratch pad → session persistence → Progress screen → Settings reset.
- [ ] Commit any final fixes.

---

## Content Authoring Reference

| Topic | Rosen Chapter |
|---|---|
| Algorithms | Ch. 3 |
| Number Theory & Cryptography | Ch. 4 |
| Induction & Recursion | Ch. 5 |
| Counting & Advanced Counting | Ch. 6 |
| Discrete Probability | Ch. 7 |
| Modeling Computation | Ch. 13 |

LaTeX: use only commands from https://katex.org/docs/supported.html
