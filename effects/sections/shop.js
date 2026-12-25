const make = (tag, text) => Object.assign(document.createElement(tag), text === undefined ? {} : {textContent:text})
const euro = value => '€' + value.toLocaleString('en')

// The bag is kept in this tab. Every page of the shop shows it in the drawer.
const saved = () => {
  try { return JSON.parse(sessionStorage.getItem('bag')) ?? [] } catch { return [] }
}

function bag(host, signal) {
  const dialog = host.querySelector('rdev-header rdev-drawer dialog')
  if (!dialog) return () => {}
  const lines = dialog.querySelector('h2 + div'), nothing = dialog.querySelector('rdev-empty'), total = nothing.nextElementSibling
  const opener = host.querySelector('[data-open-drawer]')
  const draw = () => {
    const things = saved()
    opener.querySelector('span').textContent = things.reduce((sum, item) => sum + item.count, 0)
    lines.replaceChildren(...things.map((item, index) => {
      const line = make('div'), about = make('div'), remove = make('button', 'Remove')
      remove.type = 'button'
      remove.dataset.index = index
      remove.setAttribute('aria-label', 'Remove ' + item.name)
      about.append(make('strong', item.name), make('small', `${item.kind}, ${item.count} × ${euro(item.cost)}`), remove)
      line.append(Object.assign(new Image(), {src:item.photo, alt:''}), about, make('b', euro(item.cost * item.count)))
      return line
    }))
    nothing.hidden = things.length > 0
    total.hidden = !things.length
    total.querySelector('output').textContent = euro(things.reduce((sum, item) => sum + item.cost * item.count, 0))
  }
  const save = things => {
    sessionStorage.setItem('bag', JSON.stringify(things))
    draw()
  }
  lines.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    save(saved().filter((_, index) => index !== Number(button.dataset.index)))
    dialog.querySelector('[data-close]').focus()
  }, {signal})
  draw()
  return item => {
    const things = saved(), same = things.find(line => line.name === item.name && line.kind === item.kind)
    if (same) same.count += item.count
    else things.push(item)
    save(things)
    opener.click()
  }
}

// All things: `data-use` and `data-price` of an item decide when it shows.
function shop(host, signal) {
  const main = host.querySelector('main'), form = main?.querySelector('form'), goods = main?.querySelector('ul')
  if (!form || !goods) return
  const limit = form.querySelector('input[type=range]'), nothing = main.querySelector('rdev-empty')
  // Put back into the page, the switch returns to its first choice.
  let use = form.querySelector('[aria-pressed=true]')?.value ?? 'all'
  const sift = () => {
    const items = [...goods.children]
    for (const item of items) item.hidden = !(use === 'all' || item.dataset.use === use) || Number(item.dataset.price) > Number(limit.value)
    const shown = items.filter(item => !item.hidden).length
    form.querySelector('output').textContent = shown === 1 ? '1 thing' : shown + ' things'
    // The complete set has a layout of its own.
    goods.toggleAttribute('data-some', shown < items.length)
    nothing.hidden = shown > 0
  }
  form.addEventListener('change', event => { if (event.target.localName === 'rdev-segment') { use = event.detail.value; sift() } }, {signal})
  limit.addEventListener('input', sift, {signal})
  nothing.querySelector('button').addEventListener('click', () => {
    limit.value = limit.max
    limit.dispatchEvent(new Event('input', {bubbles:true}))
    form.querySelector('[value=all]').click()
  }, {signal})
  sift()
}

// One thing: the `goods` property holds them all and the address picks one, product.html?p=canoe
function product(host, signal, address, add) {
  const goods = host.goods, first = Object.keys(goods ?? {})[0]
  if (!first) return
  const id = Object.hasOwn(goods, address.get('p')) ? address.get('p') : first, item = goods[id]
  const [look, buy] = host.querySelector('main').children, form = buy.querySelector('form'), facts = buy.querySelector('dl')
  const image = look.querySelector('img')
  Object.assign(image, {srcset:item.srcset ?? '', src:item.photo, alt:item.alt})
  image.style.objectPosition = item.position ?? ''
  buy.querySelector('h1').textContent = item.name
  buy.querySelector('h1 + p').textContent = item.line
  form.querySelector('fieldset > div').replaceChildren(...item.kinds.map(([name], index) => {
    const label = make('label')
    label.append(Object.assign(make('input'), {type:'radio', name:'kind', value:name, defaultChecked:!index}), make('span', name))
    return label
  }))
  // Three other things: the first ones that are not this one.
  let left = 3
  for (const row of host.querySelectorAll('main + section li')) row.hidden = row.querySelector('a').getAttribute('href').endsWith('=' + id) || left-- <= 0

  const chosen = () => item.kinds.find(([name]) => name === form.elements.kind.value)
  const show = () => {
    const [, cost = item.cost, changes] = chosen()
    buy.querySelector('h1 ~ rdev-counter').setAttribute('value', cost)
    facts.replaceChildren(...Object.entries({...item.facts, ...changes}).map(([name, value]) => {
      const row = make('div')
      row.append(make('dt', name), make('dd', value))
      return row
    }))
  }
  form.addEventListener('change', show, {signal})
  form.addEventListener('submit', event => {
    event.preventDefault()
    const [kind, cost = item.cost] = chosen()
    add({name:item.name, kind, count:Number(form.elements.count.value) || 1, cost, photo:item.photo})
  }, {signal})
  show()
}

export function connectShop(host) {
  const events = new AbortController(), {signal} = events, address = new URLSearchParams(host.dataset.address ?? location.search)
  const add = bag(host, signal)
  ;({shop, product})[host.getAttribute('layout')]?.(host, signal, address, add)
  return () => events.abort()
}
