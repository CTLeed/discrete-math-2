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
