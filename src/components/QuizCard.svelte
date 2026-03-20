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
