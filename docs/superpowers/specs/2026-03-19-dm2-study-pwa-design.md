# DM2 Study PWA — Design Spec

**Date:** 2026-03-19
**Status:** Approved
**Audience:** Single user (personal study tool for WGU Discrete Mathematics II)

---

## Overview

A mobile-first Progressive Web App for studying WGU Discrete Mathematics II. Supports short study sessions from a phone or computer, with all four study modes (quiz, practice, flashcards, concept review), a drawing scratch pad for working through problems, and mid-session state persistence so the user can pause and resume at any time.

---

## Goals

- Correct content aligned to WGU Discrete Math 2 curriculum (Rosen's textbook)
- Works offline after first load (PWA / service worker)
- Installable on phone and desktop
- Mobile-first: primary experience designed for phone, desktop is an enhancement
- No cost: all libraries are free and open source
- No backend: runs entirely locally

---

## Tech Stack

| Concern | Choice | License |
|---|---|---|
| Framework | Svelte + Vite | MIT |
| PWA / Service Worker | vite-plugin-pwa | MIT |
| Math rendering | KaTeX | MIT |
| Symbolic computation | Math.js | Apache 2.0 |
| Drawing scratch pad | Canvas API (browser built-in) | — |
| Persistence | localStorage (browser built-in) | — |

No external APIs. No paid services. Everything runs locally.

---

## Routing

Hash-based routing (`/#/`, `/#/study`, `/#/progress`, `/#/settings`). This is required for offline PWA correctness — history-based routing breaks on page reload without a backend to serve `index.html` for all paths. The service worker only needs to cache `index.html` and assets; no server-side routing config is needed.

---

## Content Structure

Content is stored as JSON files — one per topic. Each file contains four arrays:

```
src/content/
  algorithms.json
  number-theory-cryptography.json
  induction-recursion.json
  counting-advanced-counting.json
  discrete-probability.json
  modeling-computation.json
```

Topics are presented in the order listed above on the Home screen. This reflects the approximate WGU course sequence. The order is fixed (not user-reorderable).

### Content Types per Topic

#### 1. Flashcards
```ts
{ front: string, back: string }
```
Term/concept on front, definition or formula on back. LaTeX math in both fields, rendered by KaTeX.

**Interaction model:** Tap card to flip (CSS 3D transform). After flipping, user taps "Got it" or "Missed it" to self-rate. Both are recorded in progress; "Got it" increments the seen/mastered count.

#### 2. Concept Summaries
```ts
{
  title: string,
  body: string,        // plain text or inline LaTeX
  examples: {
    description: string,   // plain text setup
    expression: string,    // LaTeX — the worked math
    explanation: string    // plain text follow-up
  }[]
}
```

#### 3. Practice Problems
```ts
{
  question: string,                         // plain text or inline LaTeX
  difficulty: "easy" | "medium" | "hard",
  answer: string,                           // final answer (LaTeX or plain)
  steps: {
    instruction: string,   // what to do (plain text)
    expression: string     // LaTeX showing the math for this step
  }[]
}
```
Steps are revealed one at a time. User works each step in the scratch pad, then taps "Show Step" to reveal the next. "Reveal All" skips to the full solution.

#### 4. Quiz Questions
```ts
{
  question: string,          // plain text or inline LaTeX
  choices: string[],         // 4 items, LaTeX supported
  correct: number,           // 0-based index into choices
  explanation: string        // shown after answering, plain text or LaTeX
}
```

### Content Authoring Notes

- All LaTeX must be tested against KaTeX's supported command list before committing content. KaTeX does not support all TeX commands.
- Content must be verified against Rosen's *Discrete Mathematics and Its Applications* for correctness.
- Malformed LaTeX silently falls back to displaying the raw LaTeX string (see KaTeX Error Handling below).

---

## Application Structure

```
src/
  App.svelte              # Root, hash router
  routes/
    Home.svelte           # Dashboard
    Study.svelte          # Study session view
    Progress.svelte       # Progress overview
    Settings.svelte       # App settings
  components/
    TopicCard.svelte      # Topic tile with progress ring
    FlashCard.svelte      # Flip card + Got it / Missed it
    PracticeCard.svelte   # Problem + step-by-step reveal
    QuizCard.svelte       # Multiple choice question
    ConceptCard.svelte    # Concept summary with examples
    ScratchPad.svelte     # Canvas drawing — overlay on mobile, panel on desktop
    MathDisplay.svelte    # KaTeX renderer wrapper
    BottomNav.svelte      # Mobile bottom navigation
    SideNav.svelte        # Desktop sidebar navigation
  stores/
    session.js            # Current session state (persisted to localStorage)
    progress.js           # Per-topic progress (persisted to localStorage)
    settings.js           # User settings (persisted to localStorage)
  content/                # JSON content files (one per topic)
  lib/
    math.js               # Exports: evaluate(expr: string): string
    katex.js              # Exports: render(latex: string, element: HTMLElement): void
```

### lib/katex.js
Exports a single `render(latex, element)` function. Calls `katex.render()` wrapped in a try/catch. On error, sets `element.textContent = latex` (raw string fallback) so a bad LaTeX expression never crashes the UI.

### lib/math.js
Exports a single `evaluate(expr)` function. Calls `math.evaluate()` from Math.js wrapped in a try/catch. Returns the result as a formatted string, or an error message string (e.g., `"Invalid expression"`) on failure.

---

## Screens

### Home

**Mobile:**
- "Continue" card at top — large, one-tap to resume last saved session
  - If no saved session exists (first launch or after full reset): card shows "Start your first session →" and taps through to topic selection
- 2-column grid of 6 topic cards, each showing topic name and a circular progress ring
- Fixed bottom nav: Home · Progress · Settings

**Desktop enhancement:**
- Sidebar navigation replaces bottom nav
- 3-column topic grid

### Study Session

**Entry flow:** User taps a topic card → mode selection screen (Flashcards / Practice / Quiz / Review) → session begins.

**Mobile (primary):**
- Problem fills the full screen, large text (16px min body, 20px+ question)
- Math rendered inline via KaTeX
- Floating "✏️ Scratch Pad" button — bottom-right corner, always visible, 44px tap target
- Scratch pad opens as fullscreen canvas overlay
  - Canvas sized at `window.devicePixelRatio` to render crisp on high-DPI / Retina displays
  - Toolbar: Pen · Eraser · Clear · ✕ Close
  - Stroke data stored in memory during session; serialized to localStorage on pause (see Session Persistence)
- Primary actions anchored to bottom (thumb zone)
  - Flashcard mode: "Got it" · "Missed it"
  - Practice mode: "Show Next Step" · "Reveal All"
  - Quiz mode: answer choices fill the screen
- **No swipe navigation.** Advancing through problems uses on-screen buttons only. (Swipe conflicts with iOS back-swipe and horizontal scroll in math content — deferred out of scope.)

**Desktop enhancement:**
- Problem panel (~40% width, left) beside scratch pad panel (~60% width, right)
- Mouse-optimized canvas; same toolbar

### Quiz Mode — Flow and Scoring

- Default session length: **10 questions** drawn randomly from the topic's quiz question pool, without replacement. If the pool has fewer than 10 questions, all available questions are used (`min(10, pool size)`). Each topic's quiz pool should target at least 15 questions during content authoring.
- User selects an answer for each question (no going back mid-quiz).
- After the last question, the end-of-quiz screen shows:
  - Score (e.g., "7 / 10")
  - Each question listed with: user's answer, correct answer, explanation
- No timer by default.
- Score is saved to progress (most recent + personal best per topic).

### Progress Screen

- Per-topic row showing:
  - Flashcards: `X / Y got it` (Y = total flashcards in topic)
  - Practice: `X attempted` (no pass/fail, just exposure tracking)
  - Quiz: `Best: X%` · `Last: X%`
- Overall progress ring: aggregate of flashcard mastery across all topics

### Settings Screen

Two settings only — scope is intentionally narrow:
1. **Reset progress** — per topic (individual buttons) or all topics ("Reset Everything")
2. **Default scratch pad mode** — Pen (default) or Eraser start state

---

## Session Persistence

On any navigation away from a study session, the app writes to localStorage key `dm2_session`:

```json
{
  "version": 1,
  "topic": "number-theory-cryptography",
  "mode": "practice",
  "problemIndex": 4,
  "stepIndex": 2,
  "scratchPadStrokes": [
    { "color": "#e8c97a", "width": 2, "points": [{"x": 120, "y": 340}, {"x": 122, "y": 345}] }
  ],
  "timestamp": 1773954854
}
```

**Schema versioning:** The session object includes a `version` field (currently `1`). On load, if `version` does not match the current expected value, the session is discarded and the "Continue" card is hidden. This catches both parse failures and valid-but-stale schema changes (renamed fields, etc.).

**Stroke format:** Each stroke is `{ color, width, points: [{x, y}[]] }`. Points are stored as canvas-relative pixel coordinates (already scaled for devicePixelRatio). On restore, strokes are replayed via `lineTo` calls onto a fresh canvas. This format is compact; a typical scratch pad session produces well under localStorage's 5MB limit.

### All localStorage Keys

| Key | Contents |
|---|---|
| `dm2_session` | Current/paused session state (schema above) |
| `dm2_progress` | Per-topic progress stats (see schema below) |
| `dm2_settings` | User settings object |

### Progress Schema (`dm2_progress`)

```json
{
  "algorithms": {
    "flashcards": { "seen": 12, "mastered": 8, "total": 20 },
    "practice": { "attempted": 5 },
    "quiz": { "bestScore": 0.8, "lastScore": 0.7, "attempts": 3 }
  }
}
```
One key per topic slug. "Mastered" means the user tapped "Got it" on a flashcard. "Seen" is a unique-card count (capped at `total`) — flipping the same card multiple times does not increment `seen` again. Concept review mode is not tracked in progress (passive reading only).

### Settings Schema (`dm2_settings`)

```json
{
  "scratchPadDefaultMode": "pen"
}
```

`scratchPadDefaultMode`: `"pen"` (default) or `"eraser"` — the tool state when the scratch pad opens.

---

## Visual Design

**Theme:** Dark academic
**Primary background:** `#1a1f2e` (deep navy)
**Surface/card:** `#252b3b`
**Accent:** `#e8c97a` (warm amber) — headings, progress rings, active states
**Body text:** `#c9d1e0` (soft blue-gray)
**Success:** `#7ecb7e`
**Error/incorrect:** `#e07e7e`

**Typography:**
- Body: system font stack, 16px minimum (prevents iOS auto-zoom on inputs)
- Math: KaTeX default (Computer Modern–style)

**Touch targets:** 44px minimum height/width throughout.

**Interaction model:** Touch-first. No hover-dependent interactions. All primary actions reachable with one thumb.

### KaTeX Error Handling

KaTeX throws on invalid LaTeX. All calls go through `lib/katex.js` which catches errors and falls back to displaying the raw LaTeX string inline. This prevents any content authoring mistake from crashing the app.

---

## PWA Configuration

- `manifest.json`: app name, icons (512px + 192px), `display: standalone`, `background_color: #1a1f2e`, `theme_color: #1a1f2e`
- Service worker strategy: **pre-cache everything on install** (all JS, CSS, HTML, content JSON). This ensures the app works offline on the very first session after install, even if the user immediately loses connectivity after the service worker finishes.
- Hash-based routing means the service worker only needs to serve `index.html` for `/` — no fallback routing config required.
- Installable via "Add to Home Screen" on iOS Safari and Android Chrome.

---

## Out of Scope

- User accounts or cloud sync
- Public hosting or sharing
- Multiplayer / social features
- AI-generated questions (content is hand-authored from Rosen's textbook)
- Native mobile app (PWA covers the use case)
- Swipe navigation between problems (conflicts with iOS back-swipe gesture)
- Math.js expression checker in scratch pad (stretch goal — core is drawing only)
- localStorage schema migration (stale data is discarded, user resets if needed)
