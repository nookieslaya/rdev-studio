export function setup(host, on, preference, number, set, id) {
  const [list, ...panels] = host.children
  if (!list) return
  const tabs = [...list.querySelectorAll('button')]
  const enabled = tabs.filter(t => !t.disabled)
  if (!enabled.length || tabs.length !== panels.length) return
  set(list, {role:'tablist'})
  const line = document.createElement('span')
  line.className = 'tabs-line'
  list.append(line)
  let current
  function move() {
    line.style.width = current.offsetWidth + 'px'
    line.style.left = current.offsetLeft + 'px'
  }
  function select(tab) {
    if (tab.disabled || current === tab) return
    const notify = !!current
    current = tab
    tabs.forEach((t,i) => {
      t.tabIndex = t === tab ? 0 : -1
      t.setAttribute('aria-selected', t === tab)
      panels[i].hidden = t !== tab
    })
    move()
    if (notify) host.dispatchEvent(new CustomEvent('change', {bubbles:true, detail:{selected:tabs.indexOf(tab)}}))
  }
  const resize = new ResizeObserver(move)
  resize.observe(list)
  tabs.forEach((tab,i) => {
    const panel = panels[i]
    set(panel, {id:panel.id || id+'-p'+i, role:'tabpanel', tabindex:0, hidden:''})
    set(tab, {id:tab.id || id+'-t'+i, role:'tab', 'aria-controls':panel.id, 'aria-selected':false, tabindex:-1})
    set(panel, {'aria-labelledby':tab.id})
    resize.observe(tab)
    on(tab,'focus',() => select(tab))
    on(tab,'click',() => select(tab))
    on(tab,'keydown', e => {
      const n = enabled.length, j = enabled.indexOf(tab)
      const step = getComputedStyle(list).direction === 'rtl' ? -1 : 1
      const next = {Home:0, End:n-1, ArrowLeft:(j-step+n)%n, ArrowRight:(j+step+n)%n}[e.key]
      if (enabled[next]) {
        e.preventDefault()
        enabled[next].focus()
      }
    })
  })
  const start = tabs[number('selected', -1, 0, tabs.length - 1)]
  select(enabled.includes(start) ? start : enabled[0])
  return () => { resize.disconnect(); line.remove() }
}
