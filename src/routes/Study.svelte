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
