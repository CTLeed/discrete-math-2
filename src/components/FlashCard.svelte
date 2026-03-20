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
