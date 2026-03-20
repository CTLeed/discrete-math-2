<script>
  import { saveSession, loadSession } from '../stores/session.js'
  import { progress } from '../stores/progress.js'
  import BottomNav from '../components/BottomNav.svelte'
  import SideNav from '../components/SideNav.svelte'
  import FlashCard from '../components/FlashCard.svelte'
  import PracticeCard from '../components/PracticeCard.svelte'
  import QuizCard from '../components/QuizCard.svelte'
  import QuizResults from '../components/QuizResults.svelte'
  import ConceptCard from '../components/ConceptCard.svelte'
  import ScratchPad from '../components/ScratchPad.svelte'
  import { recordFlashcard, recordPractice, recordQuiz } from '../stores/progress.js'

  let { params = '' } = $props()

  let showScratchPad = $state(false)
  let scratchPadRef = $state(null)
  let savedStrokes = $state([])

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

  $effect(() => {
    if (!topicData || !mode) return
    const s = loadSession()
    if (s && s.topic === topicSlug && s.mode === mode) {
      savedStrokes = s.scratchPadStrokes || []
      if (s.mode === 'flashcards') fcIndex = s.problemIndex || 0
      if (s.mode === 'practice')   practiceIndex = s.problemIndex || 0
    }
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

  let fcIndex = $state(0)
  let fcDone = $state(false)

  function fcNext() {
    if (!topicData) return
    if (fcIndex < topicData.flashcards.length - 1) fcIndex++
    else fcDone = true
  }
  function onGotIt(idx)    { recordFlashcard(topicSlug, idx, true);  fcNext() }
  function onMissedIt(idx) { recordFlashcard(topicSlug, idx, false); fcNext() }

  let practiceIndex = $state(0)
  let practiceDone = $state(false)

  function practiceNext() {
    recordPractice(topicSlug)
    if (!topicData) return
    if (practiceIndex < topicData.practice.length - 1) practiceIndex++
    else practiceDone = true
  }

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
</script>

<SideNav />
<main class="study">
  <div class="study-header">
    <button class="back-btn" onclick={goHome}>← Back</button>
    {#if topicData}<h2>{topicData.title}</h2>{/if}
  </div>
  <div class="study-body">
    <div class="study-content">
      {#if !mode}
        <div class="mode-list">
          <p class="subtitle">Choose a study mode:</p>
          {#each MODES as m}
            <button class="mode-btn btn-secondary" onclick={() => selectMode(m.id)}>{m.label}</button>
          {/each}
        </div>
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
      {:else if topicData && mode === 'quiz'}
        {#if quizDone}
          <QuizResults questions={quizQuestions} answers={quizAnswers}
            onRestart={() => initQuiz()} onHome={goHome} />
        {:else if quizQuestions.length > 0}
          <QuizCard question={quizQuestions[quizIndex]} qIndex={quizIndex}
            total={quizQuestions.length} onAnswer={onQuizAnswer} />
        {/if}
      {:else if topicData && mode === 'review'}
        <div class="review-list">
          {#each topicData.concepts as concept}
            <ConceptCard {concept} />
            <hr class="divider" />
          {/each}
        </div>
      {/if}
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
<BottomNav />

<style>
  .study { padding: 1rem 1rem 5rem; max-width: 900px; margin: 0 auto; }
  @media (min-width: 1024px) { .study { margin-left: 200px; padding-bottom: 1.5rem; } }
  .study-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem; }
  .back-btn { background: none; color: var(--accent); padding: 0.25rem 0.5rem; min-height: var(--min-tap); width: auto; }
  .study-body { display: flex; flex-direction: column; gap: 1rem; }
  @media (min-width: 1024px) {
    .study-body { flex-direction: row; align-items: flex-start; }
    .study-content { flex: 4; }
  }
  .subtitle { color: var(--text); margin-bottom: 0.75rem; }
  .mode-list { display: flex; flex-direction: column; gap: 0.75rem; }
  .mode-btn { text-align: left; padding-left: 1.25rem; font-size: 1.05rem; }
  .done-screen { display: flex; flex-direction: column; gap: 0.75rem; text-align: center; padding-top: 2rem; }
  .card-counter { color: var(--accent); font-size: 0.85rem; margin-bottom: 0.5rem; }
  .review-list { display:flex; flex-direction:column; gap:1.5rem; }
  .divider { border:none; border-top:1px solid var(--surface); }
  .scratch-btn {
    position: fixed; bottom: 5rem; right: 1rem; z-index: 150;
    width: 56px; height: 56px; border-radius: 50%;
    background: var(--accent); color: var(--bg); font-size: 1.4rem;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
  }
  @media (min-width: 1024px) { .scratch-btn { display: none; } }
</style>
