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
