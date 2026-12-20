export function connect(root) {
  const button = root.querySelector('.scene button')
  button.onclick = () => { button.textContent = 'Reminder set' }
  const time = root.querySelector('time')
  const end = Date.now() + 12 * 86400000
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false, active = true, timer
  function tick() {
    clearTimeout(timer)
    if (!active || !time.isConnected) return
    const seconds = Math.max(0, Math.floor((end - Date.now()) / 1000))
    time.textContent = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ]
      .map((n) => String(n).padStart(2, '0'))
      .join(' : ')
    if (seconds && visible && !document.hidden && !preference.matches) timer = setTimeout(tick, 1000)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    tick()
  })
  observer.observe(time)
  preference.addEventListener('change', tick)
  document.addEventListener('visibilitychange', tick)
  tick()
  return () => {
    active = false
    button.onclick = null
    clearTimeout(timer)
    observer.disconnect()
    preference.removeEventListener('change', tick)
    document.removeEventListener('visibilitychange', tick)
  }
}
