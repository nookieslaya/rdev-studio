// Keeps five cards inside the preview: the widest allowed card depends on the stage and the fan angle.
// Returns a function that goes back to the default width.
export function fitFan(stage, step, card) {
  const preferred = Number(card.defaultValue)
  const widest = Number(card.max)
  let wanted = preferred
  let fitting = false
  const limit = degrees => {
    const angle = 2 * degrees * Math.PI / 180
    // Cards are 5 / 7 and turn around a point 270% below their top. The rest is room for the lift.
    return Math.min(widest, Math.floor(stage.clientWidth * .94 / (7.82 * Math.sin(angle) + Math.cos(angle))))
  }
  function fit() {
    if (!stage.clientWidth) return
    const before = card.value + '/' + card.max
    card.max = limit(step.value)
    card.defaultValue = Math.min(preferred, limit(step.defaultValue))
    card.value = wanted
    if (before === card.value + '/' + card.max) return
    fitting = true
    card.dispatchEvent(new Event('input', { bubbles: true }))
    fitting = false
  }
  card.addEventListener('input', () => {
    if (!fitting) wanted = card.value === card.defaultValue ? preferred : Number(card.value)
  })
  step.addEventListener('input', fit)
  // A new card width changes the stage height, so wait for the next frame.
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(stage)
  fit()
  return () => { wanted = preferred; fit() }
}
