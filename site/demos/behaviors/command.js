export function connect(root) {
  const command = root.querySelector('rdev-command'), note = root.querySelector('.part-card > [role=status]')
  const run = event => { note.textContent = 'You chose: ' + event.detail.title }
  command.addEventListener('run', run)
  return () => command.removeEventListener('run', run)
}
