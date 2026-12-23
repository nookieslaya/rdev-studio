export function connect(root) {
  const passcode = root.querySelector('rdev-passcode')
  let timer
  function check(event) {
    passcode.wait('Checking the code')
    timer = setTimeout(() => {
      if (event.detail.code === '246810') passcode.done('Code accepted')
      else passcode.fail('That code is not right. Type it again.')
    }, 900)
  }
  passcode.addEventListener('complete', check)
  return () => { clearTimeout(timer); passcode.removeEventListener('complete', check) }
}
