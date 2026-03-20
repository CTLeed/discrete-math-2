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
