import katex from 'katex'

function renderTex(tex: string, display: boolean): string {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: 'ignore' })
  } catch {
    return tex
  }
}

export function MathText({ text, className }: { text: string; className?: string }) {
  const html = toHtml(text)
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

function toHtml(text: string): string {
  const escaped = escapeHtml(text)
  const withDisplay = escaped.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => renderTex(unescapeHtml(tex), true))
  return withDisplay.replace(/\$([^$]+?)\$/g, (_, tex: string) => renderTex(unescapeHtml(tex), false))
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function unescapeHtml(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}
