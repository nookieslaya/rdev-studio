import {numberSetting} from '../motion.js'

export function connectPile(host) {
  const controller = new AbortController()
  const {signal} = controller
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v,a,b) => Math.min(b, Math.max(a,v))
  const num = numberSetting(host)

  let box = host.parentElement
  while (box && !/auto|scroll|overlay/.test(getComputedStyle(box).overflowY)) box = box.parentElement

  let cards = []
  let frame = 0, fits = true
  const numShade = () => {
    const v = getComputedStyle(host).getPropertyValue('--pile-shade').trim()
    return v && +v >= 0 && +v <= 1 ? +v : .22
  }
  const draw = () => {
    frame = 0
    if (!cards.length) return
    const top = parseFloat(getComputedStyle(cards[0]).top) || 0
    const tops = cards.map(card => card.getBoundingClientRect().top - (box ? box.getBoundingClientRect().top + box.clientTop : 0))
    cards.forEach((card, i) => {
      let depth = 0
      if (fits && !still.matches) for (let j = i + 1; j < cards.length; j++) {
        const rest = parseFloat(getComputedStyle(cards[j]).top) || top
        depth += clamp(1 - (tops[j] - rest) / card.offsetHeight, 0, 1)
      }
      card.style.setProperty('--pile-scale', Math.max(0, 1 - depth * num('scale',.045,0,1)))
      card.style.setProperty('--pile-dark', Math.min(.5, depth * numShade()))
    })
  }
  let visible = false
  const ask = () => {
    if (visible && !document.hidden) frame ||= requestAnimationFrame(draw)
  }
  const io = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    ask()
  })
  io.observe(host)
  document.addEventListener('visibilitychange', ask, {signal})
  const size = () => {
    host.removeAttribute('flat')
    fits = cards.every(card => card.offsetHeight + (parseFloat(getComputedStyle(card).top) || 0) <= (box ? box.clientHeight : innerHeight))
    host.toggleAttribute('flat', !fits || still.matches); ask()
  }
  const ro = new ResizeObserver(size); ro.observe(host); if (box) ro.observe(box)
  const clean = card => {
    ro.unobserve(card)
    for (const key of ['scale','index','dark']) card.style.removeProperty('--pile-' + key)
  }
  const collect = () => {
    const next = [...host.children]
    cards.filter(card => !next.includes(card)).forEach(clean)
    next.filter(card => !cards.includes(card)).forEach(card => ro.observe(card))
    cards = next
    cards.forEach((card, i) => card.style.setProperty('--pile-index', i))
    size()
  }
  collect()
  const list = new MutationObserver(collect)
  list.observe(host, {childList:true})
  addEventListener('resize', size, {signal}); (box || window).addEventListener('scroll', ask, {passive: true, signal})
  still.addEventListener('change', size, {signal})
  const settings = new MutationObserver(size)
  settings.observe(host, {attributes:true, attributeFilter:['scale','style']})
  signal.onabort = () => {
    io.disconnect()
    settings.disconnect()
    ro.disconnect()
    cancelAnimationFrame(frame)
    host.removeAttribute('flat')
    list.disconnect()
    cards.forEach(clean)
  }
  return () => controller.abort()
}
