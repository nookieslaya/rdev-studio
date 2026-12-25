import {archive, filters} from './content.js'
import {fieldParts, mountField} from './fields.js'
import { gift, heart } from '../button-icons.js'
import { tossWords } from '../example.js'
import { icons } from '../catalog.js'

const star = `<svg aria-hidden="true" width=".62em" height=".62em" viewBox="0 0 40 40"><path stroke="currentColor" stroke-width="6" d="M20 0v40M0 20h40M6 6l28 28M6 34L34 6"/></svg>`
const arrow =
  '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'

const citrus = `<span aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="3" />${Array.from({length:8}, (_, i) => `<path d="M32 29 24 11Q32 7 40 11Z" fill="currentColor" transform="rotate(${i * 45} 32 32)" />`).join('')}</svg></span>`

const leaf = `<span aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50C14 26 28 12 52 12 52 36 38 50 14 50ZM14 50 40 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg></span>`
const berry = `<span aria-hidden="true"><svg viewBox="0 0 64 64" aria-hidden="true">${[[24,28],[40,28],[32,42],[32,22]].map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="10" fill="none" stroke="currentColor" stroke-width="3" />`).join('')}<path d="M32 16V8" stroke="currentColor" stroke-width="3" /></svg></span>`
export const tossShapes = { citrus, leaf, berry, none: '' }
// A shape follows these words, as in the original scene.
const shaped = new Set([0, 3, 6, 11, 13, 14, 15, 16])
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
export function tossItems(words = tossWords, shape = 'citrus', headline = 'Pulp!') {
  const list = words.split(',').map((w) => w.trim()).filter(Boolean)
  return `<strong data-fixed>${escape(headline)}</strong>\n` + list.map((w, i) =>
    `<a href="mailto:hello@pulp.example?subject=${encodeURIComponent(w)}">${escape(w)}</a>${shaped.has(i) ? tossShapes[shape] : ''}`).join('\n')
}

const shop = (title, description, action) => `<div class="button-study shop">
  <img src="/photos/wave.webp" alt="Ocean wave">
  <section><small>Foam Editions　 /　 04</small><h2>${title}</h2><p>${description}</p>${action}</section>
</div>`

const waveform = Array.from({length:72}, (_, i) =>
  `<i style="height:${Math.round(15 + 82 * Math.abs(Math.sin(i * .21) * Math.cos(i * 2)))}%"></i>`).join('')
const player = action => `<div class="button-study player">
  <img src="/photos/jellyfish.webp" alt="">
  <section><small>Low Tide　 /　 Episode 08</small><h2>Under the<br>surface</h2>
    <div class="soundwave" aria-hidden="true">${waveform}</div>
    <div class="transport"><span>12:06</span>${action}<span>34:18</span></div>
  </section>
</div>`

const account = (action, danger) => `<div class="button-study account">
  <aside aria-hidden="true"><strong>Nimbus</strong>Overview<br>Projects<br>Team<b>Settings</b></aside>
  <section><h2>Account settings</h2>
    <div class="plan"><strong>Nimbus Pro</strong><p>Save 20% with annual billing.</p>${danger ? '' : action}</div>
    <div class="danger"><strong>Danger zone</strong><p>Delete your profile and saved projects.</p>${danger ? action : ''}</div>
  </section>
