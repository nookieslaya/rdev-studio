export function setup(host, on, reduced, setting) {
  const dialog = host.querySelector('dialog')
  if (!dialog) return
  let opener, animation, closing, outside

  function stop() {
    animation?.cancel()
    animation = null
    if (closing) {
      closing = false
      dialog.close()
      // Return focus only if nothing else took it meanwhile.
      const lost = !document.activeElement || document.activeElement === document.body
      if (lost && opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }

  function play(reverse) {
    if (animation && reverse) {
      if (!closing) {
        closing = true
        animation.reverse()
      }
      return
    }
    animation?.cancel()
    closing = reverse
    const duration = setting('duration', 310, 0, 1200)
    if (!duration || reduced.matches || document.hidden || !opener?.isConnected) return stop()
    const a = opener.getBoundingClientRect()
    const b = dialog.getBoundingClientRect()
    const x = (b.width - a.width) / 2
    const y = (b.height - a.height) / 2
    const frames = [
      { translate: (a.x-b.x-x) + 'px ' + (a.y-b.y-y) + 'px',
        clipPath: 'inset(' + y + 'px ' + x + 'px round 26px)', opacity: .6 },
      { translate: '0px 0px', clipPath: 'inset(0px 0px round 20px)', opacity: 1 }
    ]
    animation = dialog.animate(reverse ? frames.reverse() : frames, {
      duration, fill: 'both', easing: 'cubic-bezier(.22,.72,.2,1)'
    })
    animation.onfinish = e => { if (animation === e.target) stop() }
  }

  on(host, 'click', e => {
    const button = e.target.closest('button')
    if (!button) return
    if (button.getAttribute('commandfor') === dialog.id && !dialog.open) {
      e.preventDefault()
      opener = button
      dialog.showModal()
      play(false)
    } else if (button.matches('[data-close]')) {
      e.preventDefault()
      play(true)
    }
  })
  on(dialog, 'cancel', e => {
    e.preventDefault()
    play(true)
  })
  function backdrop(e) {
    const r = dialog.getBoundingClientRect()
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right ||
      e.clientY < r.top || e.clientY > r.bottom)
  }
  on(dialog, 'pointerdown', e => { outside = backdrop(e) })
  on(dialog, 'click', e => { if (outside && backdrop(e)) play(true) })
  on(dialog, 'close', () => { if (!dialog.open) stop() })
  on(reduced, 'change', stop)
  on(window, 'resize', stop)
  on(document, 'visibilitychange', stop)
  host.dismiss = () => { if (dialog.open) play(true) }
  return () => {
    delete host.dismiss
    closing = false
    stop()
    dialog.close()
  }
}
