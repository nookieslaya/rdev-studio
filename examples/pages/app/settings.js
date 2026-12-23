// Send the form to your server here, then say that it worked.
export function connect(page) {
  const form = page.querySelector('.settings')
  const save = event => {
    event.preventDefault()
    page.querySelector('rdev-toast').show('Settings saved')
  }
  form.addEventListener('submit', save)
  return () => form.removeEventListener('submit', save)
}