</div>`

const collection = `<header><img src="/photos/volcano-morning.webp" alt="">
  <div><strong>Fire line</strong><small>Iceland · 24 frames</small></div></header>`

// Markup inside the elements of the preview.
const content = {
  tabs: ["<div aria-label=\"Studio\"><button type=\"button\">Projects</button><button type=\"button\">Clients</button><button type=\"button\">Team</button></div><p>Fire line</p><p>Atlas Journal</p><p>Jane Doe</p>"],
  menu: [`<button type="button">Actions</button><div hidden><button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M8 7h9v9"/></svg>View details</button><button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 4 2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1z"/></svg>Favorite</button><hr><button type="button" data-danger><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/></svg>Archive</button></div>`],
  drawer: ["<button type=\"button\" data-open-drawer>Details</button><dialog aria-labelledby=\"drawer-title\"><img src=\"/photos/volcano-morning.webp\" alt=\"Volcano at dawn\"><h2 id=\"drawer-title\">Fire line</h2><p>Atlas Journal · 48 frames</p><button type=\"button\" data-close>Close</button></dialog>"],
  'toast': ["<div role=\"status\" aria-live=\"polite\" aria-atomic=\"false\" aria-relevant=\"additions\"></div>"],
  'switch': ["<input type=\"checkbox\" role=\"switch\" name=\"gps\" aria-label=\"Include GPS\">"],
  'progress': ["<progress value=\"35\" max=\"100\" aria-label=\"Export\"></progress>"],
  'transition': ["<figure><img src=\"/photos/volcano-morning.webp\" alt=\"Volcano at dawn\"></figure><h2>Fire line</h2>"],
  dock:icons
}

const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
const scenes = {
  header: ['Point at a link, or switch to the phone view for the menu', `<div class="part-card page basics"><rdev-header><header><a href="#nordlys">Nordlys</a><nav aria-label="Main"><a href="#trips" aria-current="page">Trips</a><a href="#dates">Dates</a><a href="#prices">Prices</a><a href="#questions">Questions</a></nav><rdev-button size="small"><button type="button">Book</button></rdev-button></header></rdev-header><section><h2>Nights worth<br>staying up for</h2><p>Small groups, warm boots and a sky without street lamps.</p></section></div>`],
  footer: ['Point at the links and change the width', `<div class="part-card page basics"><rdev-footer><footer><div><strong>Nordlys</strong><p>Small groups, warm boots and a sky without street lamps.</p></div>
      <nav aria-label="Trips"><h2>Trips</h2><ul><li><a href="#aurora">Northern lights</a></li><li><a href="#cabin">Cabin weekend</a></li><li><a href="#stars">Desert stars</a></li></ul></nav>
      <nav aria-label="Help"><h2>Help</h2><ul><li><a href="#pack">What to pack</a></li><li><a href="#pay">Paying</a></li><li><a href="#contact">Contact</a></li></ul></nav>
      <small><span>Storgata 12, Tromsø</span><a href="#privacy">Privacy</a></small></footer></rdev-footer></div>`],
  grid: ['Change the width of a column in Customize', `<div class="part-card page open basics"><rdev-grid><rdev-card data-wide><img src="/photos/aurora.webp" alt="Green northern lights over a forest"><div><h3><a href="#aurora">Northern lights</a></h3><p>Three nights by the fjord.</p></div></rdev-card><rdev-card><img src="/photos/cabin.webp" alt="A lit cabin in the mountains at night"><div><h3><a href="#cabin">Cabin weekend</a></h3><p>Two quiet evenings in the mountains.</p></div></rdev-card><rdev-card><img src="/photos/milky-way.webp" alt="The Milky Way over desert rocks"><div><h3><a href="#milky-way">Desert stars</a></h3><p>Four nights without a street lamp.</p></div></rdev-card><rdev-card data-wide><img src="/photos/ice-cave.webp" alt="Blue walls of an ice cave"><div><h3><a href="#ice-cave">Blue ice</a></h3><p>A day walk under the glacier.</p></div></rdev-card></rdev-grid></div>`],
  carousel: ['Swipe, use the arrows or choose a place on the line', `<div class="part-card page pad basics"><rdev-carousel label="Winter trips"><ul><li><rdev-card><img src="/photos/aurora.webp" alt="Green northern lights over a forest"><div><h3><a href="#aurora">Northern lights</a></h3><p>Three nights by the fjord.</p></div></rdev-card></li><li><rdev-card><img src="/photos/cabin.webp" alt="A lit cabin in the mountains at night"><div><h3><a href="#cabin">Cabin weekend</a></h3><p>Two quiet evenings in the mountains.</p></div></rdev-card></li><li><rdev-card><img src="/photos/milky-way.webp" alt="The Milky Way over desert rocks"><div><h3><a href="#milky-way">Desert stars</a></h3><p>Four nights without a street lamp.</p></div></rdev-card></li><li><rdev-card><img src="/photos/ice-cave.webp" alt="Blue walls of an ice cave"><div><h3><a href="#ice-cave">Blue ice</a></h3><p>A day walk under the glacier.</p></div></rdev-card></li><li><rdev-card><img src="/photos/balloons.webp" alt="Hot air balloons at sunrise"><div><h3><a href="#balloons">First balloon</a></h3><p>Up before the sun, down for breakfast.</p></div></rdev-card></li></ul></rdev-carousel></div>`],
  table: ['Click a column to sort it', `<div class="part-card page basics"><rdev-table sortable stack><table><caption>Winter trips</caption><thead><tr><th scope="col">Trip</th><th scope="col">Leaves</th><th scope="col" data-number>Places</th><th scope="col" data-number>Price</th></tr></thead><tbody><tr><th scope="row">Northern lights</th><td data-value="2027-02-12">February 12</td><td data-number>6</td><td data-number>€840</td></tr><tr><th scope="row">Cabin weekend</th><td data-value="2027-03-05">March 5</td><td data-number>2</td><td data-number>€310</td></tr><tr><th scope="row">Desert stars</th><td data-value="2027-04-09">April 9</td><td data-number>11</td><td data-number>€990</td></tr><tr><th scope="row">Blue ice</th><td data-value="2027-01-22">January 22</td><td data-number>4</td><td data-number>€520</td></tr></tbody></table></rdev-table></div>`],
  breadcrumbs: ['Switch to the phone view to see it shorten', `<div class="part-card wide basics"><rdev-breadcrumbs><nav aria-label="Breadcrumbs"><ol><li><a href="#home">Nordlys</a></li><li><a href="#trips">Trips</a></li><li><a href="#norway">Norway</a></li><li><a href="#winter">Winter 2027</a></li><li><a href="#aurora" aria-current="page">Northern lights</a></li></ol></nav></rdev-breadcrumbs><strong>Northern lights</strong><p>Three nights by the fjord. We drive to wherever the sky is clear.</p></div>`],
  pagination: ['Choose a page', `<div class="part-card wide basics"><rdev-pagination page="5" pages="24"></rdev-pagination></div>`],
  board: ['Press Next act, or move over the plates', `<div class="part-card page board-scene"><rdev-board><div data-tone="1"><img src="/photos/singer.webp" alt="A singer at the microphone" style="object-position:60% 40%"><h2>Night<br>Swim</h2><time>21:00</time></div><div data-tone="3"><img src="/photos/guitar.webp" alt="A guitar player on stage in a cloud of light" style="object-position:20% 60%"><h2>Paper<br>Moth</h2><time>20:30</time></div><div data-tone="2"><img src="/photos/decks.webp" alt="A hand over a turntable in pink light" style="object-position:50% 50%"><h2>Low<br>Orbit</h2><time>22:00</time></div></rdev-board><rdev-button><button type="button">Next act</button></rdev-button></div>`],
  chart: ['Point at a month or use the arrow keys', `<div class="part-card page basics"><rdev-chart><table><caption>Nights sold</caption><thead><tr><th scope="col">Month</th><th scope="col">This winter</th><th scope="col">Last winter</th></tr></thead><tbody><tr><th scope="row">Oct</th><td>58</td><td>49</td></tr><tr><th scope="row">Nov</th><td>96</td><td>72</td></tr><tr><th scope="row">Dec</th><td>141</td><td>118</td></tr><tr><th scope="row">Jan</th><td>163</td><td>127</td></tr><tr><th scope="row">Feb</th><td>187</td><td>139</td></tr><tr><th scope="row">Mar</th><td>122</td><td>131</td></tr></tbody></table></rdev-chart></div>`],
  skeleton: ['Press the button to switch between loading and ready', `<div class="part-card page open basics"><rdev-skeleton loading label="Loading trips"><rdev-card><img src="/photos/aurora.webp" alt="Green northern lights over a forest"><div><h3><a href="#aurora">Northern lights</a></h3><p>Three nights by the fjord.</p></div></rdev-card><rdev-card><img src="/photos/cabin.webp" alt="A lit cabin in the mountains at night"><div><h3><a href="#cabin">Cabin weekend</a></h3><p>Two quiet evenings in the mountains.</p></div></rdev-card><rdev-card><img src="/photos/milky-way.webp" alt="The Milky Way over desert rocks"><div><h3><a href="#milky-way">Desert stars</a></h3><p>Four nights without a street lamp.</p></div></rdev-card></rdev-skeleton><rdev-button><button type="button" data-load>Show the trips</button></rdev-button></div>`],
  empty: ['Point at the picture', `<div class="part-card page open basics"><rdev-empty kind="search"><h3>No trips in July</h3><p>The nights are too short for stars. The season starts again in September.</p><rdev-button><button type="button">See September</button></rdev-button></rdev-empty></div>`],
  button: ['Point at a button or press it', `<div class="part-card basics"><rdev-button><button type="button">Book the trip</button></rdev-button>
    <div class="line"><rdev-button kind="quiet"><button type="button">Preview</button></rdev-button><rdev-button kind="text"><button type="button">Skip</button></rdev-button><rdev-button kind="danger"><button type="button">Delete</button></rdev-button></div>
    <div class="line"><rdev-button kind="quiet" icon><button type="button" aria-label="Add">${plus}</button></rdev-button><rdev-button><button type="button" aria-busy="true">Saving</button></rdev-button><rdev-button><button type="button" disabled>Not now</button></rdev-button></div></div>`],
  field: ['Type half an address and leave the field', `<div class="part-card basics"><rdev-field><label>Email</label><input type="email" name="email" autocomplete="email" required><p data-hint>Only for this booking.</p><p data-error>Enter an address like you@example.com.</p></rdev-field>
    <rdev-field><label>Trip</label><select name="trip"><option value="aurora">Northern lights, February</option><option value="cabin">Cabin weekend, March</option><option value="stars">Desert stars, April</option></select></rdev-field>
    <rdev-field><label>Anything we should know?</label><textarea name="note" placeholder="Food, health, fear of the dark"></textarea></rdev-field></div>`],
  choice: ['Choose with a click, the arrow keys or Space', `<div class="part-card basics"><rdev-choice card><fieldset><legend>Camera</legend><label><input type="radio" name="camera" value="own" checked><span>I bring my own</span><small>Any camera with a manual mode</small></label><label><input type="radio" name="camera" value="rent"><span>Lend me one</span><small>Full frame, tripod and two lenses</small></label></fieldset></rdev-choice>
    <rdev-choice><label><input type="checkbox" name="boots" checked><span>Warm boots</span></label><label><input type="checkbox" name="lamp"><span>Headlamp</span></label></rdev-choice></div>`],
  card: ['Point at the card. All of it is one link', `<div class="part-card bare basics"><rdev-card><img src="/photos/aurora.webp" alt="Green northern lights over a forest"><div><rdev-label tone="good">6 places left</rdev-label><h3><a href="#card">Northern lights</a></h3><p>Three nights by the fjord. We drive to wherever the sky is clear.</p><footer><rdev-avatar><span role="img" aria-label="Ida Moen">IM</span><img src="/photos/lorikeet.webp" alt="Pip, the camp bird"></rdev-avatar><span>February</span></footer></div></rdev-card></div>`],
  label: ['Change the tone in Customize', `<div class="part-card basics fit"><strong>Booking NS 2047</strong><div class="line"><rdev-label tone="good">Confirmed</rdev-label><rdev-label>Draft</rdev-label><rdev-label tone="accent">New</rdev-label><rdev-label tone="warning">Waiting</rdev-label><rdev-label tone="bad">Cancelled</rdev-label></div></div>`],
  alert: ['Change the tone in Customize', `<div class="part-card basics"><rdev-alert tone="warning"><strong>It gets cold out there</strong><p>Plan for minus fifteen. We lend warm boots in every size.</p></rdev-alert>
    <rdev-alert tone="bad"><strong>The payment did not go through</strong><p>Your place is held until midnight.</p><rdev-button kind="quiet" size="small"><button type="button">Pay again</button></rdev-button></rdev-alert>
    <rdev-alert tone="good"><strong>Clear sky tonight</strong><p>We go as planned.</p></rdev-alert></div>`],
  avatar: ['Photos and initials overlap in a row', `<div class="part-card basics fit"><strong>Going with you</strong><rdev-avatar><img src="/photos/lorikeet.webp" alt="Pip"><span role="img" aria-label="Ida Moen">IM</span><img src="/photos/tiger.webp" alt="Theo"><span role="img" aria-label="Lena Bąk">LB</span><span role="img" aria-label="and 4 more">+4</span></rdev-avatar></div>`],
  combobox: ['Type a name, a country or “sky”', `<div class="part-card"><strong>Where to?</strong><rdev-combobox placeholder="Place or country"><select name="place" aria-label="Where to?"><option value=""></option>
      <optgroup label="Mountains"><option value="bromo" data-note="Indonesia" data-image="/photos/volcano-morning.webp">Mount Bromo</option><option value="etna" data-note="Italy" data-image="/photos/eruption.webp">Etna</option><option value="tatry" data-note="Poland" data-image="/photos/cabin.webp">Tatry, Zakopane</option></optgroup>
      <optgroup label="Islands"><option value="acores" data-note="Portugal" data-image="/photos/wave.webp">Açores</option><option value="vatnajokull" data-note="Iceland" data-image="/photos/ice-cave.webp">Vatnajökull</option></optgroup>
      <optgroup label="Night sky"><option value="tromso" data-note="Norway" data-image="/photos/aurora.webp">Tromsø</option><option value="atacama" data-note="Chile" data-image="/photos/milky-way.webp">Atacama</option><option value="kapadokya" data-note="Türkiye" data-image="/photos/balloons.webp">Kapadokya</option></optgroup>
    </select></rdev-combobox></div>`],
  calendar: ['Click two days or type “next weekend”', `<div class="part-card wide"><rdev-calendar><input type="date" name="from" aria-label="From"><input type="date" name="to" aria-label="To"></rdev-calendar></div>`],
  command: ['Type, use the arrow keys and press Enter', `<div class="part-card bare"><rdev-command><button type="button" data-open-command>Open as a window</button><dialog aria-label="Commands" closedby="any"><div>
      <section aria-label="Trip"><button type="button" value="weekend" data-words="dates book">Go next weekend <small>Fills in the calendar</small></button><button type="button" value="person">Add one more person <small>Up to 24</small></button><button type="button" data-page="place" data-words="destination where">Change the place <small>Bromo, Açores, Tromsø</small></button></section>
      <section aria-label="Page"><button type="button" value="link" data-words="share url">Copy the link <small>Send it to a friend</small></button><button type="button" value="reset">Start over <small>Back to an empty plan</small></button></section>
      <section aria-label="Place" data-page="place"><button type="button" value="bromo">Mount Bromo <small>Indonesia</small></button><button type="button" value="acores">Açores <small>Portugal</small></button><button type="button" value="tromso">Tromsø <small>Norway</small></button></section>
    </div></dialog></rdev-command><p role="status"></p></div>`],
  passcode: ['Type 246 810 for the right code, anything else is wrong', `<div class="part-card fit"><strong>Enter the code</strong><rdev-passcode><input name="code" aria-label="Six digit code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></rdev-passcode></div>`],
  stepper: ['Click, hold, type or drag the number sideways', `<div class="part-card fit row"><rdev-stepper><input type="number" name="people" aria-label="People" min="1" max="24" value="2"></rdev-stepper><span>people</span></div>`],
  tags: ['Pick an idea or type your own and press Enter', `<div class="part-card"><strong>Topics</strong><rdev-tags><input type="text" name="topics" aria-label="Topics" value="Sunrise, Hiking"></rdev-tags></div>`],
  tabs: ["Switch panels with Left and Right", `<div class="ui-demo"><rdev-tabs>${content.tabs.join("")}</rdev-tabs></div>`],
  menu: ["Open Actions with Down and dismiss with Escape", `<div class="ui-demo"><rdev-menu>${content.menu.join("")}</rdev-menu></div>`],
  drawer: ["Open Details and press Escape to return", `<div class="ui-demo"><rdev-drawer>${content.drawer.join("")}</rdev-drawer></div>`],
  'dialog': ["Press Details and close with Escape", `<div class="rift">${collection}<rdev-dialog><rdev-press-button><button type="button" commandfor="info" command="show-modal">Details</button></rdev-press-button><dialog id="info" aria-label="Export details" closedby="any"><p>24 photos · 86 MB</p><form method="dialog"><rdev-press-button><button autofocus data-close>Close</button></rdev-press-button></form></dialog></rdev-dialog></div>`],
  'tooltip': ["Hover or Tab to Queue and dismiss with Escape", `<div class="rift">${collection}<rdev-tooltip><rdev-press-button><button type="button" aria-describedby="hint">Queue</button></rdev-press-button><span id="hint" role="tooltip" hidden>Review the saved settings</span></rdev-tooltip></div>`],
  'toast': ["Save twice, then hover, focus or swipe a notice", `<div class="rift">${collection}<rdev-toast>${content.toast.join('')}</rdev-toast><rdev-press-button><button type="button">Save settings</button></rdev-press-button></div>`],
  color: ['Pick a swatch or type a hex color', `<form style="width:min(86%,320px);margin:auto;color:#20251f;text-align:left"><strong>Accent</strong><rdev-color swatches="#52ffc9 #9652ed #2962dc #ff6163"><input type="color" aria-label="Accent" name="accent" value="#52ffc9"></rdev-color></form>`],
  range: ['Drag, use arrow keys or type a percentage', `<form style="width:min(86%,320px);margin:auto;color:#20251f;text-align:left"><strong>Opacity</strong><rdev-range chip default="40" unit="%"><input type="range" aria-label="Opacity" name="opacity" min="0" max="100" step="5" value="65"></rdev-range></form>`],
  'switch': ["Click or press Space to toggle", `<div class="rift">${collection}<label>Include GPS <rdev-switch>${content.switch.join('')}</rdev-switch></label></div>`],
  'progress': ["Cycle through waiting, exporting and finished", `<div class="rift">${collection}<rdev-progress>${content.progress.join('')}</rdev-progress><rdev-press-button><button type="button">Next step</button></rdev-press-button></div>`],
  'transition': ["Change layout to preview the shared photo and heading", `<div class="rift"><rdev-transition>${content.transition.join('')}</rdev-transition><rdev-press-button><button type="button">Change layout</button></rdev-press-button></div>`],
  'roll': ['Hover or tab to the label', shop('Breakwater', 'Archival pigment print · $85', `<rdev-roll><button type="button">Browse prints</button></rdev-roll>`)],
  'shine': ['Move across the card or focus it', shop('The gift<br>of art', 'Digital gift cards from $25', `<rdev-shine><button type="button">${gift} Gift card</button></rdev-shine>`)],
  'press-button': ['Press and release with a pointer or keyboard', player(`<rdev-press-button><button aria-label="Skip 15 s" type="button"><span aria-hidden="true">↻</span> 15 s</button></rdev-press-button>`)],
  'burst': ['Click or press Space to save', shop('Breakwater', 'Limited edition · 30 × 40 cm', `<rdev-burst><button type="button" aria-pressed="false">${heart} Save</button></rdev-burst>`)],
  'hold': ['Hold with a pointer, Enter or Space', account(`<rdev-hold><button type="button">Hold to delete</button></rdev-hold>`, true)],
  'submit': ['Subscribe three times to see a failed request', shop('New print<br>alerts', 'Get an email when a new edition drops.', `<rdev-submit><button type="submit">Subscribe</button></rdev-submit>`)],
  'segment': ['Choose a plan or use the arrow keys', account(`<rdev-segment role="group" aria-label="Billing"><button type="button" aria-pressed="true" value="month">Monthly</button><button type="button" value="year" aria-pressed="false">Yearly</button></rdev-segment>`, false)],
  'morph': ['Activate the icon to switch states', player(`<rdev-morph icon="play"><button type="button" aria-label="Playback" aria-pressed="false" aria-expanded="false"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M5 3L21 12L5 21Z" fill="currentColor"/></svg></button></rdev-morph>`)],
  'trace': ['Point at the edge or tab to the button', player(`<rdev-trace><button type="button">Share</button></rdev-trace>`)],
  pointer: ["Move across the titles and drag the strip", `<div class="study">
<rdev-pointer><div class="mast"><strong><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 3h8v8H2zM14 3h8v8h-8zM2 15h8v6H2zM14 15h8v6h-8z" /></svg> Film director</strong><span>London, UK</span>
<rdev-spill>
<a href="mailto:studio@maravale.example">Contact <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a></rdev-spill></div><h2>Mara Vale</h2><section aria-label="Selected film stills">
<a href="/photos/eruption.webp" data-pointer="View">
<rdev-drift><img src="/photos/eruption.webp" alt="Volcanic eruption" /></rdev-drift><footer> Where the Earth Opens <small>Documentary, 2025</small></footer></a>
<a href="/photos/wave.webp" data-pointer="View">
<rdev-drift><img src="/photos/wave.webp" alt="Ocean wave" /></rdev-drift><footer>Undertow <small>Short film, 2024</small></footer></a>
<a href="/photos/aurora.webp" data-pointer="Play">
<rdev-drift><img src="/photos/aurora.webp" alt="Northern lights" /></rdev-drift><footer>After Dark <small>Short film, 2023</small></footer></a><div class="strip" data-pointer="Drag" tabindex="0" role="region" aria-label="Location stills"><img src="/photos/ice-cave.webp" alt="Ice cave" /><img src="/photos/balloons.webp" alt="Hot air balloons" /><img src="/photos/cabin.webp" alt="Cabin" /></div></section></rdev-pointer></div>`],
  tug: ["Move near a button or tab to it", `<div class="study" data-tug-area><div class="mast"><b>Bayform</b> Architects</div><section><div><h2>Talk to<br />our studio</h2><p>Clerkenwell, London<br />+44 20 7946 0126</p><nav>
<rdev-tug max-pull="7">
<rdev-spill>
<a href="mailto:office@bayform.example" aria-label="Email the office"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5h20v14H2zM2 5l10 9L22 5" /></svg></a></rdev-spill></rdev-tug>
<rdev-tug max-pull="7">
<rdev-spill>
<a href="tel:+442079460126" aria-label="Call the office"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h5l2 5-3 3q2 4 6 6l3-3 5 2v5Q5 23 3 3Z" /></svg></a></rdev-spill></rdev-tug>
<rdev-tug max-pull="7">
<rdev-spill>
<a href="https://maps.google.com/?q=Clerkenwell+London" aria-label="Find Clerkenwell"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0" /></svg></a></rdev-spill></rdev-tug></nav></div>
<rdev-tug strength=".37" max-pull="22" reach="145">
<rdev-spill>
<a href="mailto:office@bayform.example?subject=New%20project"><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg>Start a project</span></a></rdev-spill></rdev-tug></section></div>`],
  glimpse: ["Hover or focus a row", `<div class="study"><div class="mast"><h2>Meridian</h2> Expedition archive </div>
<rdev-glimpse class="own">
<a href="/photos/ice-cave.webp"><img src="/photos/ice-cave.webp" alt="" /><span>Vatnajökull</span><small>Iceland</small><time>2025</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/milky-way.webp"><img src="/photos/milky-way.webp" alt="" /><span>Atacama</span><small>Chile</small><time>2024</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/balloons.webp"><img src="/photos/balloons.webp" alt="" /><span>Cappadocia</span><small>Türkiye</small><time>2023</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/aurora.webp"><img src="/photos/aurora.webp" alt="" /><span>Lofoten</span><small>Norway</small><time>2022</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/volcano.webp"><img src="/photos/volcano.webp" alt="" /><span>Haleakalā</span><small>USA</small><time>2021</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/wave.webp"><img src="/photos/wave.webp" alt="" /><span>Nazaré</span><small>Portugal</small><time>2020</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/eruption.webp"><img src="/photos/eruption.webp" alt="" /><span>Reykjanes</span><small>Iceland</small><time>2019</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a>
<a href="/photos/cabin.webp"><img src="/photos/cabin.webp" alt="" /><span>Lapland</span><small>Finland</small><time>2018</time><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a></rdev-glimpse></div>`],
  trail: ["Move or swipe across the poster", `<div class="study">
<rdev-trail class="own" tabindex="0" aria-label="Festival photographs"><img src="/photos/fox.webp" alt="" /><img src="/photos/tiger.webp" alt="" /><img src="/photos/lorikeet.webp" alt="" /><img src="/photos/jellyfish.webp" alt="" /><img src="/photos/sun-parrot.webp" alt="" /><div class="mast">Wildlife photography festival</div><h2>Wild eyes</h2><footer> 12–15 June 2027 · Bristol<rdev-spill>
<a href="mailto:entries@wildeyes.example">Submit a photo <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M4 4h16v16" /></svg></a></rdev-spill></footer></rdev-trail></div>`],
  peek: ["Drag to reveal night or press Enter", `<div class="study">
<rdev-peek label="Switch between day and night"><div><img src="/photos/volcano-morning.webp" alt="Mountain landscape" /><h2>Wake up<br /><i>slow.</i></h2></div><div><img src="/photos/cabin-2x.webp" alt="Mountain cabin under the aurora" /><div class="night">Stay up<br /><i>late.</i></div></div></rdev-peek><div class="mast"><strong><svg viewBox="0 0 50 30" aria-hidden="true"><path d="M1 28 17 3 33 28H1M16 28 32 3 48 28H16" fill="none" stroke="currentColor" stroke-width="2" /></svg> Ember Lodge</strong>
<rdev-spill>
<a href="mailto:stay@ember.example">Ask about dates</a></rdev-spill></div><footer> Private lodge for two · Iceland<span>Drag to see night or press Enter</span></footer></div>`],
  wake: ["Drag across the water or press Enter", `<div class="study"><div class="mast"><b>Saltline®</b><span>Brighton, UK</span></div><section><h2>Sea swimming<br />for beginners</h2><p>Saturdays at 8 am<br />Meet at West Pier</p>
<rdev-spill>
<a href="mailto:swim@saltline.example">Join a swim <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" /></svg></a></rdev-spill></section>
<rdev-wake tabindex="0" role="group" aria-label="Press Enter to make a ripple"><img alt="A breaking ocean wave" src="/photos/wave.webp" /></rdev-wake></div>`],
  toss: ["Drag a shape and let go", `<div class="study"><div class="mast"><h2>Small batch soda</h2><span>Made in Bristol</span></div>
<rdev-toss>${tossItems()}</rdev-toss><footer> Throw the ingredients around or tap one to ask about a flavour. </footer></div>`],
  roam: ["Drag or use the arrow keys", `<div class="study"><div class="mast"><h2>Field Notes</h2> Photo archive </div>
<rdev-roam class="own" tabindex="0" role="region" aria-label="Photo archive. Drag or use arrow keys.">
${archive.map(([name, label]) => `<a href="/photos/${name}.webp"><img src="/photos/${name}.webp" alt="" />${label}</a>`).join('\n')}</rdev-roam><aside>Tap to explore · Drag or use arrow keys</aside>
<rdev-spill><button data-roam-exit> Exit explore mode </button></rdev-spill></div>`],
  sideways: ["Scroll to move sideways ↓", `<div class="layout-scroll norda-scroll"><rdev-sideways class="own"><figure><img src="/photos/volcano.webp" alt="The crater"><figcaption><em>The crater</em><br>Iceland<br><a href="/photos/volcano.webp">View print</a></figcaption></figure>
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
  bento: ["Choose a portrait", `<div class="layout-scroll norda-scroll"><div class="layout-page"><rdev-bento class="own"><article><button><img src="/photos/tiger.webp" alt=""><b><i>Ravi</i></b><span>Bengal tiger</span></button><p>Ravi spends hot afternoons in the pool. His striped coat helps him disappear into tall grass.</p></article>
<article><button><img src="/photos/fox.webp" alt=""><b><i>Fern</i></b><span>Red fox</span></button><p>Fern caches spare food under leaves. Her ears can pick up the movement of mice under snow.</p></article>
<article><button><img src="/photos/lorikeet.webp" alt=""><b><i>Pip</i></b><span>Rainbow lorikeet</span></button><p>Pip uses the brush at the tip of his tongue to collect nectar from flowers.</p></article>
<article><button><img src="/photos/sun-parrot.webp" alt=""><b><i>Mango</i></b><span>Sun conure</span></button><p>Mango calls across the aviary at breakfast. Wild conures use these calls to stay together in flight.</p></article>
<article><button><img src="/photos/jellyfish.webp" alt=""><b><i>The drift</i></b><span>Moon jellies</span></button><p>A group of jellyfish is called a bloom. Gentle currents keep our colony suspended in the water.</p></article>
</rdev-bento></div></div>`],
  chapters: ["Scroll through the night ↓", `<div class="layout-scroll norda-scroll"><rdev-chapters class="own"><article><img src="/photos/night-seat.webp" alt="Sleeper train seat"><time>21:00</time><h2>The platform slips away</h2><p>A whistle cuts through the talk in the corridor. The woman opposite waves at someone I can’t see. Our reflections follow us past the last lit windows of Vienna. I put my ticket inside my book and leave the page unread.</p></article>
<article><img src="/photos/night-cabin.webp" alt="Sleeper train cabin"><time>02:00</time><h2>Somewhere in the Alps</h2><p>The silence wakes me. We have stopped beside a wall of stone, close enough to touch. A door clicks shut two cars down. Then a small tug runs the length of the train and the glass of water starts to tremble again.</p></article>
<article><img src="/photos/night-bunk.webp" alt="Sleeper train bunk"><time>07:00</time><h2>Breakfast on the lagoon</h2><p>There is coffee in a paper cup and a warm roll in a bag hanging from the door. I fold the blanket and pull up the blind. Water on both sides, a thin line of poles, then the first roofs of Venice.</p></article>
</rdev-chapters></div>`],
  expand: ["Scroll to open the view ↓", `<div class="layout-scroll norda-scroll"><rdev-expand class="own"></rdev-expand></div>`],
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
<article class="own" style="--bg:#0f3a35"><section><strong>09:00</strong><div><h3>Sleep in</h3><p>Nights are long here, so mornings are slow. Breakfast stays on the table until ten.</p></div></section><img src="/photos/fox.webp" alt="Fox resting in dry grass"></article>
<article class="own" style="--bg:#ff5630;--fg:#2a0a02"><section><strong>13:00</strong><div><h3>Walk out</h3><p>Two or three hours on foot with a guide who grew up nearby. We lend you the boots.</p></div></section><img src="/photos/eruption.webp" alt="Volcanic eruption"></article>
<article class="own" style="--bg:#b9d4f2;--fg:#0c2340"><section><strong>18:00</strong><div><h3>Eat together</h3><p>One long table, local food and the forecast for the night. Then we pick a spot.</p></div></section><img src="/photos/wave.webp" alt="Ocean wave in the sun"></article>
<article class="own" style="--bg:#1c1b45"><section><strong>23:00</strong><div><h3>Look up</h3><p>We drive until the last street lamp is gone. Blankets, tea and nothing else to do.</p></div></section><img src="/photos/aurora.webp" alt="Northern lights over a forest"></article>
</rdev-pile></div></div>`],
  split: ['Drag the line or press the arrow keys', `<div class="norda"><rdev-split><figure><img class="plain" src="/photos/aurora.webp" alt="Northern lights as the eye sees them, pale and gray" draggable="false"><figcaption>Your eye</figcaption></figure><figure><img src="/photos/aurora.webp" alt="The same lights in a photo, green and purple" draggable="false"><figcaption>Camera</figcaption></figure></rdev-split></div>`],
  fold: ['Select a question', `<div class="norda"><div><h3>Good to know</h3><rdev-fold>
<details open><summary>What if we see no lights?</summary><p>It happens. You come back free the same winter.</p></details>
<details><summary>How cold does it get?</summary><p>Between −5 and −25 °C. We lend you a down jacket, boots and mittens.</p></details>
<details><summary>Can I come alone?</summary><p>Yes, about half of our guests do. You get your own room at no extra cost.</p></details>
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
    `<article><small>FIELD NOTES　 /　 2026</small><rdev-arc class="own" status="Photo {index} of {total}"><figure><img src="/photos/balloons.webp" alt=""><figcaption>Cappadocia</figcaption></figure><figure><img src="/photos/cabin-2x.webp" alt=""><figcaption>Lapland</figcaption></figure><figure><img src="/photos/eruption.webp" alt=""><figcaption>Iceland</figcaption></figure><figure><img src="/photos/tiger.webp" alt=""><figcaption>Bengal</figcaption></figure><figure><img src="/photos/lorikeet.webp" alt=""><figcaption>Queensland</figcaption></figure><figure><img src="/photos/jellyfish.webp" alt=""><figcaption>Okinawa</figcaption></figure></rdev-arc></article>`,
  ],
  rotor: [
    'Hover to pause or choose Next word',
    `<article><small>${star}　STUDIO PUNKT</small><h3>We build sites <br>that <rdev-rotor></rdev-rotor></h3><button>Meet the studio ${arrow}</button></article>`,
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
    '<small>NATURE GALLERY　 /　 OPEN AIR</small><slot></slot><rdev-ticker class="own"></rdev-ticker>',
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
  if (name === 'autoplay') {
    const demo = document.createElement('div')
    demo.className = 'autoplay-demo'
    demo.innerHTML = `<img src="/photos/lorikeet.webp" alt="Rainbow lorikeet"><rdev-autoplay>${filters.map(([name, label, min, max, value, stops]) =>
      `<label class="demo-slider"><span>${label} <output></output></span><input name="${name}" type="range" min="${min}" max="${max}" step="0.01" value="${value}" data-autoplay="${stops}"></label>`).join('')}</rdev-autoplay>`
    const controls = demo.querySelector('rdev-autoplay')
    el.replaceChildren(...controls.childNodes)
    controls.replaceWith(el)
    document.querySelector('#art').replaceWith(demo)
    return
  }
  const parts = fieldParts(name, new Map())
  if (parts) return mountField(name, el, parts)
  if (name === 'press' || name === 'bevel') {
    el.innerHTML = '<img alt="Photo">'
    return
  }
  const scene = scenes[name]
  if (!scene) return
  const wrapper = document.createElement('div')
  // The shared fields bring their own buttons, so they stay out of the common scene styles.
  wrapper.className = scene[1].startsWith('<div class="part-card') ? 'part-scene' : 'scene ' + (name === 'tabs' ? 'studio-tabs' : name)
  wrapper.innerHTML = scene[1]
  document.querySelector('.hint span').textContent = scene[0]
  // Scenes with a slot get the element there; another one may already be part of the scene.
  const preview = !wrapper.querySelector('slot') && wrapper.querySelector('rdev-' + name)
  if (preview) {
    for (const attr of preview.attributes) el.setAttribute(attr.name, attr.value)
    el.replaceChildren(...preview.childNodes)
    preview.replaceWith(el)
    document.querySelector('#art').replaceWith(wrapper)
    if (name === 'board') wrapper.querySelector('button').addEventListener('click', () => { el.index = (el.index + 1) % 3 })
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
    if (content[name]) el.innerHTML = content[name].join('')
  } else {
    wrapper.replaceWith(el)
    el.append(wrapper)
  }
  if (name === 'ticker') {
    const photos = wrapper.lastElementChild
    photos.innerHTML = ['fox', 'lorikeet', 'wave', 'tiger', 'jellyfish']
      .map((n) => `<img src="/photos/${n}.webp" alt="${n}">`)
      .join('')
    return photos
  }
}
