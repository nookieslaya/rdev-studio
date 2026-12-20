import {numberSetting} from '../motion.js'

const entrances = {
  rise: (i,d) => [{opacity: 0, transform: `translateY(${d}px)`}, {opacity: 1, transform: 'none'}],
  wipe: (i,d,r) => [{opacity: 1, clipPath: `inset(100% 0 0 0 round ${r})`, transform: `translateY(${d*30/56}px)`}, {opacity: 1, clipPath: `inset(0 0 0 0 round ${r})`, transform: 'none'}],
  focus: () => [{opacity: 0, filter: 'blur(18px)', transform: 'scale(1.06)'}, {opacity: 1, filter: 'blur(0)', transform: 'none'}],
  deal: (i,d) => [{opacity: 0, transform: `translate(${i % 2 ? d*1.25 : -d*1.25}px, ${d*90/56}px) rotate(${i % 2 ? 9 : -9}deg)`}, {opacity: 1, transform: 'none'}]
}
export function connectReveal(host) {
  const controller = new AbortController()
  const {signal} = controller
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const num = numberSetting(host)

  let box = host.parentElement
  while (box && !/auto|scroll|overlay/.test(getComputedStyle(box).overflowY)) box = box.parentElement

  const items = [...host.children], waiting = new Set(), running = new Map()
  const clear = item => {
    waiting.delete(item)
    io.unobserve(item)
    running.get(item)?.cancel()
    running.delete(item)
  }
  const show = list => list.forEach((item,i) => {
    clear(item)
    if (still.matches) return
    const make = Object.hasOwn(entrances, host.getAttribute('effect')) && entrances[host.getAttribute('effect')] || entrances.rise
    const style = getComputedStyle(item)
    const corners = ['TopLeft','TopRight','BottomRight','BottomLeft'].map(k => style['border'+k+'Radius'].split(' '))
    const radius = corners.map(([x]) => x).join(' ') + ' / ' + corners.map(([x,y]) => y || x).join(' ')
    running.set(item, item.animate(make(items.indexOf(item), num('distance',56), radius), {
      duration:num('duration',900), delay:i*num('stagger',90), easing:'cubic-bezier(.16,1,.3,1)', fill:'backwards'
    }))
  })
  const io = new IntersectionObserver(entries => show(entries.filter(e => e.isIntersecting && waiting.has(e.target)).map(e => e.target)), {root:box, rootMargin:'0px 0px -12% 0px'})
  const bottom = box ? box.getBoundingClientRect().bottom : innerHeight
  if (!still.matches) for (const item of items) if (item.getBoundingClientRect().top >= bottom && !item.matches(':focus-within')) {
    running.set(item,item.animate([{opacity:0},{opacity:0}],{duration:0,fill:'forwards'}))
    waiting.add(item)
    io.observe(item)
  }
  host.addEventListener('focusin', e => items.filter(i => i.contains(e.target)).forEach(clear), {signal})
  const finish = () => items.forEach(clear)
  still.addEventListener('change', finish, {signal})
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) items.filter(item => !waiting.has(item)).forEach(clear)
  }, {signal})
  addEventListener('beforeprint', finish, {signal})
  host.play = () => show(items.filter(item => item.parentNode === host))
  signal.onabort = () => { finish(); io.disconnect(); delete host.play }
  return () => controller.abort()
}
