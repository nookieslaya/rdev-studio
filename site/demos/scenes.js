import { content } from '../example.js'

const star = `<svg aria-hidden="true" width=".62em" height=".62em" viewBox="0 0 40 40"><path stroke="currentColor" stroke-width="6" d="M20 0v40M0 20h40M6 6l28 28M6 34L34 6"/></svg>`
const arrow =
  '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

const scenes = {
  fluid: [
    'Move or tap to stir the ink',
    `<rdev-fluid><div><small>GDAŃSK　 •　 18–20 VII 2027</small><h3>SOUND<span>${star}</span><br>WAVE</h3><button>View lineup ${arrow}</button></div></rdev-fluid>`,
  ],
  beams: [
    'Move to steer the light',
    `<rdev-beams><div><small>SONO　 /　 LAUNCH 09.04</small><h3>Silence. In stereo.</h3><p>Meet S2 headphones with active noise cancellation<br>and 60 hours of battery life.</p></div></rdev-beams>`,
  ],
  badge: [
    'Drag the pass or click to flip',
    `<div class="conf"><small>FORMA ${star} 27　 /　 POZNAŃ</small><h3>On stage</h3></div><div class="lanyard"><rdev-badge strap-text="FORMA 27"><div class="pass"><small>${star}　SPEAKER　 /　 04</small><img src="/photos/fox.webp" alt="Fox portrait"><strong>Marta Lis</strong>Wildlife photographer<hr></div><div class="pass" slot="back"><small>FRIDAY　 /　 ROOM 02</small><strong>Light<br>at dawn</strong>How to photograph wildlife<hr>11.30 — 12.15</div></rdev-badge></div>`,
  ],
  arc: [
    'Drag or use the arrow keys',
    `<article><small>FIELD NOTES　 /　 2026</small><rdev-arc status="Photo {index} of {total}"><figure><img src="/photos/balloons.webp" alt=""><figcaption>Cappadocia</figcaption></figure><figure><img src="/photos/cabin-2x.webp" alt=""><figcaption>Lapland</figcaption></figure><figure><img src="/photos/eruption.webp" alt=""><figcaption>Iceland</figcaption></figure><figure><img src="/photos/tiger.webp" alt=""><figcaption>Bengal</figcaption></figure><figure><img src="/photos/lorikeet.webp" alt=""><figcaption>Queensland</figcaption></figure><figure><img src="/photos/jellyfish.webp" alt=""><figcaption>Okinawa</figcaption></figure></rdev-arc></article>`,
  ],
  rotor: [
    'Hover to pause or choose Next word',
    `<article><small>${star}　STUDIO PUNKT</small><h3>We build sites <br>that <rdev-rotor>engage
tell stories
sell
stay with you</rdev-rotor></h3><button>Meet the studio ${arrow}</button></article>`,
  ],
  bubble: [
    'Select a section or use the arrow keys',
    `<article class="app"><small><svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 12 12"><path fill="currentColor" fill-rule="evenodd" d="M6 0 12 6 6 12 0 6ZM6 3 3 6 6 9 9 6Z"/></svg>　KADR　 /　 MY SPACE</small><rdev-bubble role="navigation"><button value="0" aria-pressed="true">Home</button><button value="1" >Albums</button><button value="2" >Favorites</button><button value="3" >Recent</button><button value="4" >Archive</button></rdev-bubble><div class="preview"><img src="/photos/balloons.webp" alt=""><h3>Home</h3></div></article>`,
  ],
  contour: [
    'Move or tap to raise a peak',
    '<small>NORTH　 /　 TRAIL ATLAS</small><h3>Beyond the<br>tree line.</h3><p>Three days in the highlands</p><button>View route</button>',
  ],
  warp: [
    'Move to steer or hold to accelerate',
    '<small>LIVE STREAM　 /　 21:00</small><h3>Perseid night</h3><time></time><button>Set reminder</button>',
  ],
  swell: [
    'Move over the letters or press Replay',
    '<small>FORM　 /　 ESSAY № 08</small><h3><slot></slot></h3><small>Light in architecture　 ·　 8 min read</small>',
  ],
  ticker: [
    'Scroll to change direction or hover to pause',
    '<small>NATURE GALLERY　 /　 OPEN AIR</small><slot></slot><rdev-ticker></rdev-ticker>',
  ],
  dock: [
    'Move over the icons or use the arrow keys',
    '<img src="/photos/fox.webp" alt=""><small>● ● ●　 /　 FRAME</small><h3>Library</h3><slot></slot>',
  ],
  orbit: [
    'Move near an edge to guide the light',
    '<small>STUDIO　 /　 PRO PLAN</small><h3>$49</h3>per month<p>Unlimited projects<br>Priority support</p><button>Choose Pro</button>',
  ],
}

