export function connectAperture(host, button) {
  const controller = new AbortController()
  const options = {signal:controller.signal}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const back = button.querySelector('.back')
  const svg = button.querySelector('svg')
  const mechanism = svg.querySelector('.mechanism')
  const leaf = svg.querySelector('#leaf')
  const lip = svg.querySelector('#lip')
  let progress = 0
  let target = 0
  let frame = 0
  let hover = false
  let pinned = false

  function draw() {
    // Switch photographs only while the six leaves meet in the middle.
    const covered = .39
    const release = .45
    back.style.clipPath = progress < (covered + release) / 2 ? 'inset(50%)' : 'none'
    svg.style.visibility = progress > 0 && progress < 1 ? 'visible' : 'hidden'
    if (progress === 0 || progress === 1) return

    const x = button.clientWidth / 2
    const y = button.clientHeight / 2
    const opening = progress < covered ? 1 - progress / covered : Math.max(0, (progress - release) / (1 - release))
    const drive = (1 - Math.cos(opening * Math.PI)) / 2
    const maxAngle = 52 * Math.PI / 180
    const angle = drive * maxAngle
    const farthest = Math.hypot(x, y)
    const scale = (farthest + 3) / (100 * Math.sin(maxAngle))
    mechanism.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)

    // The working edge swings about a fixed pin at (100, 0). Its intersections
    // with the two neighbouring leaves form the corners of the aperture.
    const normal = Math.PI / 2 - angle
    const apothem = 100 * Math.sin(angle)
    const radius = apothem / Math.cos(Math.PI / 6)
    const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)]
    const near = polar(radius, normal - Math.PI / 6)
    const far = polar(radius, normal + Math.PI / 6)
    const crown = polar(apothem * 1.075, normal)
    const nextPin = polar(100, Math.PI / 3)
    const edge = `M${far} Q${crown} ${near} L100,0`
    leaf.setAttribute('d', `${edge} A100,100 0 0 1 ${nextPin} Z`)
    lip.setAttribute('d', edge)
  }

  function animate() {
    cancelAnimationFrame(frame)
    const start = progress
    const end = target
    const duration = Number(host.getAttribute('duration') ?? 680)
    const time = motion.matches ? 0 : Math.max(0, Math.min(3000, Number.isFinite(duration) ? duration : 680)) * Math.abs(end - start)
    const since = performance.now()
    function tick(now) {
      const t = time ? Math.min(1, (now - since) / time) : 1
      progress = t === 1 ? end : start + (end - start) * t
      draw()
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    tick(since)
  }

  function update() {
    const next = Number(hover || pinned)
    button.setAttribute('aria-pressed', String(pinned))
    if (next === target) return
    target = next
    animate()
  }
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return
    hover = true
    update()
  }, options)
  button.addEventListener('pointerleave', () => { hover = false; update() }, options)
  button.addEventListener('click', () => {
    pinned = !pinned
    hover = false
    update()
  }, options)
  button.addEventListener('keydown', event => {
    if (event.key === 'Escape') { pinned = hover = false; update() }
  }, options)
  motion.addEventListener('change', animate, options)
  // A reconnected element starts again from the first photo.
  button.setAttribute('aria-pressed', 'false')
  draw()
  return () => { cancelAnimationFrame(frame); controller.abort() }
}
