// Put a live example of an effect into a stage, in the gallery or in the menu.
export function mountEffect(stage, effect) {
  stage.classList.toggle('tile-full', !!effect.full)
  stage.style.background = effect.stage ?? ''
  stage.replaceChildren()
  if (effect.category !== 'forms') { stage.innerHTML = effect.tile; return }
  const form = document.createElement('form')
  form.className = 'tile-form'
  form.setAttribute('aria-label', effect.title)
  form.noValidate = true
  form.innerHTML = effect.tile
  form.addEventListener('submit', event => event.preventDefault())
  form.querySelector('[data-save]')?.addEventListener('click', () => {
    const receipt = form.querySelector('rdev-receipt')
    receipt.textContent = ''
    requestAnimationFrame(() => { receipt.textContent = 'Changes saved.' })
  })
  stage.append(form)
}
