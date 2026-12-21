import { svg, check } from '../button.js'
export function setup({ host, b, listen, cleanup, add, animate, status, signal }) {
  let message = status(),
    mark = add('submit-mark'),
    timer,
    busy = false
  function finish(ok) {
    if (!busy) return
    busy = false
    host.dataset.state = ok ? 'success' : 'error'
    message.textContent = ok
      ? 'Saved successfully.'
      : 'Something went wrong. Please try again.'
    mark.innerHTML = ok ? check : svg('M6 6l12 12M18 6L6 18')
    animate(
      b,
      ok
        ? { scale: [0.88, 1.08, 1] }
        : { translate: ['0', '-6px', '6px', '-4px', '4px', '0'] },
      360,
    )
    timer = setTimeout(restore, 1600)
  }
  function restore() {
    delete host.dataset.state
    b.disabled = false
    mark.replaceChildren()
  }
  host.done = () => finish(true)
  host.fail = () => finish(false)
  listen('click', (e) => {
    e.preventDefault()
    if (host.dataset.state || (b.form && !b.form.reportValidity())) return
    busy = true
    host.dataset.state = 'busy'
    b.disabled = true
    message.textContent = 'Saving…'
    if (typeof host.action === 'function') {
      const action = host.action
      Promise.resolve()
        .then(() => {
          if (!signal.aborted) return action.call(host, signal)
        })
        .then(host.done, host.fail)
    }
  })
  cleanup(() => {
    busy = false
    clearTimeout(timer)
    if (host.dataset.state) restore()
    delete host.done
    delete host.fail
  })
}
