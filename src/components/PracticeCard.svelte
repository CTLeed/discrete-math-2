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
