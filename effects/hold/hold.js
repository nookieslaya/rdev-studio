import { check } from '../button.js'
import { numberSetting } from '../motion.js'
export function setup({ host, b, listen, cleanup, point, add, press, status }) {
  const duration = numberSetting(host)('duration', 1300, 400, 10000)
  let fill = add('hold-fill'),
    tick = add('hold-check'),
    message = status(),
    timer,
    reset,
    holding = false
  tick.innerHTML = check
  let hint =
    'Hold for ' + duration / 1000 + ' seconds with pointer, Space or Enter.'
  message.id = 'hold-' + Math.random().toString(36).slice(2)
  message.textContent = hint
  let old = b.getAttribute('aria-describedby')
  b.setAttribute('aria-describedby', ((old || '') + ' ' + message.id).trim())
  function clear() {
    fill.style.scale = 0
    tick.hidden = true
  }
  clear()
  listen('click', (e) => e.preventDefault())
  listen('keydown', (e) => {
    if ([' ', 'Enter'].includes(e.key)) e.preventDefault()
  })
  press(
    (e) => {
      if (!tick.hidden || b.disabled) return
      holding = true
      message.textContent = hint
      let [x, y] = point(e)
      fill.style.left = x * 100 + '%'
      fill.style.top = y * 100 + '%'
      fill.style.transitionDuration = duration + 'ms'
      fill.style.scale = 1
      timer = setTimeout(() => {
        if (b.disabled || document.hidden) {
          holding = false
          clear()
          return
        }
        holding = false
        tick.hidden = false
        message.textContent = 'Confirmed.'
        reset = setTimeout(() => {
          clear()
          message.textContent = hint
        }, 1800)
        host.dispatchEvent(new CustomEvent('confirm', { bubbles: true }))
      }, duration)
    },
    () => {
      if (!holding) return
      holding = false
      clearTimeout(timer)
      fill.style.transitionDuration = '280ms'
      clear()
    },
  )
  cleanup(() => {
    clearTimeout(timer)
    clearTimeout(reset)
    if (old === null) b.removeAttribute('aria-describedby')
    else b.setAttribute('aria-describedby', old)
  })
}
