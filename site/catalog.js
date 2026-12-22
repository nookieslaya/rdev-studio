import { gift, heart } from './button-icons.js'
import {holoCard} from './holo-card.js'
import {glowCards, glowCard} from './glow-cards.js'

export const categories = {photo:'Single photo', photos:'Multiple photos', cards:'Cards', backgrounds:'Backgrounds', text:'Text', navigation:'Navigation', cursor:'Cursor', buttons:'Buttons', interface:'Interface', forms:'Forms', templates:'Templates'}
export const triggers = {hover:'Hover', move:'Pointer movement', click:'Click and type', auto:'Plays by itself'}

const photo = (name, alt, attributes = '') => `<img src="/photos/${name}.webp" alt="${alt}" ${attributes}>`
const cabin = photo('cabin-2x', 'Cabin under the northern lights', 'width="600" height="600"')

const fanOf = names => `<rdev-card-fan>${names.map((name, index) => `<rdev-holo pattern="${index % 2 ? 'rainbow' : 'cosmos'}">${photo(name, '')}</rdev-holo>`).join('')}</rdev-card-fan>`

export const deck = photo('balloons','Hot air balloons') + photo('jellyfish','Jellyfish') + photo('eruption','Volcanic eruption') + photo('lorikeet','Lorikeet') + photo('cabin-2x','Cabin under the northern lights')

// Newest first. Add a new effect at the top, its demo in detail.js and its guide in effect-guide.js.
// `terms` holds words people may search for that are missing from the title and blurb.
const shortcuts = [
  ['Library','M4 4h16v16H4z M4 15l5-5 5 5 3-3 3 3'],
  ['Favorites','M12 21L3 11C-1 4 8 1 12 7C16 1 25 4 21 11Z'],
  ['Albums','M3 5h7l2 3h9v12H3Z'],
  ['Explore','M12 2a10 10 0 1 0 .01 0 M16 8l-3 5-5 3 3-5Z'],
  ['Saved','M6 3h12v18l-6-4-6 4Z']
]
const svg = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}"/></svg>`
export const colors = ['#3369de','#cd3866','#b86908','#07816d','#8152c7']
export const icons = shortcuts.map(([label,path]) => `<button type="button" aria-label="${label}">${svg(path)}</button>`)
export const dockLinks = url => shortcuts.map(([,path],i) => {
  const {slug,title} = effects[i]
  return `<a href="${url(slug)}" aria-label="${title}">${svg(path)}</a>`
}).join('')

