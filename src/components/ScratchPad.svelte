<script>
  import { onMount } from 'svelte'
  import { settings } from '../stores/settings.js'
  import { get } from 'svelte/store'

  let { onClose, initialStrokes = [] } = $props()

  let canvas = $state(null)
  let ctx = $state(null)
  let tool = $state(get(settings).scratchPadDefaultMode)
  let isDrawing = false
  let strokes = []
  let currentPoints = []

  onMount(() => {
    const dpr = window.devicePixelRatio || 1
    canvas.width  = canvas.offsetWidth  * dpr
    canvas.height = canvas.offsetHeight * dpr
    ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.lineJoin = 'round'
    ctx.lineCap  = 'round'
    if (initialStrokes.length) replayStrokes(initialStrokes)
  })

  function getPos(e) {
    const r = canvas.getBoundingClientRect()
    const src = e.touches?.[0] ?? e
    return { x: src.clientX - r.left, y: src.clientY - r.top }
  }

  function startDraw(e) {
    e.preventDefault()
    isDrawing = true
    currentPoints = [getPos(e)]
    ctx.beginPath()
    ctx.strokeStyle = tool === 'eraser' ? '#1a1f2e' : '#e8c97a'
    ctx.lineWidth   = tool === 'eraser' ? 18 : 2
    const p = currentPoints[0]
    ctx.moveTo(p.x, p.y)
  }

  function draw(e) {
    if (!isDrawing) return
    e.preventDefault()
    const p = getPos(e)
    currentPoints.push(p)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  function endDraw() {
    if (!isDrawing) return
    isDrawing = false
    strokes.push({ color: tool === 'eraser' ? '#1a1f2e' : '#e8c97a', width: tool === 'eraser' ? 18 : 2, points: [...currentPoints] })
    currentPoints = []
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight)
    strokes = []
  }

  function replayStrokes(list) {
    list.forEach(s => {
      if (!s.points.length) return
      ctx.beginPath()
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width
      ctx.moveTo(s.points[0].x, s.points[0].y)
      s.points.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.stroke()
      strokes.push(s)
    })
  }

  export function getStrokes() { return strokes }
</script>

<div class="overlay">
  <div class="toolbar">
    <button class:active={tool==='pen'}    onclick={() => tool='pen'}>✏️ Pen</button>
    <button class:active={tool==='eraser'} onclick={() => tool='eraser'}>⬜ Eraser</button>
    <button onclick={clearCanvas}>🗑 Clear</button>
    <button class="close-btn" onclick={onClose}>✕ Close</button>
  </div>
  <canvas bind:this={canvas}
    onmousedown={startDraw} onmousemove={draw} onmouseup={endDraw} onmouseleave={endDraw}
    ontouchstart={startDraw} ontouchmove={draw} ontouchend={endDraw}
  ></canvas>
</div>

<style>
  .overlay {
    position: fixed; inset: 0; z-index: 200;
    background: var(--bg); display: flex; flex-direction: column;
  }
  .toolbar {
    display: flex; gap: 0.5rem; padding: 0.5rem; background: var(--surface);
    border-bottom: 1px solid var(--accent);
  }
  .toolbar button {
    min-height: var(--min-tap); padding: 0.4rem 0.75rem;
    background: var(--bg); color: var(--text); border-radius: var(--radius); flex-shrink: 0;
  }
  .toolbar button.active { background: var(--accent); color: var(--bg); }
  .close-btn { margin-left: auto; }
  canvas { flex: 1; touch-action: none; cursor: crosshair; }
  @media (min-width: 1024px) {
    .overlay { position: static; flex: 6; border-left: 1px solid var(--accent); }
  }
</style>
