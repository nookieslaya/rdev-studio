// A small highlighter for the code shown on the site: HTML, JavaScript with JSX, and CSS.
const word = 'import|from|export|default|function|return|const|let|if|else|for|of|in|new|class|extends|static|async|await|try|catch|this|super|typeof|void|null|true|false'
const shader = 'precision|highp|mediump|uniform|varying|attribute|float|int|vec2|vec3|vec4|mat2|sampler2D'
const script = words => new RegExp([
  '(?<note>//[^\\n]*|/\\*[^]*?\\*/)',
  '(?<value>"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'|`(?:[^`\\\\]|\\\\[^])*`)',
  '(?<![\\w$)\\]])(?<open></?)(?<tag>[A-Za-z][\\w.-]*)',
  `(?<![\\w$.-])(?<word>${words})(?![\\w$-])`,
  '(?<name>[A-Za-z_$][\\w$]*)(?=\\()',
  '(?<![\\w$])(?<number>(?:\\d+\\.?\\d*|\\.\\d+)(?:e-?\\d+)?)',
  '(?<key>[A-Za-z][\\w-]*)(?==["{])',
  '(?<mark>[{}()[\\];:,.<>=+*/%!?&|-]+?)'
].join('|'), 'g')
const js = script(word)
const glsl = script(word + '|' + shader)
const css = /(?<note>\/\*[^]*?\*\/)|(?<value>"[^"]*"|'[^']*')|(?<word>@[\w-]+|!important)|(?<tag>[^{}();@/\s"'][^{};/"']*)(?=\{)|(?<key>[\w-]+)(?=\s*:)|(?<number>#[\da-f]{3,8}\b|(?<![\w-])-?(?:\d+\.?\d*|\.\d+)(?:%|[a-z]+)?)|(?<name>[\w-]+)(?=\()|(?<mark>[{}();:,])/gi
const markup = /(?<note><!--[^]*?-->)|(?<head><(?<kind>script|style)\b[^>]*>)(?<body>[^]*?)(?=<\/\k<kind>>)|(?<element><\/?[\w-]+(?:"[^"]*"|'[^']*'|[^"'>])*>?)/g
const attribute = /(?<open><\/?)(?<tag>[\w-]+)|(?<key>[@:\w.-]+)(?:(?<equals>=)(?<quoted>"[^"]*"|'[^']*'))?|(?<mark>\/?>)/g

// Every function returns [kind, text] pairs that join into the original text.
function scan(text, pattern, visit) {
  const tokens = []
  let end = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > end) tokens.push(['', text.slice(end, match.index)])
    tokens.push(...visit(match.groups, match[0]))
    end = match.index + match[0].length
  }
  if (end < text.length) tokens.push(['', text.slice(end)])
  return tokens
}
const plain = groups => Object.entries(groups).filter(([, text]) => text).map(([kind, text]) => [kind === 'open' ? 'mark' : kind, text])
const styles = text => scan(text, css, plain)
const code = text => scan(text, js, groups => groups.value?.includes('void main') ? scan(groups.value, glsl, plain) : plain(groups))
function value(name, text) {
  if (name === 'style') return [['mark', text[0]], ...styles(text.slice(1, -1)), ['mark', text.at(-1)]]
  return [[/^.-?[\d.]+(px|ms|%)?.$/.test(text) ? 'number' : 'value', text]]
}
const tag = text => scan(text, attribute, ({equals, quoted, ...groups}) =>
  equals ? [['key', groups.key], ['mark', equals], ...value(groups.key, quoted)] : plain(groups))
const html = text => scan(text, markup, ({note, head, kind, body, element}) =>
  note ? [['note', note]] : head ? [...tag(head), ...(kind === 'style' ? styles : code)(body)] : tag(element))
const command = text => scan(text, /(?<name>^\S+)|(?<value>@\S+)/g, plain)

const languages = {html, js:code, css:styles, command}
export const languageOf = file => /\.css$/.test(file) ? 'css' : /\.jsx?$|^React$/.test(file) ? 'js' : 'html'

// One element per line, so a line can be marked across the whole panel.
export function codeLines(text, language = 'html') {
  let line
  const lines = []
  const next = () => { line = document.createElement('span'); line.className = 'code-line'; lines.push(line) }
  next()
  for (const [kind, part] of languages[language](text)) {
    part.split('\n').forEach((piece, index) => {
      if (index) { line.append('\n'); next() }
      if (!piece) return
      const token = kind && document.createElement('span')
      if (token) { token.className = 'code-' + kind; token.textContent = piece }
      line.append(token || piece)
    })
  }
  return lines
}
export function highlight(element, text, language) { element.replaceChildren(...codeLines(text, language)) }
