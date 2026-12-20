export function connect(root) {
  const demo = root.querySelector('.autoplay-demo')
  const autoplay = demo.querySelector('rdev-autoplay')
  const sliders = [...demo.querySelectorAll('input')]
  function paint() {
    for (const input of sliders) {
      input.closest('label').querySelector('output').value = input.value
      input.style.setProperty('--fill', (input.value - input.min) / (input.max - input.min) * 100 + '%')
    }
    demo.querySelector('img').style.filter = sliders.map(input => `${input.name}(${input.value})`).join(' ')
  }
  autoplay.addEventListener('input', paint)
  paint()

  return () => autoplay.removeEventListener('input', paint)
}
