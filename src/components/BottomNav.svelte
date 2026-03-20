<script>
  let { active = '' } = $props()
  const nav = [
    { label: 'Home', icon: '🏠', href: '#/' },
    { label: 'Progress', icon: '📊', href: '#/progress' },
    { label: 'Settings', icon: '⚙️', href: '#/settings' }
  ]
</script>

<nav class="bottom-nav">
  {#each nav as item}
    <a href={item.href} class:active={active === item.label.toLowerCase()}>
      <span class="icon">{item.icon}</span>
      <span class="label">{item.label}</span>
    </a>
  {/each}
</nav>

<style>
  .bottom-nav {
    position: fixed; bottom: 0; left: 0; right: 0;
    display: flex; background: var(--surface);
    border-top: 1px solid var(--accent); z-index: 100;
  }
  a {
    flex: 1; display: flex; flex-direction: column; align-items: center;
    padding: 0.5rem 0; text-decoration: none; color: var(--text);
    min-height: var(--min-tap); justify-content: center;
  }
  a.active { color: var(--accent); }
  .icon { font-size: 1.25rem; }
  .label { font-size: 0.7rem; margin-top: 2px; }
  @media (min-width: 1024px) { .bottom-nav { display: none; } }
</style>
