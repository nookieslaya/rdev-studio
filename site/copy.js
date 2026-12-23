// Copy the code shown on the page. Without clipboard access, select it instead.
export function connectCopy(button, code) {
  const label = button.querySelector('span')
  const name = label.textContent
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code.textContent.trimEnd()); label.textContent = 'Copied' }
    catch { getSelection().selectAllChildren(code); label.textContent = 'Selected' }
    setTimeout(() => { label.textContent = name }, 1800)
  })
}
