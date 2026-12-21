export function connect(root) {
  const submit = root.querySelector('rdev-submit')
  let attempts = 0
  submit.action = signal => new Promise((resolve, reject) => {
    const finish = ++attempts % 3 ? resolve : reject
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      finish()
    }, 1400)
    signal.addEventListener('abort', cancel, {once:true})
    function cancel() {
      clearTimeout(timer)
      reject()
    }
  })
  return () => delete submit.action
}
