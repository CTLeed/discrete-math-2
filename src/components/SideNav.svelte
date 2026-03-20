<script>
  let { active = '' } = $props()
  const nav = [
    { label: 'Home', icon: '🏠', href: '#/' },
    { label: 'Progress', icon: '📊', href: '#/progress' },
    { label: 'Settings', icon: '⚙️', href: '#/settings' }
  ]
</script>

<aside class="side-nav">
  <div class="brand">DM2 Study</div>
  {#each nav as item}
    <a href={item.href} class:active={active === item.label.toLowerCase()}>
      <span>{item.icon}</span>
      <span>{item.label}</span>
    </a>
  {/each}
</aside>

<style>
  .side-nav { display: none; }
  @media (min-width: 1024px) {
    .side-nav {
      display: flex; flex-direction: column; gap: 0.5rem;
      position: fixed; left: 0; top: 0; bottom: 0; width: 200px;
      background: var(--surface); padding: 1.5rem 1rem;
      border-right: 1px solid var(--accent);
    }
  }
  .brand { color: var(--accent); font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; }
  a {
    display: flex; gap: 0.75rem; align-items: center;
    padding: 0.6rem 0.75rem; border-radius: var(--radius);
    text-decoration: none; color: var(--text);
  }
  a.active { background: var(--bg); color: var(--accent); }
  a:hover { background: var(--bg); }
</style>
