import { render } from '../../src/lib/katex.js'

test('render valid LaTeX fills element innerHTML', () => {
  const el = document.createElement('span')
  render('x^2', el)
  expect(el.innerHTML).not.toBe('x^2')
  expect(el.innerHTML.length).toBeGreaterThan(0)
})

test('render invalid LaTeX falls back to raw string', () => {
  const el = document.createElement('span')
  render('\\invalidcmd', el)
  expect(el.textContent).toBe('\\invalidcmd')
})
