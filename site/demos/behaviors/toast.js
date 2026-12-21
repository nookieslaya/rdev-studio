export function connect(root) {
  const toast = root.querySelector('rdev-toast')
  const button = root.querySelector('.rift button')
  button.onclick = () => toast.show('Settings saved', 'Undo', () => toast.show('Save undone'))
  return () => { button.onclick = null }
}
