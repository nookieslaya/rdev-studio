// Without a function of yours the preset stays in this browser.
function savePreset(preset) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rdev-studio-presets', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('presets', {autoIncrement: true})
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction('presets', 'readwrite')
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
      transaction.objectStore('presets').add(preset)
      db.close()
    }
  })
}

export function connectPreset(host) {
  const form = host.querySelector('form')
  if (!form) return
  const events = new AbortController()
  const options = {signal: events.signal}
  const button = form.querySelector('button[type=submit]')
  const receipt = form.querySelector('rdev-receipt')
  const error = form.querySelector('[role=alert]')
  const {power, image} = form.elements
  let saving = false

  function refresh() {
    const strength = power.value + '%'
    form.querySelector('[data-value]').textContent = strength
    power.setAttribute('aria-valuetext', strength)
    receipt.textContent = error.textContent = ''
  }
  form.addEventListener('input', refresh, options)
  form.addEventListener('reset', event => {
    if (saving) event.preventDefault()
    else queueMicrotask(refresh)
  }, options)
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (saving) return
    const title = form.elements.namedItem('title')
    const preset = {name: title.value.trim(), intensity: power.valueAsNumber, thumbnail: image.files[0] ?? null}
    saving = true
    refresh()
    title.readOnly = power.disabled = image.disabled = true
    button.setAttribute('aria-disabled', 'true')
    button.textContent = 'Saving…'
    try {
      await (host.save ?? savePreset)(preset)
      receipt.textContent = `Preset “${preset.name}” saved.`
    } catch {
      error.textContent = 'Saving failed. Try again.'
    } finally {
      title.readOnly = power.disabled = image.disabled = false
      button.removeAttribute('aria-disabled')
      button.textContent = 'Save preset'
      saving = false
    }
  }, options)
  return () => events.abort()
}
