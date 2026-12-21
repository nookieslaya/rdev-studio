export function connect(root) {
  const meter = root.querySelector('progress')
  const button = root.querySelector('.rift button')
  button.onclick = () => {
    if (meter.value === 100) meter.removeAttribute('value')
    else meter.value = meter.value === 35 ? 100 : 35
  }
  return () => { button.onclick = null }
}
