export function setup({ b, cleanup, add }) {
  for (let node of [...b.childNodes]) {
    if (node.nodeType !== 3 || !node.data.trim()) continue
    let wrap = document.createElement('span')
    node.replaceWith(wrap)
    wrap.className = 'roll-label'
    wrap.append(node.data.trim())
    let copy = add('roll-copy', wrap)
    Array.from(node.data.trim()).forEach((letter, i) => {
      let item = document.createElement('span')
      item.textContent = letter
      item.style.transitionDelay = Math.min(i * 23, 300) + 'ms'
      copy.append(item)
    })
    cleanup(() => wrap.replaceWith(node))
  }
}
