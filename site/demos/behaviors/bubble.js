export function connect(root) {
  const photos = ['balloons', 'fox', 'sun-parrot', 'cabin-2x', 'eruption']
  const image = root.querySelector('img')
  const bubble = root.querySelector('rdev-bubble')
  function change({detail}) {
    root.querySelector('h3').textContent = detail.item.textContent
    image.src = new URL(photos[detail.value] + '.webp', image.src)
  }
  bubble.addEventListener('change', change)
  return () => bubble.removeEventListener('change', change)
}
