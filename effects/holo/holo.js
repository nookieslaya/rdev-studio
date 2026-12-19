const steps = {ArrowLeft:[-.25, 0], ArrowRight:[.25, 0], ArrowUp:[0, -.25], ArrowDown:[0, .25]}
const clamp = value => Math.max(-1, Math.min(1, value))
const SIZE = 420
const textures = new Map()

// Textures are drawn once per page. A fixed seed keeps every card identical between visits.
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

// Draw a shape on all nine neighbouring tiles so the texture repeats without seams.
function wrapped(draw) {
  for (const dx of [-SIZE, 0, SIZE]) for (const dy of [-SIZE, 0, SIZE]) draw(dx, dy)
}

function drawCosmos(ctx, next) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 14; i++) {
    const x = next() * SIZE, y = next() * SIZE, r = 70 + next() * 90, hue = next() * 360
    wrapped((dx, dy) => {
      const cloud = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r)
      cloud.addColorStop(0, `hsl(${hue} 85% 42% / .8)`)
      cloud.addColorStop(1, 'transparent')
      ctx.fillStyle = cloud
      ctx.fillRect(0, 0, SIZE, SIZE)
    })
  }
  for (let i = 0; i < 520; i++) {
    const x = next() * SIZE, y = next() * SIZE, r = .4 + next() ** 6 * 2
    ctx.fillStyle = `hsl(${next() * 360} 85% ${60 + next() * 30}%)`
    wrapped((dx, dy) => {
      ctx.beginPath()
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  // Four-pointed glints stand out between the fine dust.
  for (let i = 0; i < 26; i++) {
    const x = next() * SIZE, y = next() * SIZE, r = 5 + next() * 9
    ctx.fillStyle = `hsl(${next() * 360} 90% 82%)`
    wrapped((dx, dy) => {
      ctx.beginPath()
      for (let point = 0; point < 8; point++) {
        const reach = point % 2 ? r * .12 : r
        ctx.lineTo(x + dx + Math.cos(point * Math.PI / 4) * reach, y + dy + Math.sin(point * Math.PI / 4) * reach)
      }
      ctx.fill()
    })
  }
}

function drawCracked(ctx, next) {
  const cells = 9
  const step = SIZE / cells
  const points = Array.from({length:cells * cells}, (_, i) => ({
    x:(i % cells + .08 + next() * .84) * step, y:(Math.floor(i / cells) + .08 + next() * .84) * step,
    hue:next() * 360, light:.12 + next() ** 1.6 * .5
  }))
  const image = ctx.createImageData(SIZE, SIZE)
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const cx = Math.floor(x / step), cy = Math.floor(y / step)
    let nearest, first = Infinity, second = Infinity
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const gx = cx + i, gy = cy + j
      const point = points[(gy + cells) % cells * cells + (gx + cells) % cells]
      const distance = Math.hypot(point.x + Math.floor(gx / cells) * SIZE - x, point.y + Math.floor(gy / cells) * SIZE - y)
      if (distance < first) { second = first; first = distance; nearest = point }
      else if (distance < second) second = distance
    }
    const edge = second - first < 1.6
    const channel = offset => {
      const k = (offset + nearest.hue / 30) % 12
      return 255 * (nearest.light - .75 * Math.min(nearest.light, 1 - nearest.light) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
    }
    image.data.set(edge ? [190, 190, 190, 255] : [channel(0), channel(8), channel(4), 255], (y * SIZE + x) * 4)
  }
  ctx.putImageData(image, 0, 0)
}

function texture(pattern) {
  if (!textures.has(pattern)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    const draw = pattern === 'cracked' ? drawCracked : drawCosmos
    draw(canvas.getContext('2d'), random(25))
    textures.set(pattern, `url(${canvas.toDataURL()})`)
  }
  return textures.get(pattern)
}

export function connectHolo(host, card) {
  const events = new AbortController()
  const options = {signal:events.signal}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const foil = card.querySelector('.foil')
  const image = foil.querySelector('style') ?? foil.appendChild(document.createElement('style'))
  const now = {x:0, y:0, on:0}
  const goal = {x:0, y:0, on:0}
  let frame = 0
  let last = 0

  function paint() {
    const raw = host.getAttribute('tilt')
    const tilt = raw?.trim() && Number.isFinite(Number(raw)) ? Math.max(0, Math.min(30, Number(raw))) : 14
    const values = {
      '--x':now.x, '--y':now.y, '--on':now.on,
      '--px':`${50 + now.x * 50}%`, '--py':`${50 + now.y * 50}%`,
      '--rx':`${-now.y * tilt}deg`, '--ry':`${now.x * tilt}deg`
    }
    for (const [name, value] of Object.entries(values)) card.style.setProperty(name, value)
  }
  function tick(time) {
    const ease = reduced.matches ? 1 : 1 - Math.exp(-Math.min(50, time - last || 16) / 85)
    last = time
    let moving = false
    for (const key of ['x', 'y', 'on']) {
      now[key] += (goal[key] - now[key]) * ease
      if (Math.abs(goal[key] - now[key]) < .002) now[key] = goal[key]
      else moving = true
    }
    paint()
    frame = moving ? requestAnimationFrame(tick) : 0
  }
  function start() {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function aim(x, y) { Object.assign(goal, {x:clamp(x), y:clamp(y), on:1}); start() }
  function rest() { Object.assign(goal, {x:0, y:0, on:0}); start() }
  // Measure the untransformed host, otherwise the tilt would feed back into the pointer position.
  function follow(event) {
    const r = host.getBoundingClientRect()
    if (r.width && r.height) aim((event.clientX - r.left) / r.width * 2 - 1, (event.clientY - r.top) / r.height * 2 - 1)
  }
  function update() {
    const pattern = ['rainbow', 'cracked'].includes(host.getAttribute('pattern')) ? host.getAttribute('pattern') : 'cosmos'
    foil.className = `foil ${pattern}`
    // A plain rule is parsed once. In a CSS variable, the long image address would be parsed on every move.
    const rule = pattern === 'rainbow' ? '' : `.foil::before { background-image: ${texture(pattern)}; }`
    if (image.textContent !== rule) image.textContent = rule
    paint()
  }
  for (const type of ['pointerenter', 'pointerdown', 'pointermove']) host.addEventListener(type, follow, options)
  for (const type of ['pointerleave', 'pointercancel', 'blur']) host.addEventListener(type, rest, options)
  host.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') rest() }, options)
  host.addEventListener('focus', () => { if (host.matches(':focus-visible')) aim(.4, -.4) }, options)
  host.addEventListener('keydown', event => {
    const step = event.target === host && steps[event.key]
    if (!step) return
    event.preventDefault()
    aim(goal.x + step[0], goal.y + step[1])
  }, options)
  update()
  return {update, aim, rest, destroy() { events.abort(); cancelAnimationFrame(frame); frame = 0 }}
}
