export function connect(root) {
  const button = root.querySelector('.scene button')
  button.onclick = () => root.querySelector('dialog').showModal()
  return () => { button.onclick = null }
}