// Keep the entire swing in the preview, including on narrow stages.
function fitPass(host, stage) {
  const mount = host.parentElement
  const card = host.shadowRoot.querySelector('[part=card]')
  let scale = 1,
    shift = 0
  const observer = new MutationObserver(() => {
    const box = card.getBoundingClientRect()
    const frame = stage.getBoundingClientRect()
    if (frame.width <= 4 || !box.width) return
    const bounds = mount.getBoundingClientRect()
    const pivot = (bounds.left + bounds.right) / 2 - shift
    const left = (box.left - pivot - shift) / scale
    const right = (box.right - pivot - shift) / scale
    scale = Math.min(1, (frame.width - 4) / Math.max(1, right - left))
    shift = Math.max(
      frame.left + 2 - pivot - left * scale,
      Math.min(0, frame.right - 2 - pivot - right * scale),
    )
    mount.style.transform = `translateX(${shift}px) scale(${scale})`
  })
  observer.observe(card, { attributes: true, attributeFilter: ['style'] })
  // On a low stage the strap starts above it, so the whole card stays in view.
  const fitHeight = () => {
    const height = parseFloat(getComputedStyle(stage.parentElement).minHeight)
    const low = stage.clientWidth > 540 && height - mount.offsetHeight
    mount.style.marginTop = Math.min(0, low || 0) + 'px'
  }
  new ResizeObserver(() => requestAnimationFrame(fitHeight)).observe(host, { box: 'border-box' })
  addEventListener('resize', fitHeight)
}

export function mountScene(name, el) {
  const scene = scenes[name]
  if (!scene) return
  const wrapper = document.createElement('div')
  wrapper.className = 'scene ' + name
  wrapper.innerHTML = scene[1]
  document.querySelector('.hint span').textContent = scene[0]
  const preview = wrapper.querySelector('rdev-' + name)
  if (preview) {
    for (const attr of preview.attributes) el.setAttribute(attr.name, attr.value)
    el.replaceChildren(...preview.childNodes)
    preview.replaceWith(el)
    document.querySelector('#art').replaceWith(wrapper)
    if (name === 'badge') fitPass(el, wrapper)
    if (name === 'bubble')
      el.addEventListener('change', ({ detail }) => {
        wrapper.querySelector('h3').textContent = detail.item.textContent
        wrapper.querySelector('img').src =
          '/photos/' + ['balloons', 'fox', 'sun-parrot', 'cabin-2x', 'eruption'][detail.value] + '.webp'
      })
    if (name === 'fluid' || name === 'rotor') {
      const dialog = document.createElement('dialog')
      dialog.innerHTML = '<p></p><form method="dialog"><button>Close</button></form>'
      dialog.querySelector('p').textContent =
        name === 'fluid'
          ? 'July 18 · Waterfront electronica　 /　 July 19 · Jazz stage　 /　 July 20 · Sunrise concert'
          : 'Studio Punkt　 /　 Website strategy, design and development.'
      wrapper.querySelector('button').onclick = () => dialog.showModal()
      wrapper.append(dialog)
    }
    return
  }
  document.querySelector('#art').replaceWith(wrapper)
  if (wrapper.querySelector('slot')) {
    wrapper.querySelector('slot').replaceWith(el)
    el.innerHTML = content[name].join('')
  } else {
    wrapper.replaceWith(el)
    el.append(wrapper)
    const button = wrapper.querySelector('button')
    button.onclick = () => {
      button.textContent = { orbit: 'Pro selected', warp: 'Reminder set', contour: 'Ridge trail · 36 km' }[
        name
      ]
    }
  }
  if (name === 'swell') el.textContent = 'City after\ndark'
  if (name === 'warp') {
    const time = wrapper.querySelector('time')
    const end = Date.now() + 12 * 86400000
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      timer
    function tick() {
      clearTimeout(timer)
      if (!time.isConnected) return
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
  }
  if (name === 'dock') {
    const photos = ['fox', 'lorikeet', 'balloons', 'ice-cave', 'cabin']
    Array.from(el.children).forEach((button, i) => {
      button.onclick = () => {
        wrapper.querySelector('img').src = '/photos/' + photos[i] + '.webp'
        wrapper.querySelector('h3').textContent = button.getAttribute('aria-label')
      }
    })
  }
  if (name === 'ticker') {
    const photos = wrapper.lastElementChild
    photos.innerHTML = ['fox', 'lorikeet', 'wave', 'tiger', 'jellyfish']
      .map((n) => `<img src="/photos/${n}.webp" alt="${n}">`)
      .join('')
    return photos
  }
}
