// Keep the preferred size in panel state and clamp only the preview.
export function fitFan(stage, host) {
  const hero = host.localName === 'rdev-heroes'
  const angle = document.querySelector('[name="--fan-step"]')
  const card = document.querySelector('[name="--fan-card"]')
  const widest = +card.max
  let values
  function fit() {
    if (!stage.clientWidth || !values) return
    const degrees = parseFloat(values.get('--fan-step') ?? getComputedStyle(host).getPropertyValue('--fan-step')) || 12
    const radians = 2 * degrees * Math.PI / 180
    const limit = Math.floor(stage.clientWidth * .94 / (7.82 * Math.sin(radians) + Math.cos(radians)))
    card.max = Math.min(widest, limit)
    card.value = parseFloat(values.get('--fan-card') ?? (hero ? 160 : 200))
    angle.value = degrees
    for (const input of [angle, card]) input.parentElement.refresh?.()
    host.style.setProperty('--fan-card', card.value + 'px')
  }
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(stage)
  return current => {
    values = current
    stage.fanValues = current
    fit()
  }
}
