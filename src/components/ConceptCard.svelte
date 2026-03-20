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
