const euro = value => '€' + value.toLocaleString('en')

// The bag is kept in this tab. Every page of the shop shows it in the drawer.
const saved = () => {
  try { return JSON.parse(sessionStorage.getItem('bag')) ?? [] } catch { return [] }
}
function drawBag(page) {
  const bag = saved()
  page.querySelector('.count').textContent = bag.reduce((sum, item) => sum + item.count, 0)
  page.querySelector('.lines').replaceChildren(...bag.map((item, index) => {
    const line = document.createElement('div'), about = document.createElement('div')
    const photo = Object.assign(new Image(), {src:`/photos/${item.photo}.webp`, alt:''})
    const name = document.createElement('strong'), kind = document.createElement('small'), cost = document.createElement('b')
    const remove = Object.assign(document.createElement('button'), {type:'button', className:'remove', textContent:'Remove'})
    line.className = 'line'
    name.textContent = item.name
    kind.textContent = `${item.kind}, ${item.count} × ${euro(item.cost)}`
    cost.textContent = euro(item.cost * item.count)
    remove.dataset.index = index
    remove.setAttribute('aria-label', 'Remove ' + item.name)
    about.append(name, kind, remove)
    line.append(photo, about, cost)
    return line
  }))
  page.querySelector('.nothing').hidden = bag.length > 0
  page.querySelector('.total').hidden = !bag.length
  page.querySelector('.total output').textContent = euro(bag.reduce((sum, item) => sum + item.cost * item.count, 0))
}
function setBag(page, bag) {
  sessionStorage.setItem('bag', JSON.stringify(bag))
  drawBag(page)
}
function removeLine(page, event) {
  const button = event.target.closest('.remove')
  if (!button) return
  setBag(page, saved().filter((_, index) => index !== Number(button.dataset.index)))
  page.querySelector('.cart [data-close]').focus()
}

export function connect(page) {
  const events = new AbortController(), {signal} = events
  const filters = page.querySelector('.filters'), limit = page.querySelector('#limit'), goods = page.querySelector('.goods')
  let use = 'all'
  const sift = () => {
    const items = [...goods.children]
    for (const item of items) item.hidden = !(use === 'all' || item.dataset.use === use) || Number(item.dataset.price) > Number(limit.value)
    const shown = items.filter(item => !item.hidden).length
    filters.querySelector('output').textContent = shown === 1 ? '1 thing' : shown + ' things'
    // All seven have a layout of their own.
    goods.classList.toggle('some', shown < items.length)
    page.querySelector('main > rdev-empty').hidden = shown > 0
  }
  filters.querySelector('rdev-segment').addEventListener('change', event => { use = event.detail.value; sift() }, {signal})
  limit.addEventListener('input', sift, {signal})
  page.querySelector('.reset').addEventListener('click', () => {
    limit.value = limit.max
    limit.dispatchEvent(new Event('input', {bubbles:true}))
    filters.querySelector('[value=all]').click()
  }, {signal})
  page.querySelector('.lines').addEventListener('click', event => removeLine(page, event), {signal})
  drawBag(page)
  return () => events.abort()
}
