export function connect(root) {
  const button = root.querySelector('.scene button')
  const message = root.querySelector('.orbit') ? 'Pro selected' : 'Ridge trail · 36 km'
  button.onclick = () => { button.textContent = message }
  return () => { button.onclick = null }
}
