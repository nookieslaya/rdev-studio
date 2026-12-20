import { content } from '../example.js'

const scenes = {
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

export function mountScene(name, el) {
  const scene = scenes[name]
  if (!scene) return
  const wrapper = document.createElement('div')
  wrapper.className = 'scene ' + name
  wrapper.innerHTML = scene[1]
  document.querySelector('.hint span').textContent = scene[0]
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
