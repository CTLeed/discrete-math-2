import { evaluate as mathEvaluate, format } from 'mathjs'

export function evaluate(expr) {
  try {
    const result = mathEvaluate(expr)
    return format(result, { precision: 14 })
  } catch {
    return 'Invalid expression'
  }
}
