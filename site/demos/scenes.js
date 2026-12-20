import { content } from '../example.js'

const star = `<svg aria-hidden="true" width=".62em" height=".62em" viewBox="0 0 40 40"><path stroke="currentColor" stroke-width="6" d="M20 0v40M0 20h40M6 6l28 28M6 34L34 6"/></svg>`
const arrow =
  '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

const scenes = {
  canopy: ['Scroll down and back up', `<div class="norda"><div class="norda-scroll"><rdev-canopy scroller=".norda-scroll"><header><b>Norda</b><nav><a href="#trips">Trips</a><a href="#days">How it works</a><a href="#faq">Questions</a></nav><a href="#plan">Plan a trip</a></header></rdev-canopy><section>Stay up for the sky.<small>Scroll down ↓</small></section><section id="trips">Where we go next</section><section id="days">A day with us</section><section id="faq">Good to know</section><section id="plan">Plan a trip</section></div></div>`],
  spill: ['Hover or press the button', `<div class="norda"><div><h3>The next dark sky<br>is in January.</h3><rdev-spill><button type="button" class="button solid">Save a place <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button></rdev-spill></div></div>`],
  reveal: ['Scroll down or replay an entrance', `<div class="norda"><div class="norda-scroll"><section>Where we go next<small>Scroll to explore ↓</small></section><rdev-reveal id="reveal">
<a class="trip" href="#reveal"><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"><div><h3>Cabin nights</h3><span>5 days</span></div></a>
<a class="trip" href="#reveal"><img src="/photos/ice-cave.webp" alt="Ice cave lit from inside"><div><h3>Under the glacier</h3><span>4 days</span></div></a>
<a class="trip" href="#reveal"><img src="/photos/milky-way.webp" alt="Milky Way over rocks"><div><h3>Desert, no moon</h3><span>6 days</span></div></a>
<a class="trip" href="#reveal"><img src="/photos/volcano.webp" alt="Volcano at dawn"><div><h3>First light</h3><span>7 days</span></div></a>
</rdev-reveal></div></div>`],
  pile: ['Scroll to stack the cards', `<div class="norda"><div class="norda-scroll"><h3>A day with us ↓</h3><rdev-pile>
<article style="--bg:#0f3a35"><section><strong>09:00</strong><div><h3>Sleep in</h3><p>Nights are long here, so mornings are slow. Breakfast stays on the table until ten.</p></div></section><img src="/photos/fox.webp" alt="Fox resting in dry grass"></article>
<article style="--bg:#ff5630;--fg:#2a0a02"><section><strong>13:00</strong><div><h3>Walk out</h3><p>Two or three hours on foot with a guide who grew up nearby. We lend you the boots.</p></div></section><img src="/photos/eruption.webp" alt="Volcanic eruption"></article>
<article style="--bg:#b9d4f2;--fg:#0c2340"><section><strong>18:00</strong><div><h3>Eat together</h3><p>One long table, local food and the forecast for the night. Then we pick a spot.</p></div></section><img src="/photos/wave.webp" alt="Ocean wave in the sun"></article>
<article style="--bg:#1c1b45"><section><strong>23:00</strong><div><h3>Look up</h3><p>We drive until the last street lamp is gone. Blankets, tea and nothing else to do.</p></div></section><img src="/photos/aurora.webp" alt="Northern lights over a forest"></article>
</rdev-pile></div></div>`],
  split: ['Drag the line or press the arrow keys', `<div class="norda"><rdev-split><figure><img class="plain" src="/photos/aurora.webp" alt="Northern lights as the eye sees them, pale and gray" draggable="false"><figcaption>Your eye</figcaption></figure><figure><img src="/photos/aurora.webp" alt="The same lights in a photo, green and purple" draggable="false"><figcaption>Camera</figcaption></figure></rdev-split></div>`],
  fold: ['Select a question', `<div class="norda"><div><h3>Good to know</h3><rdev-fold>
<details open><summary>What if we see no lights?</summary><div class="answer"><p>It happens. You can join another group that winter and pay only for the cabin.</p></div></details>
<details><summary>How cold does it get?</summary><div class="answer"><p>Between −5 and −25 °C. We lend you a down jacket, boots and mittens, so pack only base layers.</p></div></details>
<details><summary>Can I come alone?</summary><div class="answer"><p>Yes, about half of our guests do. You get your own room at no extra cost and share the table with everyone else.</p></div></details>
<details><summary>Do I need a good camera?</summary><div class="answer"><p>A recent phone is enough. The guide will help you set a long exposure and lend you a tripod.</p></div></details>
</rdev-fold></div></div>`],
  drift: ['Hover or focus the trip', `<div class="norda"><a href="#cabin" id="cabin"><rdev-drift><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"></rdev-drift><strong>Cabin nights</strong>　5 days</a></div>`],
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

export function mountScene(name, el) {
  const scene = scenes[name]
  if (!scene) return
  const wrapper = document.createElement('div')
  wrapper.className = 'scene ' + name
  wrapper.innerHTML = scene[1]
  document.querySelector('.hint span').textContent = scene[0]
  // Scenes with a slot get the element there; another one may already be part of the scene.
  const preview = !wrapper.querySelector('slot') && wrapper.querySelector('rdev-' + name)
  if (preview) {
    for (const attr of preview.attributes) el.setAttribute(attr.name, attr.value)
    el.replaceChildren(...preview.childNodes)
    preview.replaceWith(el)
    document.querySelector('#art').replaceWith(wrapper)
    if (name === 'fluid' || name === 'rotor') {
      const dialog = document.createElement('dialog')
      dialog.innerHTML = '<p></p><form method="dialog"><button>Close</button></form>'
      dialog.querySelector('p').textContent =
        name === 'fluid'
          ? 'July 18 · Waterfront electronica　 /　 July 19 · Jazz stage　 /　 July 20 · Sunrise concert'
          : 'Studio Punkt　 /　 Website strategy, design and development.'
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
  }
  if (name === 'swell') el.textContent = 'City after\ndark'
  if (name === 'ticker') {
    const photos = wrapper.lastElementChild
    photos.innerHTML = ['fox', 'lorikeet', 'wave', 'tiger', 'jellyfish']
      .map((n) => `<img src="/photos/${n}.webp" alt="${n}">`)
      .join('')
    return photos
  }
}
