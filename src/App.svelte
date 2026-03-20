<script>
  import Home from './routes/Home.svelte'
  import Study from './routes/Study.svelte'
  import Progress from './routes/Progress.svelte'
  import Settings from './routes/Settings.svelte'

  function getRoute() {
    return window.location.hash.replace('#/', '') || ''
  }

  let route = $state(getRoute())

  $effect(() => {
    const handler = () => { route = getRoute() }
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  })
</script>

{#if route === ''}
  <Home />
{:else if route.startsWith('study')}
  <Study params={route} />
{:else if route === 'progress'}
  <Progress />
{:else if route === 'settings'}
  <Settings />
{:else}
  <Home />
{/if}
