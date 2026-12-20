// Keep the entire swing in the preview, including on narrow stages.
function fitPass(host, stage) {
  const mount = host.parentElement
  const card = host.shadowRoot.querySelector('[part=card]')
  let scale = 1,
    shift = 0
  const observer = new MutationObserver(() => {
    const box = card.getBoundingClientRect()
    const frame = stage.getBoundingClientRect()
    if (frame.width <= 4 || !box.width) return
    const bounds = mount.getBoundingClientRect()
    const pivot = (bounds.left + bounds.right) / 2 - shift
    const left = (box.left - pivot - shift) / scale
    const right = (box.right - pivot - shift) / scale
    scale = Math.min(1, (frame.width - 4) / Math.max(1, right - left))
    shift = Math.max(
      frame.left + 2 - pivot - left * scale,
      Math.min(0, frame.right - 2 - pivot - right * scale),
    )
    mount.style.transform = `translateX(${shift}px) scale(${scale})`
  })
  observer.observe(card, { attributes: true, attributeFilter: ['style'] })
  // On a low stage the strap starts above it, so the whole card stays in view.
  const fitHeight = () => {
    const height = parseFloat(getComputedStyle(stage.parentElement).minHeight)
    const low = stage.clientWidth > 540 && height - mount.offsetHeight
    mount.style.marginTop = Math.min(0, low || 0) + 'px'
  }
  let frame
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(fitHeight)
  })
  resize.observe(host, { box: 'border-box' })
  addEventListener('resize', fitHeight)
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    observer.disconnect()
    removeEventListener('resize', fitHeight)
  }
}

export function connect(root) {
  let active = true, dispose
  customElements.whenDefined('rdev-badge').then(() => {
    if (active) dispose = fitPass(root.querySelector('rdev-badge'), root.querySelector('.scene'))
  })
  return () => {
    active = false
    dispose?.()
  }
}
