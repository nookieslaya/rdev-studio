export function connect(root) {
  const photos = ['fox', 'lorikeet', 'balloons', 'ice-cave', 'cabin']
  const image = root.querySelector('img')
  const buttons = root.querySelectorAll('rdev-dock > button')
  buttons.forEach((button, i) => {
    button.onclick = () => {
      image.src = new URL(photos[i] + '.webp', image.src)
      root.querySelector('h3').textContent = button.getAttribute('aria-label')
    }
  })
  return () => buttons.forEach(button => { button.onclick = null })
}
