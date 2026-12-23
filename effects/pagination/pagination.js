const range = (from, to) => Array.from({length:to - from + 1}, (_, i) => from + i)

// Always the same number of places, so the buttons do not run away from the pointer.
export function places(page, pages, short) {
  const ends = short ? 3 : 5
  if (pages <= ends + 2) return range(1, pages)
  if (page < ends) return [...range(1, ends), 0, pages]
  if (page > pages - ends + 1) return [1, 0, ...range(pages - ends + 1, pages)]
  return [1, 0, ...(short ? [page] : [page - 1, page, page + 1]), 0, pages]
}

export function connectPagination(host) {
  const nav = document.createElement('nav'), list = document.createElement('ol'), block = document.createElement('i')
  nav.dataset.pages = ''
  nav.append(list)
  host.append(nav)
  host.dataset.ready = ''
  let width, drawn
  const whole = (name, fallback) => { const value = Math.floor(Number(host.getAttribute(name))); return value > 0 ? value : fallback }
  const text = (name, fallback) => host.getAttribute(name) || fallback

  function link(page, name, state) {
    const href = host.getAttribute('href')
    const node = document.createElement(href ? 'a' : 'button')
    if (!href) node.type = 'button'
    if (state.off) node.setAttribute('aria-disabled', 'true')
    else if (href) node.href = href.replaceAll('{page}', page)
    if (state.now) node.setAttribute('aria-current', 'page')
    if (state.step) node.dataset.step = state.step
    else node.textContent = page
    node.setAttribute('aria-label', name)
    node.onclick = event => {
      if (state.off || state.now && !href) return
      if (href && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return
      const kept = host.dispatchEvent(new CustomEvent('change', {detail:{page}, bubbles:true, cancelable:true}))
      // With an address the browser opens it. Cancel the event to change the page yourself.
      if (href && kept) return
      event.preventDefault()
      host.setAttribute('page', page)
    }
    return node
  }
  function draw() {
    const pages = whole('pages', 1), page = Math.min(whole('page', 1), pages)
    const focused = nav.contains(document.activeElement) ? document.activeElement.dataset.step ?? 'now' : null
    nav.setAttribute('aria-label', text('label', 'Pages'))
    const word = text('page-label', 'Page {page}')
    const items = [
      link(page - 1, text('previous-label', 'Previous page'), {step:-1, off:page === 1}),
      ...places(page, pages, host.clientWidth < 9 * 48).map(number => number ? link(number, word.replace('{page}', number), {now:number === page}) : Object.assign(document.createElement('span'), {textContent:'…'})),
      link(page + 1, text('next-label', 'Next page'), {step:1, off:page === pages})
    ]
    list.replaceChildren(...items.map(item => { const li = document.createElement('li'); li.append(item); return li }))
    const now = list.querySelector('[aria-current]').parentElement
    list.querySelector('li').prepend(block)
    host.toggleAttribute('data-moves', drawn !== undefined && drawn !== page)
    block.offsetWidth
    block.style.width = now.offsetWidth + 'px'
    block.style.translate = now.offsetLeft + 'px'
    drawn = page
    if (focused) {
      const target = focused === 'now' ? null : list.querySelector(`[data-step="${focused}"]:not([aria-disabled])`)
      ;(target ?? list.querySelector('[aria-current]')).focus()
    }
  }
  const size = new ResizeObserver(([{contentRect}]) => {
    if (contentRect.width === width) return
    width = contentRect.width
    draw()
  })
  size.observe(host)
  const changes = new MutationObserver(draw)
  changes.observe(host, {attributeFilter:['page', 'pages', 'href', 'label', 'page-label', 'previous-label', 'next-label']})
  draw()
  return () => {
    size.disconnect()
    changes.disconnect()
    nav.remove()
    delete host.dataset.ready
    host.removeAttribute('data-moves')
  }
}
