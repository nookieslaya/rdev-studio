// "Ask Ida to call you" goes straight to the phone field.
export function connect(page) {
  const link = page.querySelector('a[href="#phone"]')
  const focus = event => {
    event.preventDefault()
    page.querySelector('#phone').focus()
  }
  link.addEventListener('click', focus)
  return () => link.removeEventListener('click', focus)
}
