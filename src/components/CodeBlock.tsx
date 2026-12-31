const KEYWORDS = new Set([
  'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do', 'double', 'else',
  'enum', 'extern', 'float', 'for', 'goto', 'if', 'int', 'long', 'register', 'return',
  'short', 'signed', 'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'unsigned',
  'void', 'volatile', 'while', 'include', 'define',
])

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="code-block">
      <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
    </pre>
  )
}

function highlight(code: string): string {
  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return escaped.replace(
    /(\/\/.*$)|("(?:\\.|[^"\\])*")|(#\s*[A-Za-z]+)|(\b\d+\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/gm,
    (match, comment, str, pre, num, word) => {
      if (comment) return `<span class="code-cm">${comment}</span>`
      if (str) return `<span class="code-str">${str}</span>`
      if (pre) return `<span class="code-kw">${pre}</span>`
      if (num) return `<span class="code-num">${num}</span>`
      if (word && KEYWORDS.has(word)) return `<span class="code-kw">${word}</span>`
      return match
    },
  )
}
