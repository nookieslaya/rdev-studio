export const make = (parent, tag, text = '') => {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}
export const split = (s) =>
  Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), (v) => v.segment) : Array.from(s)
export function words(view, read, text) {
  const letters = []
  view.replaceChildren()
  read.textContent = text
  for (const word of text.split(/(\s+)/)) {
    if (!word.trim()) {
      view.append(word)
      continue
    }
    const wrap = make(view, 'span')
    for (const char of split(word)) {
      const box = make(wrap, 'i'),
        glyph = make(box, 'b', char)
      letters.push({ box, glyph, char, rand: Math.random() - 0.5 })
    }
  }
  return letters
}
