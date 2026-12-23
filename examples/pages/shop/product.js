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

// `kinds` holds a name, and a price and facts when they differ. product.html?p=canoe shows the canoe.
const goods = {
  tent:{name:'Snowfield tent', cost:420, photo:'camp', sizes:[2200, 'camp-960', 960], place:'at-tents', alt:'Yellow tents in the snow below high mountains', line:'Stands up in a storm and packs down to the size of a loaf.',
    kinds:[['Two people'], ['Three people', 510, {Weight:'3.4 kg', Poles:'Aluminium, eight'}]], facts:{Weight:'2.9 kg', 'Coldest night':'−28 °C', Poles:'Aluminium, six'}},
  canoe:{name:'Lake canoe', cost:1180, photo:'canoe', sizes:[2400, 'canoe-960', 960], alt:'A woman paddling a canoe on a turquoise lake', line:'Light enough for one person to carry from the car to the water.',
    kinds:[['Green'], ['Natural']], facts:{Weight:'22 kg', Length:'4.7 m', Carries:'360 kg'}},
  coat:{name:'Forest parka', cost:260, photo:'parka', sizes:[2400, 'parka-960', 960], alt:'A person in a blue parka among tall pines', line:'Long enough to sit down on a cold rock.',
    kinds:[['S'], ['M'], ['L'], ['XL']], facts:{Shell:'Waxed cotton', Lining:'Wool', Pockets:'Four, one hidden'}},
  gloves:{name:'Knitted gloves', cost:38, photo:'mug', sizes:[1500, 'mug-2400', 2400], alt:'Hands in wool gloves holding hot coffee', line:'Thin enough to hold a cup, warm enough to forget it.',
    kinds:[['Small'], ['Large']], facts:{Wool:'100%', 'Made in':'Lofoten', Wash:'By hand'}},
  harness:{name:'Trail harness', cost:54, photo:'husky', sizes:[1500, 'husky-2400', 2400], place:'at-dog', alt:'A husky in a harness', line:'Tested by eleven dogs who pull for a living.',
    kinds:[['Medium dog'], ['Large dog', 59, {Webbing:'50 mm'}]], facts:{Webbing:'38 mm', Buckles:'Steel', Reflects:'Yes'}},
  wood:{name:'Birch firewood', cost:12, photo:'fire', sizes:[1500, 'fire-2400', 2400], alt:'A woman by a large campfire', line:'Ten dry kilos. Burns for one long conversation.',
    kinds:[['One bag'], ['Four bags', 44, {Bag:'4 × 10 kg'}]], facts:{Dried:'Two winters', Bag:'10 kg', Smoke:'Almost none'}},
  night:{name:'A night in the cabin', cost:155, photo:'houses', sizes:[2400, 'houses-960', 960], place:'at-house', alt:'Lit houses in the snow under green northern lights', line:'A gift card for someone who needs to be offline.',
    kinds:[['By post'], ['By email']], facts:{Valid:'Three winters', Guests:'One', Includes:'Breakfast'}}
}

export function connect(page, address = new URLSearchParams(location.search)) {
  const events = new AbortController(), {signal} = events
  const id = Object.hasOwn(goods, address.get('p')) ? address.get('p') : 'tent', item = goods[id]
  const form = page.querySelector('.buy form'), image = page.querySelector('.look img'), facts = page.querySelector('.facts')
  const [width, other, otherWidth] = item.sizes
  image.srcset = `/photos/${item.photo}.webp ${width}w, /photos/${other}.webp ${otherWidth}w`
  Object.assign(image, {src:`/photos/${item.photo}.webp`, alt:item.alt, className:item.place ?? ''})
  page.querySelector('.buy h1').textContent = item.name
  page.querySelector('.buy .line').textContent = item.line
  page.querySelector('.kinds').replaceChildren(...item.kinds.map(([name], index) => {
    const label = document.createElement('label'), text = document.createElement('span')
    text.textContent = name
    label.append(Object.assign(document.createElement('input'), {type:'radio', name:'kind', value:name, defaultChecked:!index}), text)
    return label
  }))
  // Three other things: the first ones that are not this one.
  let left = 3
  for (const row of page.querySelectorAll('.more li')) row.hidden = row.querySelector('a').getAttribute('href').endsWith('=' + id) || left-- <= 0

  const chosen = () => item.kinds.find(([name]) => name === form.elements.kind.value)
  const show = () => {
    const [, cost = item.cost, changes] = chosen()
    page.querySelector('.cost').setAttribute('value', cost)
    facts.replaceChildren(...Object.entries({...item.facts, ...changes}).map(([name, value]) => {
      const row = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd')
      term.textContent = name
      detail.textContent = value
      row.append(term, detail)
      return row
    }))
  }
  form.addEventListener('change', show, {signal})
  form.addEventListener('submit', event => {
    event.preventDefault()
    const [kind, cost = item.cost] = chosen(), count = Number(form.elements.count.value) || 1, bag = saved()
    const same = bag.find(line => line.name === item.name && line.kind === kind)
    if (same) same.count += count
    else bag.push({name:item.name, kind, count, cost, photo:item.photo})
    setBag(page, bag)
    page.querySelector('[data-open-drawer]').click()
  }, {signal})
  page.querySelector('.lines').addEventListener('click', event => removeLine(page, event), {signal})
  show()
  drawBag(page)
  return () => events.abort()
}
