export function looksLikeMarkdown(text) {
  if (!text || typeof text !== 'string') return false
  const t = text
  return (
    /(^|\n)\s{0,3}#{1,6}\s/.test(t) || // headings
    /(^|\n)\s{0,3}([-*+]\s|\d+\.\s)/.test(t) || // lists
    /(^|\n)\s{0,3}>\s/.test(t) || // blockquote
    /(^|\n)\s*```/.test(t) || // fenced code
    /(^|\n)\|.*\|/.test(t) || // tables
    /\[[^\]]+\]\([^\)]+\)/.test(t) // links
  )
}