export const effects = [
  {slug:'range', title:'Range', category:'forms', trigger:'click', blurb:'Drag, use arrow keys or type a percentage', stage:'#ffc857', tile:`<div class="ui-mini field-mini" inert>Opacity<rdev-range style="width:100%" chip default="40" unit="%"><input type="range" aria-label="Opacity" name="opacity" min="0" max="100" value="65"></rdev-range></div>`},
  {slug:'color', title:'Color', category:'forms', trigger:'click', blurb:'Pick a swatch or type a hex color', stage:'#9fd8ff', tile:`<div class="ui-mini field-mini" inert>Accent<rdev-color style="width:100%" swatches="#52ffc9 #9652ed #2962dc #ff6163"><input type="color" aria-label="Accent" name="accent" value="#52ffc9"></rdev-color></div>`},
  {slug:'tabs', title:'Tabs', category:'interface', trigger:'click', blurb:'Switch panels with Left and Right', stage:'#234f42', tile:`<div class="ui-mini tabs-mini" aria-hidden="true"><div class="tabs-row"><span>Projects</span><span>Clients</span><span>Team</span><i></i></div><div class="tabs-panel"><b></b><b></b><b></b></div></div>`},
  {slug:'menu', title:'Menu', category:'interface', trigger:'click', blurb:'Open Actions with Down and dismiss with Escape', stage:'#ff8a65', tile:`<div class="ui-mini menu-mini" aria-hidden="true"><span class="mini-pill">Actions<svg viewBox="0 0 24 24"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg></span><div class="ui-sheet"><span><i></i>View details</span><span><i></i>Favorite</span><hr><span class="danger"><i></i>Archive</span></div></div>`},
  {slug:'drawer', title:'Drawer', category:'interface', trigger:'click', blurb:'Open Details and press Escape to return', stage:'#3b3fa0', tile:`<div class="ui-mini drawer-mini" aria-hidden="true"><div class="drawer-frame"><span><i></i><b></b></span><span><i></i><b></b></span><span><i></i><b></b></span><div class="ui-sheet"><i></i><strong>Fire line</strong><b></b></div></div></div>`},
  {slug:'dialog', title:'Dialog', category:'interface', trigger:'click', blurb:'Open a dialog from its button', stage:'#d8e86a', tile:`<div class="ui-mini dialog-mini"><rdev-press-button class="button-mini"><button tabindex="-1" type="button">Details</button></rdev-press-button><div class="ui-sheet" aria-hidden="true"><strong>Fire line</strong><span>24 photos · 86 MB</span><i>Close</i></div></div>`},
  {slug:'tooltip', title:'Tooltip', category:'interface', trigger:'hover', blurb:'Reveal a hint on hover or keyboard focus', stage:'#ffd9b8', tile:`<div class="ui-mini"><rdev-tooltip delay="120"><rdev-press-button class="button-mini"><button tabindex="-1" type="button" aria-describedby="tile-tooltip">Queue</button></rdev-press-button><span id="tile-tooltip" role="tooltip" hidden>Review the saved settings</span></rdev-tooltip></div>`},
  {slug:'toast', title:'Toast', category:'interface', trigger:'click', blurb:'Stack notices with swipe and undo', stage:'#8fd6c8', tile:`<div class="ui-mini toast-mini"><rdev-press-button class="button-mini"><button tabindex="-1" type="button">Save settings</button></rdev-press-button><rdev-toast duration="2600" inert></rdev-toast></div>`},
  {slug:'switch', title:'Switch', category:'forms', trigger:'click', blurb:'Stretch a switch from dash to check', stage:'#e4572e', tile:`<div class="ui-mini ui-rows"><label>Full resolution <rdev-switch><input type="checkbox" role="switch" checked tabindex="-1"></rdev-switch></label><label>Include GPS <rdev-switch><input type="checkbox" role="switch" tabindex="-1"></rdev-switch></label></div>`},
  {slug:'progress', title:'Progress', category:'forms', trigger:'click', blurb:'Show waiting, progress and completion', stage:'#5b8def', tile:`<div class="ui-mini ui-rows progress-mini"><span><b>rift-06.zip</b><small>35%</small></span><rdev-progress><progress value="35" max="100" aria-label="Export"></progress></rdev-progress></div>`},
  {slug:'transition', title:'Transition', category:'navigation', trigger:'click', blurb:'Carry a photo and heading between pages', stage:'#17444f', tile:`<div class="ui-mini transition-mini" aria-hidden="true"><img src="/photos/volcano-morning.webp" alt=""><strong>Fire line</strong></div>`},
  {slug:'roll', title:'Roll', category:'buttons', trigger:'hover', blurb:'Roll a label one letter at a time', terms:'button Browse prints', stage:'#f7f1e4', tile:`<rdev-roll class="button-mini"><button tabindex="-1" type="button">Browse prints</button></rdev-roll>`},
  {slug:'shine', title:'Shine', category:'buttons', trigger:'hover', blurb:'Follow the pointer with a wash of light', terms:'button Gift card', stage:'linear-gradient(125deg,#dfc39b,#fff8df,#d5ac80)', tile:`<rdev-shine class="button-mini"><button tabindex="-1" type="button">${gift} Gift card</button></rdev-shine>`},
  {slug:'press-button', title:'Press', category:'buttons', trigger:'click', blurb:'Spring back from a press with a ring of ink', terms:'button Skip 15 s', stage:'repeating-radial-gradient(circle,#24183f 0 10cqw,#392655 10cqw 10.5cqw)', tile:`<rdev-press-button class="button-mini"><button tabindex="-1" type="button">↻ 15 s</button></rdev-press-button>`},
  {slug:'burst', title:'Burst', category:'buttons', trigger:'click', blurb:'Scatter sparks when you save a favorite', terms:'button Save', stage:'#ffdfcd', tile:`<rdev-burst class="button-mini"><button tabindex="-1" type="button" aria-pressed="false">${heart} Save</button></rdev-burst>`},
  {slug:'hold', title:'Hold', category:'buttons', trigger:'click', blurb:'Require a sustained press to confirm', terms:'button Hold to delete', stage:'#fff6f5', tile:`<rdev-hold class="button-mini"><button tabindex="-1" type="button">Delete</button></rdev-hold>`},
  {slug:'submit', title:'Submit', category:'buttons', trigger:'click', blurb:'Show progress, success and failure on one button', terms:'button Subscribe', stage:'#25382e', tile:`<rdev-submit class="button-mini"><button tabindex="-1" type="submit">Subscribe</button></rdev-submit>`},
  {slug:'segment', title:'Segment', category:'buttons', trigger:'click', blurb:'Slide a pill between choices', terms:'button Monthly', stage:'#dddafa', tile:`<rdev-segment class="button-mini" role="group" aria-label="Billing"><button tabindex="-1" type="button" aria-pressed="true" value="month">Mo</button><button tabindex="-1" type="button" value="year" aria-pressed="false">Yr</button></rdev-segment>`},
  {slug:'morph', title:'Morph', category:'buttons', trigger:'click', blurb:'Turn a play icon into pause or a menu into close', terms:'button Play', stage:'#100d23', tile:`<rdev-morph icon="play" class="button-mini"><button tabindex="-1" type="button" aria-label="Playback" aria-pressed="false" aria-expanded="false"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M5 3L21 12L5 21Z" fill="currentColor"/></svg></button></rdev-morph>`},
  {slug:'trace', title:'Trace', category:'buttons', trigger:'hover', blurb:'Draw a border from the point of entry', terms:'button Share', stage:'linear-gradient(135deg,#472951,#100d23)', tile:`<rdev-trace class="button-mini"><button tabindex="-1" type="button">Share ↗</button></rdev-trace>`},
  {slug:'pointer', title:'Pointer', category:'cursor', trigger:'move', blurb:'Turn the cursor into a label, outline or inversion disc', terms:'pointer cursor turn the cursor into a label, outline or inversion disc', stage:'#101010', tile:`<rdev-pointer class="gesture-mini mini-pointer"><img src="/photos/eruption.webp" alt=""></rdev-pointer>`},
  {slug:'tug', title:'Tug', category:'cursor', trigger:'move', blurb:'Pull a button and its icon toward the pointer', terms:'tug cursor pull a button and its icon toward the pointer', stage:'#e5e5dc', tile:`<rdev-tug class="gesture-mini mini-tug"><button tabindex="-1" aria-label="Pull"><span></span></button></rdev-tug>`},
  {slug:'glimpse', title:'Glimpse', category:'cursor', trigger:'move', blurb:'Preview a photograph beside each link', terms:'glimpse cursor preview a photograph beside each link', stage:'#f6f2e7', tile:`<rdev-glimpse class="gesture-mini mini-glimpse" aria-hidden="true">
    <a><span>Iceland</span><img src="/photos/ice-cave.webp" alt=""></a>
    <a><span>Lapland</span><img src="/photos/cabin.webp" alt=""></a>
    <a><span>Norway</span><img src="/photos/aurora.webp" alt=""></a></rdev-glimpse>`},
  {slug:'trail', title:'Trail', category:'cursor', trigger:'move', blurb:'Leave a trail of photographs behind the pointer', terms:'trail cursor leave a trail of photographs behind the pointer', stage:'#ff602a', tile:`<rdev-trail class="gesture-mini mini-trail"><img src="/photos/tiger.webp" alt=""><img src="/photos/fox.webp" alt=""><img src="/photos/wave.webp" alt=""></rdev-trail>`},
  {slug:'peek', title:'Peek', category:'photo', trigger:'move', blurb:'Reveal a second scene through merging drops', terms:'peek photo reveal a second scene through merging drops', stage:'#171411', tile:`<rdev-peek class="gesture-mini mini-peek"><img src="/photos/volcano-morning.webp" alt=""><img src="/photos/cabin.webp" alt=""></rdev-peek>`},
  {slug:'wake', title:'Wake', category:'photo', trigger:'move', blurb:'Send ripples across a photograph', terms:'wake photo send ripples across a photograph', stage:'#dff4ef', tile:`<rdev-wake class="gesture-mini mini-wake"></rdev-wake>`},
  {slug:'toss', title:'Toss', category:'interface', trigger:'move', blurb:'Throw rounded shapes and watch them collide', terms:'toss interface throw rounded shapes and watch them collide', stage:'#ffbcdd', tile:`<rdev-toss class="gesture-mini mini-toss"><i></i><i></i><i></i></rdev-toss>`},
  {slug:'roam', title:'Roam', category:'photos', trigger:'move', blurb:'Explore a looping wall of photographs', terms:'roam photos explore a looping wall of photographs', stage:'#101112', tile:`<rdev-roam class="gesture-mini mini-roam"><img src="/photos/aurora.webp" alt=""><img src="/photos/tiger.webp" alt=""><img src="/photos/ice-cave.webp" alt=""><img src="/photos/wave.webp" alt=""></rdev-roam>`},
  {slug:'sideways', title:'Sideways', category:'interface', trigger:'move', blurb:'Scroll down to travel across a row of panels', terms:'scroll down to travel across a row of panels sideways', stage:'#f5f2e9', tile:`<div class="layout-mini"><rdev-sideways><img src="/photos/volcano.webp" alt=""><img src="/photos/eruption.webp" alt=""><img src="/photos/wave.webp" alt=""></rdev-sideways></div>`},
  {slug:'sidebar', title:'Sidebar', category:'navigation', trigger:'click', blurb:'Fold a menu into a rail or swipe the drawer closed', terms:'fold a menu into a rail or swipe the drawer closed sidebar', stage:'#f3f5f9', tile:`<rdev-sidebar inert breakpoint="480"><nav><button>☰</button><a aria-current="page">▤ <span>Orders</span></a><a>◷ <span>Queue</span></a></nav><div>Inkroom</div></rdev-sidebar>`},
  {slug:'bento', title:'Bento', category:'interface', trigger:'click', blurb:'Open a tile and watch its neighbours make room', terms:'open a tile and watch its neighbours make room bento', stage:'#f0f3db', tile:`<rdev-bento inert><article><button><img src="/photos/tiger.webp" alt=""></button></article><article><button><img src="/photos/fox.webp" alt=""></button></article><article><button><img src="/photos/lorikeet.webp" alt=""></button></article><article><button><img src="/photos/wave.webp" alt=""></button></article><article><button><img src="/photos/volcano.webp" alt=""></button></article></rdev-bento>`},
  {slug:'chapters', title:'Chapters', category:'interface', trigger:'move', blurb:'Wipe between photographs as each chapter arrives', terms:'wipe between photographs as each chapter arrives chapters', stage:'#10141e', tile:`<div class="layout-mini"><rdev-chapters><article><img src="/photos/night-seat.webp" alt="">21:00</article><article><img src="/photos/night-bunk.webp" alt="">07:00</article></rdev-chapters></div>`},
  {slug:'expand', title:'Expand', category:'photo', trigger:'move', blurb:'Grow a framed photo or video to fill the screen', terms:'grow a framed photo or video to fill the screen expand', stage:'#fce5cc', tile:`<div class="layout-mini"><rdev-expand><div><div role="heading" aria-level="2"><span>Rise</span><span>early</span></div><img src="/photos/balloons.webp" alt=""></div></rdev-expand></div>`},
  {slug:'curtain', title:'Curtain', category:'interface', trigger:'move', blurb:'Lift a cover to reveal the footer beneath', terms:'lift a cover to reveal the footer beneath curtain', stage:'#181616', tile:`<div class="layout-mini"><rdev-curtain><div>Have a project<br>in mind?</div><footer>Formline</footer></rdev-curtain></div>`},
  {slug:'squish', title:'Squish', category:'backgrounds', trigger:'move', blurb:'Press into liquid color and watch the drops flow back', terms:'press into liquid color and watch the drops flow back squish', stage:'#ffefb5', tile:`<rdev-squish still></rdev-squish>`},
  {slug:'canopy', title:'Canopy', category:'navigation', trigger:'move', blurb:'A header folds into a floating bar as you scroll', terms:'navbar header sticky menu hamburger mobile navigation floating bar', stage:'#0f3a35', tile:`<div class="norda-scroll"><rdev-canopy scroller=".norda-scroll"><header>Norda<nav>Trips</nav></header></rdev-canopy></div>`},
  {slug:'spill', title:'Spill', category:'interface', trigger:'hover', blurb:'Color pours into a button where the pointer enters', terms:'button hover fill cta link ink liquid', stage:'#0f3a35', tile:`<rdev-spill><button>Save a place →</button></rdev-spill>`},
  {slug:'reveal', title:'Reveal', category:'interface', trigger:'auto', blurb:'Content arrives in sequence as you scroll', terms:'scroll animation fade in entrance appear stagger blur', stage:'#0f3a35', tile:`<rdev-reveal><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"><img src="/photos/ice-cave.webp" alt="Ice cave lit from inside"><img src="/photos/milky-way.webp" alt="Milky Way over rocks"></rdev-reveal>`},
  {slug:'pile', title:'Pile', category:'interface', trigger:'move', blurb:'Cards stop at the top and stack up as you scroll', terms:'sticky stacking cards scroll steps features', stage:'#0f3a35', tile:`<div class="norda-scroll"><rdev-pile><b>Sleep in</b><b>Walk out</b><b>Look up</b></rdev-pile></div>`},
  {slug:'split', title:'Split', category:'photos', trigger:'move', blurb:'Compare two photos across a line that bends', terms:'before after comparison slider compare image', stage:'#0f3a35', tile:`<rdev-split><figure><img class="plain" src="/photos/aurora.webp" alt="Northern lights as the eye sees them, pale and gray" draggable="false"><figcaption>Your eye</figcaption></figure><figure><img src="/photos/aurora.webp" alt="The same lights in a photo, green and purple" draggable="false"><figcaption>Camera</figcaption></figure></rdev-split>`},
  {slug:'fold', title:'Fold', category:'interface', trigger:'click', blurb:'Answers unfold like paper under each question', terms:'accordion faq questions details collapse disclosure', stage:'#0f3a35', tile:`<rdev-fold><details><summary>Can I come alone?</summary>Yes, about half our guests do.</details></rdev-fold>`},
  {slug:'drift', title:'Drift', category:'photo', trigger:'hover', blurb:'A photo grows and leans away from the pointer', terms:'image hover zoom parallax scale photo link', stage:'#0f3a35', tile:`<rdev-drift><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"></rdev-drift>`},
  {slug:'fluid', title:'Fluid', category:'backgrounds', trigger:'move', blurb:'Stir two colors into flowing trails', terms:'stir two colors into flowing trails', stage:'#100a32', tile:`<rdev-fluid></rdev-fluid>`},
  {slug:'beams', title:'Beams', category:'backgrounds', trigger:'move', blurb:'Guide shafts of light through drifting dust', terms:'guide shafts of light through drifting dust', stage:'#051218', tile:`<rdev-beams></rdev-beams>`},
  {slug:'badge', title:'Badge', category:'cards', trigger:'click', blurb:'Drag and flip a hanging conference pass', terms:'drag and flip a hanging conference pass', stage:'#ff865d', tile:`<rdev-badge length="40"><div>STUDIO<br>Guest</div><div slot="back">2027</div></rdev-badge>`},
  {slug:'arc', title:'Arc', category:'photos', trigger:'click', blurb:'Swipe through photos along a curve', terms:'swipe through photos along a curve', stage:'#173932', tile:`<rdev-arc>${deck}</rdev-arc>`},
  {slug:'rotor', title:'Rotor', category:'text', trigger:'auto', blurb:'Cycle through words one letter at a time', terms:'cycle through words one letter at a time', stage:'#f6f1e6', tile:`<rdev-rotor><span>Create</span><span>Explore</span><span>Play</span></rdev-rotor>`},
  {slug:'bubble', title:'Bubble', category:'navigation', trigger:'move', blurb:'A liquid highlight follows the selected link', terms:'a liquid highlight follows the selected link', stage:'#859af5', tile:`<rdev-bubble><button tabindex="-1">Home</button><button tabindex="-1">Studio</button><button tabindex="-1">Work</button></rdev-bubble>`},
  {slug:'contour', title:'Contour', category:'backgrounds', trigger:'auto', blurb:'Terrain rises under the pointer and ripples on click', terms:'topographic map contour lines terrain webgl shader', stage:'#efeede', tile:`<rdev-contour></rdev-contour>`},
  {slug:'warp', title:'Warp', category:'backgrounds', trigger:'auto', blurb:'Steer through stars and hold to stretch their trails', terms:'stars space starfield hyperspace snow canvas', stage:'#080a20', tile:`<rdev-warp></rdev-warp>`},
  {slug:'swell', title:'Swell', category:'text', trigger:'move', blurb:'Letters grow heavier near the pointer', terms:'variable font weight typography heading', stage:'#ff7045', tile:`<rdev-swell>Swell</rdev-swell>`},
  {slug:'ticker', title:'Ticker', category:'text', trigger:'auto', blurb:'A continuous band changes direction as you scroll', terms:'marquee infinite loop carousel strip logos', stage:'#172d26', tile:`<rdev-ticker><span>Wildlife ✳</span><span>Landscapes ✳</span></rdev-ticker>`},
  {slug:'dock', title:'Dock', category:'navigation', trigger:'move', blurb:'Icons grow in a wave under the pointer or keyboard focus', terms:'toolbar menu magnification icons shortcuts links', stage:'#232f58', tile:`<rdev-dock size="46" reach="110">${icons.map((icon, i) => icon.replace('<button', `<button tabindex="-1" style="--dock-item: ${colors[i]}"`)).join('')}</rdev-dock>`},
  {slug:'orbit', title:'Orbit', category:'cards', trigger:'auto', blurb:'A light follows the edge and catches up to the pointer', terms:'glowing border edge light pricing plan', stage:'#171631', tile:`<rdev-orbit><strong>Studio Pro</strong></rdev-orbit>`},
  {slug:'dots', title:'Dots', category:'backgrounds', trigger:'auto', blurb:'Waves of dots ripple around the pointer', terms:'background grid canvas particles halftone rain hero', stage:'#0c162a', tile:`<rdev-dots spacing="14" size="3" style="--dots-from:#3f5f9c"></rdev-dots>`},
  {slug:'aurora', title:'Aurora', category:'backgrounds', trigger:'auto', blurb:'Curtains of northern lights flare up under the pointer', terms:'background northern lights borealis sky night webgl shader hero', stage:'#0c162a', tile:`<rdev-aurora></rdev-aurora>`},
  {slug:'assemble', title:'Assemble', category:'text', trigger:'auto', blurb:'Letters settle into place one by one', terms:'split text reveal heading scatter blur fold type', stage:'#0c162a', tile:`<rdev-assemble>In place.</rdev-assemble>`},
  {slug:'cipher', title:'Cipher', category:'text', trigger:'auto', blurb:'Scrambled characters resolve into a message', terms:'decrypt scramble decode matrix hacker heading type', stage:'#0c162a', tile:`<rdev-cipher>Signal</rdev-cipher>`},
  {slug:'counter', title:'Counter', category:'text', trigger:'auto', blurb:'Rolling digits count up to a formatted number', terms:'odometer count up stats price statistics ticker', stage:'#0c162a', tile:`<rdev-counter value="24860" prefix="$">$24,860</rdev-counter>`},
  {slug:'stack', title:'Stack', category:'cards', trigger:'click', blurb:'Swipe a photo to send it behind the deck', terms:'pile swipe tinder drag photos carousel', stage:'#0c162a', tile:`<rdev-stack spread="9">${deck}</rdev-stack>`},
  {slug:'flow', title:'Flow', category:'backgrounds', trigger:'auto', blurb:'A glowing ribbon of threads behind your content', terms:'background wave lines webgl shader hero aurora', full:true, stage:'#0c162a', tile:'<rdev-flow twist="2" wave="0.5" spread="0.4"></rdev-flow>'},
  {slug:'autoplay', title:'Autoplay', category:'forms', trigger:'auto', blurb:'A drawn pointer shows how sliders work', terms:'cursor demo tour range tutorial', stage:'#3d1f52', tile:'<rdev-autoplay><label>Warmth<input type="range" value="30" data-autoplay="80 25"></label><label>Grain<input type="range" value="60" data-autoplay="20 70"></label></rdev-autoplay>'},
  {slug:'glow', title:'Glow', category:'cards', trigger:'move', blurb:'Card edges light up around the pointer', terms:'border spotlight bento pricing features shine', stage:'#0f1829', tile:`<rdev-glow>${glowCards.map(card => glowCard(card)).join('')}</rdev-glow>`},
  {slug:'hero', title:'Card Fan Hero', category:'templates', trigger:'move', blurb:'A full opening section built around Card Fan', terms:'landing page header section hologram', stage:'#0b1220', tile:`<div class="hero-tile"><strong>Your headline<br>goes here</strong>${fanOf(['balloons', 'jellyfish', 'eruption', 'cabin-2x', 'lorikeet'])}</div>`},
  {slug:'card-fan', title:'Card Fan', category:'photos', trigger:'move', blurb:'Cards open like a hand under one shared light', terms:'deck spread holo hologram hand poker', stage:'#16233b', tile:fanOf(['aurora', 'tiger', 'jellyfish'])},
  {slug:'holo', title:'Hologram', category:'photo', trigger:'move', blurb:'Trading card foil that catches the light', terms:'holographic pokemon rainbow shine tilt', stage:'#16233b', tile:`<rdev-holo pattern="cosmos">${holoCard}</rdev-holo>`},
  {slug:'bevel', title:'Bevel', category:'photo', trigger:'move', blurb:'A cut glass edge refracts the photo', terms:'reflection frame border', stage:'#22304a', tile:`<rdev-bevel>${photo('ice-cave', 'Ice cave lit from inside')}</rdev-bevel>`},
  {slug:'press', title:'Press', category:'photo', trigger:'click', blurb:'The photo gives way under your finger', terms:'push hold spring dent', full:true, tile:`<rdev-press>${photo('wave', 'Ocean wave in the sun')}</rdev-press>`},
  {slug:'halftone', title:'Halftone', category:'photo', trigger:'hover', blurb:'A photo turns into dot print', terms:'dots newspaper screen ink', full:true, tile:`<rdev-halftone>${photo('tiger', 'Tiger up close')}</rdev-halftone>`},
  {slug:'lenticular', title:'Lenticular', category:'photos', trigger:'move', blurb:'The viewing angle switches between two photos', terms:'postcard lens two images', full:true, tile:`<rdev-lenticular orientation="auto">${photo('balloons', 'Hot air balloons at sunset')}${photo('milky-way', 'Milky Way over rocks', 'slot="back"')}</rdev-lenticular>`},
  {slug:'aperture', title:'Aperture', category:'photos', trigger:'hover', blurb:'Shutter blades open onto a second photo', terms:'camera iris two images', full:true, tile:`<rdev-aperture>${photo('volcano', 'Volcano at dawn')}${photo('jellyfish', 'Glowing jellyfish', 'slot="back"')}</rdev-aperture>`},
  {slug:'peel', title:'Peel', category:'photos', trigger:'move', blurb:'The corner of a photo curls like paper', terms:'page fold sticker two images', full:true, tile:`<rdev-peel>${photo('sun-parrot', 'Sun parakeet')}${photo('fox', '', 'slot="back"')}</rdev-peel>`},
  {slug:'seam', title:'Seam', category:'photos', trigger:'move', blurb:'A thread stitches neighboring photos together', terms:'cards line spring sew', stage:'#16233b', tile:`<rdev-seam>${photo('aurora', 'Aurora over a forest', 'tabindex="0"')}${photo('volcano', 'Volcano at dawn', 'tabindex="0"')}</rdev-seam>`},
  {slug:'file-drop', title:'File Drop', category:'forms', trigger:'click', blurb:'The file field glows under a dragged file', terms:'upload attachment drag', stage:'#0f3f3b', tile:'<label>Attach a file<rdev-file-drop><input type="file"></rdev-file-drop></label>'},
  {slug:'preset', title:'Create Preset', category:'forms', trigger:'click', blurb:'A ready-made form built from several effects', terms:'pattern save example', stage:'#54203a', tile:'<label>Preset name<rdev-signature><input type="search" placeholder="e.g. Soft light"></rdev-signature></label><label>Intensity<rdev-scale><input type="range" value="60"></rdev-scale></label>'},
  {slug:'receipt', title:'Receipt', category:'forms', trigger:'click', blurb:'A check mark draws itself beside the message', terms:'success saved confirmation', stage:'#1d3768', tile:'<button type="button" data-save>Save changes</button><rdev-receipt></rdev-receipt>'},
  {slug:'field-note', title:'Field Note', category:'forms', trigger:'click', blurb:'A hint appears below an invalid field', terms:'error validation message', stage:'#472d16', tile:'<label>Email address<rdev-field-note message="Enter an email address, e.g. name@example.com."><input type="email" required placeholder="Click, then leave the field"></rdev-field-note></label>'},
  {slug:'scale', title:'Scale', category:'forms', trigger:'click', blurb:'Tick marks light up behind the slider', terms:'range ruler', stage:'#123a4d', tile:'<label>Intensity<rdev-scale><input type="range" value="60"></rdev-scale></label>'},
  {slug:'signature', title:'Signature', category:'forms', trigger:'click', blurb:'A line unrolls from where you click', terms:'input text field underline', stage:'#2f2a63', tile:'<label>Search the library<rdev-signature><input type="search" placeholder="Effect name"></rdev-signature></label>'},
  {slug:'check-trace', title:'Check Trace', category:'forms', trigger:'click', blurb:'The check mark is drawn in one stroke', terms:'checkbox tick', stage:'#24402a', tile:'<label class="tile-check"><rdev-check-trace><input type="checkbox"></rdev-check-trace>Show grid</label><label class="tile-check"><rdev-check-trace><input type="checkbox" checked></rdev-check-trace>Snap to lines</label>'},
  {slug:'magnet', title:'Magnet', category:'forms', trigger:'click', blurb:'The highlight slides to your choice', terms:'radio segmented switch', stage:'#4d1f2a', tile:'<fieldset><legend>Size</legend><rdev-magnet><label><input type="radio" name="tile-size"> S</label><label><input type="radio" name="tile-size" checked> M</label><label><input type="radio" name="tile-size"> L</label></rdev-magnet></fieldset>'},
  {slug:'select-motion', title:'Select Motion', category:'forms', trigger:'click', blurb:'A select list that slides out softly', terms:'dropdown menu options', stage:'#173357', tile:'<label>File format<rdev-select-motion><select><option>WebP</option><option>AVIF</option><option>PNG</option><option>JPEG</option></select></rdev-select-motion></label>'},
  {slug:'raster', title:'Raster', category:'photo', trigger:'move', blurb:'The pointer leaves a trail of pixels', terms:'pixelate mosaic', full:true, tile:`<rdev-raster>${photo('lorikeet', 'Rainbow lorikeet')}</rdev-raster>`},
  {slug:'diorama', title:'Diorama', category:'photo', trigger:'move', blurb:'A flat photo gains depth', terms:'3d tilt relief parallax', stage:'#1b2c4a', tile:`<rdev-diorama>${photo('eruption', 'Ash cloud above a volcano')}</rdev-diorama>`},
  {slug:'ripple', title:'Ripple', category:'text', trigger:'move', blurb:'Rings travel through letters as if on water', terms:'wave type heading', stage:'#132226', tile:'<rdev-ripple class="ripple-sample" style="color:#cde8e8">High tide.</rdev-ripple>'},
  {slug:'echo', title:'Echo', category:'text', trigger:'move', blurb:'Letters split into two colors', terms:'glitch chromatic type heading', stage:'#2c1a33', tile:'<rdev-echo class="echo-sample">Reverb.</rdev-echo>'},
  {slug:'spotlight', title:'Spotlight', category:'text', trigger:'move', blurb:'A beam of light colors the text', terms:'flashlight torch type heading', stage:'#171c26', tile:'<rdev-spotlight class="spotlight-sample" tabindex="0">Light<br>and shade.</rdev-spotlight>'},
  {slug:'slats', title:'Slats', category:'photo', trigger:'hover', blurb:'Strips line up into one picture', terms:'blinds stripes', full:true, tile:`<rdev-slats orientation="vertical" count="9">${photo('balloons', 'Hot air balloons at sunset')}</rdev-slats>`},
  {slug:'prism', title:'Prism', category:'photo', trigger:'move', blurb:'A band of glass splits the image', terms:'diffraction rainbow refraction', full:true, tile:`<rdev-prism>${photo('jellyfish', 'Glowing jellyfish')}</rdev-prism>`},
  {slug:'fragment', title:'Fragment', category:'photo', trigger:'hover', blurb:'Scattered pieces snap into a photo', terms:'puzzle shatter lightning', stage:'#12283a', tile:`<rdev-fragment gap="16">${cabin}</rdev-fragment>`}
]

