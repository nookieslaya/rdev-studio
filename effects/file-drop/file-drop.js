export function connectFileDrop(host) {
  const events = new AbortController()
  const options = {signal: events.signal}
  let depth = 0
  const clear = () => {
    depth = 0
    host.removeAttribute('data-file-over')
  }

  function handleDrag(event) {
    const transfer = event.dataTransfer
    if (!transfer?.types.includes('Files')) return
    const input = host.querySelector('input[type=file]')
    if (!input) return
    event.preventDefault()
    if (input.matches(':disabled')) {
      transfer.dropEffect = 'none'
      clear()
      return
    }
    transfer.dropEffect = 'copy'
    if (event.type === 'dragenter') depth++
    host.setAttribute('data-file-over', '')
    if (event.type !== 'drop') return
    clear()
    if (!transfer.files.length) return
    if (input.multiple || transfer.files.length === 1) {
      input.files = transfer.files
    } else {
      const selection = new DataTransfer()
      selection.items.add(transfer.files[0])
      input.files = selection.files
    }
    for (const type of ['input', 'change']) {
      input.dispatchEvent(new Event(type, {bubbles: true, composed: true}))
    }
  }

  for (const type of ['dragenter', 'dragover', 'drop']) host.addEventListener(type, handleDrag, options)
  host.addEventListener('dragleave', () => { if (--depth <= 0) clear() }, options)
  host.addEventListener('dragend', clear, options)
  return () => { events.abort(); clear() }
}
