<script>
  let { latex = '', display = false } = $props()
  let el = $state(null)

  $effect(() => {
    if (!el || !latex) return
    import('katex').then(katex => {
      try {
        katex.default.render(latex, el, { throwOnError: false, displayMode: display })
      } catch { if (el) el.textContent = latex }
    })
  })
</script>

<span bind:this={el} class:display></span>

<style>
  .display { display: block; text-align: center; margin: 0.75rem 0; }
</style>
