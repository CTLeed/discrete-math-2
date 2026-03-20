import katex from 'katex'

export function render(latex, element) {
  try {
    katex.render(latex, element, { throwOnError: true })
  } catch {
    element.textContent = latex
  }
}
