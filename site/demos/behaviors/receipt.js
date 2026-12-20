export function connect(root) {
  const form = root.querySelector('form')
  const receipt = form.querySelector('rdev-receipt')
  const field = form.elements.namedItem('preset')
  function clear() {
    receipt.textContent = ''
    field.setCustomValidity('')
  }
  form.addEventListener('input', clear)
  form.addEventListener('reset', clear)
  function submit(event) {
    event.preventDefault()
    try {
      sessionStorage.setItem('rdev-demo-preset', field.value)
      receipt.textContent = `Preset “${field.value}” saved.`
    } catch {
      receipt.textContent = ''
      field.setCustomValidity('Saving is not available in this tab.')
      field.reportValidity()
      field.setCustomValidity('')
    }
  }
  form.addEventListener('submit', submit)
  return () => {
    form.removeEventListener('input', clear)
    form.removeEventListener('reset', clear)
    form.removeEventListener('submit', submit)
  }
}
