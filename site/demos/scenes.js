import { content } from '../example.js'

const star = `<svg aria-hidden="true" width=".62em" height=".62em" viewBox="0 0 40 40"><path stroke="currentColor" stroke-width="6" d="M20 0v40M0 20h40M6 6l28 28M6 34L34 6"/></svg>`
const arrow =
  '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

const scenes = {
  sideways: ["Scroll to move sideways ↓", `<div class="layout-scroll norda-scroll"><rdev-sideways><figure><img src="/photos/volcano.webp" alt="The crater"><figcaption><em>The crater</em><br>Iceland<br><a href="/photos/volcano.webp">View print</a></figcaption></figure>
<figure><img src="/photos/eruption.webp" alt="New rock"><figcaption><em>New rock</em><br>Iceland<br><a href="/photos/eruption.webp">View print</a></figcaption></figure>
<figure><img src="/photos/ice-cave.webp" alt="Blue vault"><figcaption><em>Blue vault</em><br>Iceland<br><a href="/photos/ice-cave.webp">View print</a></figcaption></figure>
<figure><img src="/photos/wave.webp" alt="Breakwater"><figcaption><em>Breakwater</em><br>North Atlantic<br><a href="/photos/wave.webp">View print</a></figcaption></figure>
<figure><img src="/photos/milky-way.webp" alt="Deep field"><figcaption><em>Deep field</em><br>Northern sky<br><a href="/photos/milky-way.webp">View print</a></figcaption></figure>
</rdev-sideways></div>`],
  sidebar: ["Toggle the menu or choose a section", `<div class="layout-scroll norda-scroll"><rdev-sidebar><button aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg> Menu</button><nav aria-label="Shop"><div><button aria-label="Collapse menu"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></svg><span>Collapse menu</span></button><strong>Inkroom</strong></div><a href="#orders" aria-current="location"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 3h16v18H4zM8 9h8M8 14h8"/></svg><span>Orders</span></a><a href="#queue" ><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 .1 0M12 7v6l4 2"/></svg><span>Today’s queue</span></a><details><summary><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5h8l3 3h9v12H2zM9 12l3 3 3-3"/></svg><span>Production</span></summary><a href="#paper" ><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v12H4zM5 21h14"/></svg><span>Paper stock</span></a><a href="#pickup" ><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 7l10-4 10 4v11l-10 4-10-4zM2 7l10 4 10-4M12 11v11"/></svg><span>Collections</span></a></details></nav>
<div class="layout-page"><h1 id="orders">Orders</h1><h2 id="queue">Today’s queue</h2>
<section><div>09:30 <b>Elm Bakery</b>Trim posters</div><div>11:15 <b>June Hall</b>Check ink coverage</div><div>14:00 <b>Park Radio</b>Fold invitations</div></section>
<h2>Open jobs (14)</h2><div class="table" tabindex="0" role="region" aria-label="Open jobs"><table><thead><tr><th>Job</th><th>Customer</th><th>Product</th><th>Qty</th><th>Status</th></tr></thead><tbody><tr><td>#3820</td><td>Elm Bakery</td><td>A3 posters</td><td>50</td><td><mark>Printing</mark></td></tr>
<tr><td>#3819</td><td>Cove Coffee</td><td>Folded menus</td><td>100</td><td><mark>Proof sent</mark></td></tr>
<tr><td>#3818</td><td>Atlas Books</td><td>Business cards</td><td>150</td><td><mark>Ready</mark></td></tr>
<tr><td>#3817</td><td>June Hall</td><td>Invitations</td><td>200</td><td><mark>Printing</mark></td></tr>
<tr><td>#3816</td><td>Acorn School</td><td>A3 posters</td><td>250</td><td><mark>Proof sent</mark></td></tr>
<tr><td>#3815</td><td>Rook Press</td><td>Folded menus</td><td>300</td><td><mark>Ready</mark></td></tr>
<tr><td>#3814</td><td>Mint Garden</td><td>Business cards</td><td>350</td><td><mark>Printing</mark></td></tr>
<tr><td>#3813</td><td>Park Radio</td><td>Invitations</td><td>400</td><td><mark>Proof sent</mark></td></tr>
<tr><td>#3812</td><td>North Bank</td><td>A3 posters</td><td>450</td><td><mark>Ready</mark></td></tr>
<tr><td>#3811</td><td>Union Bikes</td><td>Folded menus</td><td>500</td><td><mark>Printing</mark></td></tr>
<tr><td>#3810</td><td>Clay Room</td><td>Business cards</td><td>550</td><td><mark>Proof sent</mark></td></tr>
<tr><td>#3809</td><td>Sage Kitchen</td><td>Invitations</td><td>600</td><td><mark>Ready</mark></td></tr>
<tr><td>#3808</td><td>Paper Kite</td><td>A3 posters</td><td>650</td><td><mark>Printing</mark></td></tr>
<tr><td>#3807</td><td>Ivy Theatre</td><td>Folded menus</td><td>700</td><td><mark>Proof sent</mark></td></tr>
</tbody></table></div>
<h2 id="paper">Paper stock</h2><p>350 gsm silk · 420 sheets left<br>120 gsm recycled · 860 sheets left</p>
<h2 id="pickup">Collections</h2><p>Atlas Books and Rook Press will collect at the front desk before 5 pm.</p></div></rdev-sidebar></div>`],
  bento: ["Choose a portrait", `<div class="layout-scroll norda-scroll"><div class="layout-page"><rdev-bento><article><button><img src="/photos/tiger.webp" alt=""><b><i>Ravi</i></b><span>Bengal tiger</span></button><p>Ravi spends hot afternoons in the pool. His striped coat helps him disappear into tall grass.</p></article>
<article><button><img src="/photos/fox.webp" alt=""><b><i>Fern</i></b><span>Red fox</span></button><p>Fern caches spare food under leaves. Her ears can pick up the movement of mice under snow.</p></article>
<article><button><img src="/photos/lorikeet.webp" alt=""><b><i>Pip</i></b><span>Rainbow lorikeet</span></button><p>Pip uses the brush at the tip of his tongue to collect nectar from flowers.</p></article>
<article><button><img src="/photos/sun-parrot.webp" alt=""><b><i>Mango</i></b><span>Sun conure</span></button><p>Mango calls across the aviary at breakfast. Wild conures use these calls to stay together in flight.</p></article>
<article><button><img src="/photos/jellyfish.webp" alt=""><b><i>The drift</i></b><span>Moon jellies</span></button><p>A group of jellyfish is called a bloom. Gentle currents keep our colony suspended in the water.</p></article>
</rdev-bento></div></div>`],
  chapters: ["Scroll through the night ↓", `<div class="layout-scroll norda-scroll"><rdev-chapters><article><img src="/photos/night-seat.webp" alt="Sleeper train seat"><time>21:00</time><h2>The platform slips away</h2><p>A whistle cuts through the talk in the corridor. The woman opposite waves at someone I can’t see. Our reflections follow us past the last lit windows of Vienna. I put my ticket inside my book and leave the page unread.</p></article>
<article><img src="/photos/night-cabin.webp" alt="Sleeper train cabin"><time>02:00</time><h2>Somewhere in the Alps</h2><p>The silence wakes me. We have stopped beside a wall of stone, close enough to touch. A door clicks shut two cars down. Then a small tug runs the length of the train and the glass of water starts to tremble again.</p></article>
<article><img src="/photos/night-bunk.webp" alt="Sleeper train bunk"><time>07:00</time><h2>Breakfast on the lagoon</h2><p>There is coffee in a paper cup and a warm roll in a bag hanging from the door. I fold the blanket and pull up the blind. Water on both sides, a thin line of poles, then the first roofs of Venice.</p></article>
</rdev-chapters></div>`],
  expand: ["Scroll to open the view ↓", `<div class="layout-scroll norda-scroll"><rdev-expand><div><h1><span>Rise</span> <span>early</span></h1><img src="/photos/balloons.webp" alt="Hot air balloons in flight"><article><h2>Above the valley</h2>Sunrise balloon flights over Cappadocia</article></div></rdev-expand></div>`],
  curtain: ["Scroll to lift the cover ↓", `<div class="layout-scroll norda-scroll"><rdev-curtain><div class="layout-page"><h1>Have a project<br>in mind?</h1>
<section><h2>New work</h2><p>Tell us what you’re making, when it needs to launch and what you’d like us to design.</p><a href="mailto:work@formline.example">work@formline.example</a></section>
<section><h2>Studio visits</h2><p>Unit 6, 42 King Street<br>Manchester M2 6BA</p>Monday to Thursday by appointment</section>
<section><h2>Portfolios</h2><p>We review independent designers’ work on the first Friday of each month.</p><a href="mailto:team@formline.example">team@formline.example</a></section></div>
<footer><strong><svg viewBox="0 0 400 90" role="img" aria-label="Formline"><text x="-5" y="78" textLength="405" lengthAdjust="spacingAndGlyphs">Formline</text></svg></strong><div><p>Independent design studio<br>Manchester, UK</p><a href="tel:+441614960123">+44 161 496 0123</a><a href="mailto:work@formline.example">Email us</a><a href="#">Back to top</a></div></footer></rdev-curtain></div>`],
  squish: ["Press or drag through the colors", `<div class="layout-scroll norda-scroll"><rdev-squish>
<header>
<strong data-squish-avoid><svg viewBox="-25 -25 50 50" aria-hidden="true"><g fill="currentColor"><ellipse rx="9" ry="24"/><ellipse rx="24" ry="9"/><ellipse rx="9" ry="24" transform="rotate(45)"/><ellipse rx="9" ry="24" transform="rotate(-45)"/></g><circle r="8" fill="#ffedaa"/></svg>Mokko</strong>
<nav data-squish-avoid><a href="#recipe">The recipe</a><a href="#play">Play tips</a></nav>
</header>
<div class="copy">
<h1 data-squish-avoid>Go on,<br>squish it.</h1>
<p data-squish-avoid>Mess-free sensory play kits for toddlers.</p>
<div class="actions" data-squish-avoid><rdev-spill><a href="#recipe">Build a bag <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a></rdev-spill><a href="#ingredients">What goes inside</a></div>
</div>
<fieldset data-squish-avoid aria-label="Bag colors">
<label><input type="radio" name="color" checked>Berry</label>
<label><input type="radio" name="color">Lime</label>
<label><input type="radio" name="color">Tangerine</label>
</fieldset>

</rdev-squish></div>`],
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