// Templates are built from effects, so they do not count as effects.
export const effectCount = effects.filter(effect => !['hero','preset'].includes(effect.slug)).length

const plain = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const index = new Map(effects.map(effect => [effect, plain([effect.title, effect.blurb, effect.terms, categories[effect.category], 'rdev-' + effect.slug, effect.tile.match(/rdev-[\w-]+/)?.[0]].join(' '))]))

// Every typed word has to match, with or without diacritics.
export const matches = (effect, query) => plain(query).split(/\s+/).every(word => index.get(effect).includes(word))

// Storage may be blocked or hold data from an older version of the page.
function readList(storage, key) {
  try {
    const list = JSON.parse(globalThis[storage].getItem(key))
    return Array.isArray(list) ? list.filter(slug => effects.some(effect => effect.slug === slug)) : []
  } catch { return [] }
}
export function remember(storage, key, value) {
  try { globalThis[storage].setItem(key, value) } catch {}
}
export function recall(key) {
  try { return sessionStorage.getItem(key) } catch { return null }
}

let favourites
export function isFavourite(slug) {
  favourites ??= new Set(readList('localStorage', 'rdev-favourites'))
  return favourites.has(slug)
}
export function toggleFavourite(slug) {
  isFavourite(slug) ? favourites.delete(slug) : favourites.add(slug)
  remember('localStorage', 'rdev-favourites', JSON.stringify([...favourites]))
}

export function readOrder(selected) {
  const order = readList('sessionStorage', 'gallery-order')
  return order.length > 1 && order.includes(selected) ? order : effects.map(effect => effect.slug)
}
