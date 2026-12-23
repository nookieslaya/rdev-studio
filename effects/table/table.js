const still = matchMedia('(prefers-reduced-motion: reduce)')
const plain = /^[^\p{L}\d]*[\d\s.,]+[^\p{L}\d]*$/u
const roles = {TABLE:'table', THEAD:'rowgroup', TBODY:'rowgroup', TFOOT:'rowgroup', TR:'row', TD:'cell'}

export function connectTable(host) {
  const table = host.querySelector('table')
  if (!table) return
  const added = []
  const give = (node, name, value) => { if (!node.hasAttribute(name)) { node.setAttribute(name, value); added.push([node, name]) } }
  const heads = () => [...table.tHead?.rows[0]?.cells ?? []]
  const buttons = new Map()
  const title = th => th.firstChild === buttons.get(th) ? '' : [...th.childNodes].filter(node => node !== buttons.get(th)).map(node => node.textContent).join('').trim()

  function sort(th) {
    const at = th.cellIndex, up = th.getAttribute('aria-sort') !== 'ascending'
    const name = title(th), direction = up ? 'ascending' : 'descending'
    // Data from a server or a framework: cancel the event and order the rows yourself.
    if (!host.dispatchEvent(new CustomEvent('sort', {detail:{column:at, name, direction}, bubbles:true, cancelable:true}))) return mark(th, direction)
    const value = row => { const cell = row.cells[at]; return (cell?.dataset.value ?? cell?.textContent ?? '').trim() }
    for (const body of table.tBodies) {
      const rows = [...body.rows], filled = rows.map(value).filter(Boolean)
      const numbers = filled.length && filled.every(text => plain.test(text))
      const number = text => Number(text.replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.'))
      const order = numbers ? (a, b) => number(a) - number(b) : new Intl.Collator(host.closest('[lang]')?.lang || undefined, {numeric:true}).compare
      const old = new Map(rows.map(row => [row, row.getBoundingClientRect().top]))
      // Empty cells stay at the end both ways.
      rows.sort((a, b) => { const x = value(a), y = value(b); return !x || !y ? !x - !y : order(x, y) * (up ? 1 : -1) })
      watch.disconnect()
      body.append(...rows)
      observe()
      if (!still.matches) for (const row of rows) {
        const by = old.get(row) - row.getBoundingClientRect().top
        if (by) row.animate({translate:[`0 ${by}px`, '0 0']}, {duration:260, easing:'cubic-bezier(.2,.9,.25,1)'})
      }
    }
    mark(th, direction)
  }
  function mark(th, direction) {
    for (const head of heads()) if (head !== th) head.removeAttribute('aria-sort')
    th.setAttribute('aria-sort', direction)
  }
  function prepare() {
    const names = heads()
    for (const th of names) {
      const wanted = host.hasAttribute('sortable') && !th.hasAttribute('data-fixed') && (buttons.has(th) || th.textContent.trim())
      if (wanted && !buttons.has(th)) {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.order = ''
        button.onclick = () => sort(th)
        const name = title(th)
        button.setAttribute('aria-label', (host.getAttribute('sort-label') || 'Sort by {name}').replace('{name}', name))
        give(th, 'aria-label', name)
        th.append(button)
        buttons.set(th, button)
      } else if (!wanted && buttons.has(th)) {
        buttons.get(th).remove()
        buttons.delete(th)
        th.removeAttribute('aria-sort')
      }
    }
    if (host.hasAttribute('stack')) {
      // Rows drawn as cards would stop being a table for some screen readers.
      for (const node of [table, ...table.querySelectorAll('thead, tbody, tfoot, tr, td')]) give(node, 'role', roles[node.tagName])
      for (const th of table.querySelectorAll('th')) give(th, 'role', th.closest('thead') ? 'columnheader' : 'rowheader')
      for (const body of table.tBodies) for (const row of body.rows) for (const cell of row.cells) if (cell.tagName === 'TD' && names[cell.cellIndex]) give(cell, 'data-label', title(names[cell.cellIndex]))
    }
    fit()
  }
  // The keyboard has to reach a table that scrolls sideways.
  let reach = false
  function fit() {
    const scrolls = host.scrollWidth > host.clientWidth + 1
    if (scrolls === reach) return
    reach = scrolls
    if (scrolls) {
      give(host, 'tabindex', '0')
      give(host, 'role', 'region')
      if (!host.hasAttribute('aria-labelledby')) give(host, 'aria-label', table.caption?.textContent.trim() || host.getAttribute('label') || 'Table')
    } else for (const name of ['tabindex', 'role', 'aria-label']) {
      const at = added.findIndex(([node, own]) => node === host && own === name)
      if (at >= 0) { host.removeAttribute(name); added.splice(at, 1) }
    }
  }
  const watch = new MutationObserver(prepare)
  const observe = () => {
    watch.observe(host, {attributeFilter:['sortable', 'stack', 'style']})
    watch.observe(table, {childList:true, subtree:true})
  }
  const size = new ResizeObserver(fit)
  size.observe(host)
  prepare()
  watch.takeRecords()
  observe()
  return () => {
    watch.disconnect()
    size.disconnect()
    for (const button of buttons.values()) button.remove()
    for (const [node, name] of added) node.removeAttribute(name)
  }
}
