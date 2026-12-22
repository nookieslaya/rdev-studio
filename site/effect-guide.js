import {installCommand} from './command.js'
import {connectCopy} from './copy.js'
import {origin} from './routes.js'

export function command(text) {
  const box = document.createElement('div')
  box.className = 'guide-command'
  const code = document.createElement('code')
  code.textContent = text
  const copy = document.createElement('button')
  copy.className = 'copy-example'
  copy.innerHTML = '<span>Copy</span>'
  copy.setAttribute('aria-label', 'Copy ' + text)
  connectCopy(copy, code)
  box.append(code, copy)
  return box
}

// Each entry describes the content passed to the wrapper and its configuration.
// The interaction hint is shared with the live demo.
const guides = {
  tabs: ["Read event.detail.selected on change. Tabs takes a named first child with buttons followed by one sibling per panel. Leave panels visible in HTML. The zero-based `selected` attribute sets the initial tab, falling back to the first enabled button. Focus selects automatically. Left/Right wrap, Home/End jump, disabled buttons are skipped. The line follows size changes.", "CSS defaults are `--tabs-gap: 20px`, `--tabs-edge: #8885` and `--tabs-color: var(--rdev-accent,currentColor)`."],
  menu: ["Menu takes a trigger button and a final hidden container of actions or links. Use hr for separators, kbd for hints and data-danger for destructive items. `align=\"start\"` aligns left, otherwise end (right). Uses manual Popover with CSS anchors and flip fallbacks where available, fixed coordinates otherwise. Up/Down open or move, Home/End jump, Escape restores trigger focus, Tab exits and outside presses dismiss.", "CSS defaults are `--menu-paper: Canvas`, `--menu-ink: CanvasText`, `--menu-edge: #8885`, `--menu-danger: #c43c27`."],
  drawer: ["Drawer wraps one or more data-open-drawer buttons and a direct, labelled dialog with a data-close button. Native showModal handles focus containment and Escape. Backdrop dismissal requires a press and click outside. Closing returns focus to the opener. `side` accepts left, bottom or right (default and fallback). At 560px or narrower all sides become bottom sheets.", "CSS defaults are `--drawer-width: 420px`, `--drawer-paper: Canvas`, `--drawer-ink: CanvasText`, `--drawer-veil: #09151188`."],
  'dialog': ["Use a unique dialog id and matching commandfor. Escape, the backdrop, data-close and dismiss() return focus. In React, await customElements.whenDefined(\"rdev-dialog\") before calling dismiss() from a mount effect. Native commandfor and closedby support determine script-free behavior.", "`duration` (310, 0–1200) — Duration in milliseconds. `--dialog-veil` (#11182788, color) — Backdrop. Panel background uses `--dialog-paper` (#fffef7). Panel text uses `--dialog-ink` (inherit)."],
  'tooltip': ["Give the hidden tooltip a unique id and reference it with aria-describedby. Touch skips hover. The pointer can move onto the tooltip without closing it. Keep essential information visible. The tooltip is fixed to the viewport, so keep it outside ancestors with transform, filter or contain, which would move or clip it.", "`delay` (360, 0–2000) — Delay in milliseconds. `--tooltip-paper` (#172223, color) — Background. `--tooltip-ink` (#ffffff, color) — Text."],
  'toast': ["Call toast.show(\"Saved\") or toast.show(\"Saved\", \"Undo\", restore). Press wraps both controls. One polite status region announces additions. Hover, focus and hidden tabs pause dismissal. Swipe over 60px or choose Close. In React, show() exists once the element is defined: await customElements.whenDefined(\"rdev-toast\") before calling it from a mount effect.", "`duration` (6000, 1500–60000) — Duration in milliseconds. `--toast-paper` (#182021, color) — Background. `--toast-ink` (#ffffff, color) — Text. Button hover background uses `--toast-hover` (color-mix(in srgb, currentColor 14%, transparent))."],
  color: ['Label a native color input. Separate six-digit hex swatches with spaces or commas. The # is optional. Invalid entries are skipped and invalid edits revert on blur.', '`--color-edge` (28% currentColor). `--color-ring` (currentColor). `--color-field` (6% currentColor).'],
  range: ['Label a native range input and set min, max, step and value on it. Add default for a marker and chip for a number field with an optional unit. Invalid edits revert on blur.', '`--range-fill` (var(--rdev-accent,currentColor)). `--range-track` (22% currentColor). `--range-thumb` (white). `--range-field` (6% currentColor).'],
  'switch': ["Label the native checkbox. Use checked for its initial state and listen for change. Duration controls the pulse.", "`duration` (330, 0–900) — Duration in milliseconds. `--switch-on` (#006954, color) — On. `--switch-off` (#687374, color) — Off. Checked thumb uses `--switch-thumb` (white)."],
  'progress': ["Set progress.value from 0 to 100, or set max and use your own scale. Remove value for stripes. At 100 the fill changes color and shines once. Duration controls fill travel.", "`duration` (320, 0–1500) — Duration in milliseconds. `--progress-fill` (#2257ca, color) — Fill. `--progress-done` (#00835a, color) — Finished."],
  'transition': ["Put `<style>@view-transition { navigation: auto; }</style>` early in both same-origin document heads and load the module on both pages. Wrap one figure and one h2 per page; only the first rdev-transition on a page is active. Links and history stay native. Unsupported browsers navigate normally. The preview uses startViewTransition within this page.", "`duration` (300, 0–1000) — Duration in milliseconds. `--transition-rise` (14px, length) — Rise."],
  'roll': ["Use direct text beside an optional decorative SVG. The original label supplies the accessible name.", "`--roll-focus` (Highlight) — Focus color."],
  'shine': ["Move the pointer to tilt the surface. Keyboard focus sweeps the highlight.", "`--shine` (#fff4) — Shine color."],
  'press-button': ["Press with a pointer, Enter or Space. Release, blur or cancel to spring back.", "`--ring` (currentColor) — Ring color."],
  'burst': ["Include aria-pressed to toggle and fill a decorative SVG. Omit it to burst on every click. Read the updated state on wrapper click.", "`shape` (spark) — Choose the shape. spark, star, dot. `--burst` (currentColor) — Burst color. `--spark` (currentColor) — Spark color."],
  'hold': ["Bind the action only to the bubbling confirm event (React onConfirm). Early release cancels. Click defaults are prevented. Instructions and confirmation are announced politely.", "`duration` (1300) — Hold time in milliseconds. 400–10000. `--fill` (currentColor) — Fill color. `--confirmed` (#155843) — Confirmed color."],
  'submit': ["Set action(signal) to return a promise. Removal aborts the signal. Without action call done() or fail() after click via the element or React ref. Submit checks validity and prevents native submission. A polite status announces progress and the button resets 1.6 seconds after feedback.", "`--mark` (white) — Mark color. `--error` (#a51e39) — Error color."],
  'segment': ["Label the group. The first enabled pressed button wins, otherwise the first enabled button. Click or use arrows. The bubbling change event (React onChange) exposes detail.value from the button value or trimmed text.", "`--track` (#ddd) — Track color. `--pill` (#222) — Pill color. `--selected` (white) — Selected color."],
  'morph': ["Supply a direct decorative SVG fallback and a stable aria-label. Menu uses aria-expanded. Play and plus use aria-pressed. If both are present both update on click.", "`icon` (menu) — Choose the icon. menu, play, plus. `--morph-focus` (Highlight) — Focus color."],
  'trace': ["Use a uniform corner radius. Pointer entry sets the origin. Keyboard focus draws the outline.", "`--trace` (currentColor) — Trace color."],
  pointer: ["Wrap a section. Add data-pointer=\"View\" to a link for a badge. Headings h1–h3 invert under the disc. Use data-pointer=\"Drag\" on a horizontal strip with overflowing children. Drag, wheel or focus it and use arrow keys.", "`--pointer-label-bg` (white) — Fill behind a data-pointer label."],
  tug: ["Wrap a link or button, optionally inside rdev-spill. Put its contents in a span or SVG. Add data-tug-area to an ancestor to limit tracking.", "`strength` (0.35) — Pull from 0 to 1. `reach` (90) — Positive distance beyond the control in pixels. `max-pull` (0) — Maximum displacement in pixels. Zero removes the cap. `--tug-fill` (transparent) — Control background color. `--tug-border` (none) — Control border."],
  glimpse: ["Place one image in each link. Hover or tab through links to preview photos. Touch and reduced motion keep inline thumbnails.", "`--glimpse-focus` (currentColor) — Keyboard focus outline color."],
  trail: ["Place decorative images before the foreground content as direct children. Give the host a height and tabindex=\"0\". Keyboard focus restores the first five photos.", "`--trail-focus` (currentColor) — Keyboard focus outline color."],
  peek: ["Supply two direct layers, front first. Use presentational layers with a label. Enter and Space toggle the inert layer and aria-pressed. Reduced motion also supports tapping.", "`--peek-focus` (white) — Keyboard focus outline color. `label` (empty) — Accessible toggle name. Leave empty for a passive reveal."],
  wake: ["Give the host a height, tabindex=\"0\" and a same-origin or CORS-enabled image. Enter drops a wave in the middle. Call drop(x, y) on the element or React ref.current with coordinates from 0 to 1 from the top left. Both default to 0.5.", "`strength` (0.65) — Refraction from 0 to 1. `calm` (0.45) — Wave damping from 0 to 1."],
  toss: ["Size the host and give each direct link or button rounded ends. Add data-fixed to one stationary central child. Drag horizontally on touch. Resizing resets positions.", "`--toss-focus` (black) — Keyboard focus outline color."],
  roam: ["Use direct photo links without IDs. Give the wall a height and tabindex=\"0\". Tab centers links. Use arrows or a focused wheel. Tap to explore both axes. Escape, an outside tap or a sibling button with data-roam-exit releases scrolling.", "`--roam-focus` (currentColor) — Keyboard focus outline color."],
  sideways: ["Give each direct child a width smaller than the viewport. Focus brings its panel into view. Narrow screens and reduced motion use native horizontal scrolling.", "`breakpoint` (800) — Window width in pixels for desktop mode. Range 480–1600."],
  sidebar: ["Place a nav or role=\"navigation\" before the page. Put link labels in spans beside icons. Supply a direct button and a menu button or let Sidebar create them. Set aria-current in your app. With a dark --sidebar-highlight, set --sidebar-highlight-ink to a light color. User folds reflect rail and emit change with detail.rail.", "`breakpoint` (800) — Window width in pixels for desktop mode. Range 480–1600. `rail` (false) — Start folded. `duration` (290) — Menu motion in milliseconds. Range 0–2000. `--sidebar-width` (220px) — Menu width. Range 140–400. `--sidebar-rail-width` (68px) — Folded width. Range 48–140. `--sidebar-highlight` (#dbeafe) — Active row color. `open-label` (Open menu) — Accessible name for the open button. `close-label` (Close menu) — Accessible name for the close button. `collapse-label` (Collapse menu) — Accessible name for the collapse button. `expand-label` (Expand menu) — Accessible name for the expand button."],
  bento: ["Put a button and a sibling details block inside each tile. Tiles without buttons stay plain. Set spans on individual tiles. The open property reflects the index. User changes emit change with detail.index. Escape closes the tile.", "`duration` (480) — Tile motion in milliseconds. Range 0–2000. `open` (-1) — Zero-based tile index. Use -1 to close. `--bento-span` (1) — Columns per closed tile. Range 1–2. `--bento-open-span` (2) — Columns per expanded tile. Range 1–2."],
  chapters: ["Give every direct child an image or picture and some text. The sticky copies are decorative.", "`wipe` (0.42) — Scroll distance per wipe in viewport heights. Range 0.1–1."],
  expand: ["Wrap an image or video in a div. Add an optional two-span heading and an article or data-copy block on top. Set a poster on videos.", "`radius` (32) — Starting corner radius in pixels. Range 0–200."],
  curtain: ["Place an opaque cover first and the revealed content second. Tall footers scroll through to the end.", "`offset` (0) — Lift a short footer by this many pixels. Range 0–300."],
  squish: ["Give the element a height. Mark text or controls with data-squish-avoid to keep them clear. Call press(x, y) with coordinates from 0 to 1 from the top left, including through a React ref.", "`amount` (0.32) — Fraction covered by drops. Range 0.15–0.6. `size` (1) — Relative drop size. Range 0.4–2. `thickness` (1) — Resistance to motion. Range 0.3–3. `mix` (false) — Blend the colors. `still` (false) — Stop idle movement. `--squish-oil` (#ffefb5) — Base liquid. `--squish-a` (#3445bb) — First dye. `--squish-b` (#ed3164) — Second dye. `--squish-c` (#3445bb) — Third dye, follows the first unless set."],
  canopy: ["Wrap a header that holds a logo, a `<nav>` with links and an optional action. Below 800px the links move to a menu that the element builds for you. To use your own, add `data-menu` to the button and `data-panel` to the panel. Escape closes the menu.", "`label` (Menu): accessible name of the menu button. `still` (false): keep the bar on screen while scrolling down. `scroller` (window): selector of the scrolling ancestor the bar belongs to. `--canopy-width` (780px): width of the floating bar. `--canopy-background` (#ffffff): background of the floating bar and the open menu. `--canopy-ink` (#111111): text color on that background. `--canopy-top-ink` (#ffffff): text color at the top of the page, before scrolling."],
  spill: ["Wrap one button or link. The color enters where the pointer does and drains where it leaves. On touch it fills while pressed. If the button has a gradient or an image as its background, set it with `--spill-base`.", "`--spill-color` (#111111): color that pours in. `--spill-ink` (#ffffff): text color on the poured color. `--spill-shift` (5px): how far an SVG icon inside moves. `--rdev-duration` (550ms): time to fill and to drain."],
  reveal: ["Wrap the elements that should arrive one after another. `rise` suits any content, `wipe` suits photos. Content in the first screen is never hidden. Call `play()` to repeat the entrance.", "`effect` (rise): how items arrive. `duration` (900): entrance time in milliseconds. `stagger` (90): delay between items in milliseconds. `distance` (56): how far items travel in pixels."],
  pile: ["Put each card directly inside and give it its own background. Cards stop below the top edge and the next one lands on them. When a card is taller than the window, they stay a plain list.", "`--pile-top` (92px): distance from the top where cards stop. `--pile-step` (14px): how much of each covered card stays visible. `scale` (0.045): how much a card shrinks for every card on top of it, from 0 to 1. `--pile-shade` (0.22): how much a covered card darkens, from 0 to 1."],
  split: ["Add two images or figures of the same size. The second one shows after the line. Drag it or use the arrow keys. The `change` event carries `detail.value`.", "`value` (50): position of the line from 0 to 100. `bend` (1): how much the line bends while it moves, from 0 to 1. `label` (Compare): accessible name of the control. `--split-line` (#ffffff): color of the line and the handle. `--split-ink` (#10211f): color of the arrows on the handle."],
  fold: ["Put native `<details>` elements inside, each starting with a `<summary>`. One answer is open at a time unless you add `multiple`. In React, keep each answer in one element.", "`multiple` (false): let several answers stay open. `speed` (1): speed of the motion from 0.5 to 2."],
  drift: ["Wrap one photo and set the size of the frame in CSS. Inside a link or a button it reacts to the whole link, also on keyboard focus.", "`--drift-zoom` (0.08): how much the photo grows: 0.08 is 8%."],
  fluid: [
    'Wrap a festival heading and buttons in `<rdev-fluid>`. Give the background some height and move or tap to stir the colors.',
    'Set `strength`, `swirl` and `fade` from 0 to 1. Adjust `speed` for the flow rate. Mix `--fluid-from` and `--fluid-to` over `--fluid-ground`.'
  ],
  beams: [
    'Put a product headline inside `<rdev-beams>`. Move across the light to steer it.',
    'Choose `top-left`, `top` or `top-right` for `origin`. Adjust `spread` and `length` for the fan, `speed` for drift and `strength` for brightness. Set `--beams-color` and `--beams-accent` for the light.'
  ],
  badge: [
    'Place the front in `<rdev-badge>` and add a second child with `slot="back"`. Drag the card or flip it with a click or Enter. Style `::part(card)`, `::part(clip)` and `::part(strap)` separately.',
    'Set `length` in pixels. Higher `gravity` speeds up the swing and higher `damping` shortens it. Print `strap-text` in `--badge-ink` on `--badge-strap`.'
  ],
  arc: [
    'Place photos or links inside `<rdev-arc>`. Drag or use arrow keys to center an item. Use `{index}` and `{total}` in the status message.',
    'Set `bend` from −1 to 1 and `gap` in pixels. Set `autoplay` in seconds or leave it at zero for manual control. Customize the announcement with `status`.'
  ],
  rotor: [
    'Inside `<rdev-rotor>`, use one child per word or separate lines. The first word completes the accessible sentence. Call `next()` or `play()` to advance.',
    'Choose `roll`, `slide`, `flip` or `blur` for `effect`. Set `interval`, `stagger` and `duration` in milliseconds. Style the word with `--rotor-background` and `--rotor-padding`.'
  ],
  bubble: [
    'Place buttons or links in `<rdev-bubble>`. Use `aria-pressed` or `aria-current` for selection. Arrow keys move focus. The `change` event carries `detail.value` and `detail.item`.',
    'Select an item by `value` or label. Set `goo` from 0 to 1 and `duration` in milliseconds. Use `--bubble-color` for the highlight, `--bubble-ink` for its text and `--bubble-background` for the track.'
  ],
  contour: [
    'Wrap a padded heading or hero in `<rdev-contour>`.',
    'Set `density` for the number of lines, `speed` for drift and `strength` for the height of peaks. Color valleys with `--contour-line` and peaks with `--contour-accent`.'
  ],
  warp: [
    'Give `<rdev-warp>` a dark background and some height.',
    'Set `direction="down"` for falling stars or use `forward` for flight. Adjust `speed`, star `count` and trail `strength`. Choose `--warp-color` and `--warp-accent` for the stars.'
  ],
  swell: [
    'Put plain text in `<rdev-swell>` and use a variable font. Call `play()` to repeat the wave.',
    'Set `from` and `to` to font weights. The `radius` in pixels controls how many letters respond at once.'
  ],
  ticker: [
    'Wrap short phrases or images in `<rdev-ticker>`. Hover or focus to pause.',
    'Set `speed` in pixels per second. Use a negative value to move right or `boost="0"` to ignore scrolling. Set `--ticker-gap` between items and `--ticker-fade` at each edge.'
  ],
  dock: [
    'Place links or buttons inside `<rdev-dock style="--dock-item: royalblue">` for one background across all icons. Override one with `<button style="--dock-item: coral">`. Use a color, gradient, image or `none`.',
    'Set expanded `size` and wave `reach` in pixels. Use `--dock-item-size`, `--dock-item-radius`, `--dock-icon`, `--dock-icon-size`, `--dock-gap` and `--dock-bar` for the layout and colors. Style the strip and tooltip with `::part(bar)` and `::part(label)`.'
  ],
  orbit: [
    'Wrap a card or button in `<rdev-orbit>` and set its border radius.',
    'Set `speed` in pixels per second, `length` as a fraction of the outline and `count` from 1 to 3. Use `--orbit-color`, `--orbit-width` and `::part(light)` to style the light.'
  ],
  dots: [
    'Wrap content in `<rdev-dots>` and give it padding or height.',
    'Set `pattern` and `speed` for the waves, then adjust `spacing`, `size`, `strength`, `--dots-from` and `--dots-to`.'
  ],
  aurora: [
    'Wrap content in `<rdev-aurora>` and allow space for the sky.',
    'Move the lights with `level`. Tune `height`, `speed` and `strength`, then choose `--aurora-from` and `--aurora-to`.'
  ],
  assemble: [
    'Put plain text inside `<rdev-assemble>` in a heading.',
    'Choose an entrance with `from`. Set `duration` and `stagger` in milliseconds. Call `play()` to repeat.'
  ],
  cipher: [
    'Put plain text in `<rdev-cipher>`. Each letter reserves its final width.',
    'Choose a `charset`, set `duration` in milliseconds and tint the scramble with `--cipher-color`. Call `play()` to repeat.'
  ],
  counter: [
    'Put the formatted fallback inside `<rdev-counter>` and set `value` to the number.',
    'Choose `locale`, `decimals`, `prefix` and `suffix` for formatting. Set `duration` in milliseconds and call `play()` to repeat.'
  ],
  stack: [
    'Place images with alt text inside `<rdev-stack>`. Set the stack width and aspect ratio in CSS.',
    'Adjust `spread` and `rotation`. Translate `label` and `status` using `{index}`, `{count}` and `{name}`.'
  ],
  holo: [
    'Put an image or a whole HTML card inside `<rdev-holo>`. Set the width and corner radius on the wrapper. It works with any image file, including a scanned card.',
    'The `pattern` attribute picks the foil: `cosmos`, `rainbow` or `cracked`. `tilt` sets the tilt in degrees and `--holo-strength` the strength of the foil from 0 to 1. To cover only the artwork, pass the distances from the edges in `--holo-area`, e.g. `12% 6% 31% 6%`. Replace the pattern with any CSS image in `--holo-image`, such as `url(/foil.png)` or a gradient.'
  ],
  bevel: [
    'Put one photo inside `<rdev-bevel>`. Set the width and corner radius on the wrapper. The reflection travels around the edge of the photo.',
    'Use `--bevel-color` for the edge light. Set `--bevel-width` in pixels. A picture with straight lines makes it easy to compare how wide the refraction is.'
  ],
  press: [
    'Put a photo inside `<rdev-press>`. Pressing bends the image right under the finger or pointer. Once the photo has focus, you can also hold Space or Enter.',
    'Change `--press-radius` in pixels to set the radius of the dent. With reduced motion, shading marks the pressed spot instead.'
  ],
  halftone: [
    'Wrap a photo or a heading in `<rdev-halftone>`. Choose the material in the preview, then hover over the card. Darker areas take more ink.',
    'The `--halftone-pitch` property sets the distance between dots. Start at 8px and increase it to see the print structure up close.'
  ],
  fragment: [
    'Put one photo with alt text inside `<rdev-fragment>`. Set the width of the card on that element. Use `--fragment-color` for the glow and lightning.',
    'Start with `gap` (distance in px) and `rotation` (in degrees). `speed` sets how long the pieces take to join, in ms. Add `no-lightning` to turn the lightning off.'
  ],
  lenticular: [
    'Put two photos inside `<rdev-lenticular>` and give the second one `slot="back"`. Each end of the scale shows one complete photo.',
    'With `orientation="auto"`, entering from the top or bottom selects the vertical axis, and entering from the sides the horizontal one. On touch screens, the edge closest to the finger decides. Add `orientation="vertical"` to move between the photos from top to bottom. The default is horizontal. Set `--lenticular-pitch` on the card. A smaller value gives finer ridges. Start at 6px.'
  ],
  aperture: [
    'Put two photos inside `<rdev-aperture>` and give the second one `slot="back"`. The blades close in the middle and reveal the other photo. Set `--aperture-color` to tint the shaded blades.',
    'The `duration` attribute sets the length of the full cycle in milliseconds. The default is 680.'
  ],
  peel: [
    'Wrap a photo in `<rdev-peel>`. To show a second image underneath, add it next to the first one with `slot="back"`.',
    'Set the peel time with `--rdev-duration` and the color of the back of the paper with `--peel-paper`. With a single photo, `--peel-limit` caps the size of the fold.'
  ],
  seam: [
    'Put neighboring photos or cards directly inside one `<rdev-seam>`. Leave space between them with the CSS `gap` property so the thread is visible.',
    'The `--seam-strength` property takes values from 0 to 100. Start at 60. Set the thread color with `--rdev-accent`.'
  ],
  raster: [
    'Put one photo inside `<rdev-raster>`. Move across different parts of the image to see the trail come back into focus.',
    'The `cell` attribute sets the size of a single pixel and `radius` the reach of the effect. Both values are in pixels.'
  ],
  diorama: [
    'Wrap a photo in `<rdev-diorama>`. The depth is easiest to see in a photo with both bright and dark areas.',
    'Set `tilt` in degrees to change the tilt, and `depth` in pixels to make the relief stronger or weaker.'
  ],
  prism: [
    'Put a photo inside `<rdev-prism>`. The shift is clearest on lines that cross the band of glass.',
    'Set `band` and `depth` in pixels. The `angle` attribute fixes the angle in degrees. Leave it out if the slant should follow the pointer.'
  ],
  slats: [
    'Put a photo inside `<rdev-slats>`. Leave the card, then enter from another side to change the order in which the strips line up.',
    'Choose `orientation="vertical"` or `orientation="horizontal"`. The `count` attribute sets the number of strips from 3 to 24.'
  ],
  spotlight: [
    'Put a heading or a paragraph inside `<rdev-spotlight>`. The text should inherit its color so the beam can change it.',
    'Set `--spotlight-color` for the lit letters and `--spotlight-ink` for the rest. Change the size and softness with `--spotlight-radius` and `--spotlight-softness`.'
  ],
  ripple: [
    'Wrap text in `<rdev-ripple>`. Keep the pointer over the letters to watch the wave move.',
    'The `radius` attribute sets the area of the effect and `strength` the amount of distortion. Both values are in pixels.'
  ],
  echo: [
    'Put text inside `<rdev-echo>`. Set the base color of the letters in CSS as usual.',
    'Change the colors of the reflections with `--echo-left` and `--echo-right`. Set `spread` in pixels to move them further from the letters.'
  ],
  'select-motion': [
    'Put a single `<select>` with its options directly inside `<rdev-select-motion>`. Connect the field to a label. In React, pass value and onChange to the select.',
    'Set `--select-duration` and `--select-offset`. Browsers that support `appearance: base-select` animate the list of options. Others use the system picker.'
  ],
  signature: [
    'Put a text input or a textarea inside `<rdev-signature>`. Connect the field to a label. Keyboard focus unrolls the line from the middle.',
    'The `--signature-thickness` property sets the thickness of the line, and `--signature-inset` the distance from its ends to the sides of the field.'
  ],
  'check-trace': [
    'Put an `<input type="checkbox">` directly inside `<rdev-check-trace>`. Wrap both in a label, or connect the label to the field with for and id.',
    'Style the shape and background of the checkbox itself. Set the color of the mark with `--rdev-accent` and the timing with `--rdev-duration`. Checkbox size uses `--check-trace-size` (1.15em).'
  ],
  scale: [
    'Wrap a horizontal `<input type="range">` in `<rdev-scale>`. Set min, max and step on the field itself.',
    'The `--scale-step` property sets the distance between tick marks. The active part of the scale takes its color from `--rdev-accent`.'
  ],
  'field-note': [
    'Wrap one field in `<rdev-field-note>` and give the field a rule, such as required. Leaving an invalid field shows the message. Correcting the value removes it.',
    'The `message` attribute on the wrapper sets your own text. Leave it out to show the message that matches the cause of the error. `--rdev-error` changes the color of the bar.'
  ],
  'file-drop': [
    'Put a labeled `<input type="file">` inside `<rdev-file-drop>`. Read the selected file from input.files or from FormData.',
    'Add `multiple` to the field to accept several files. Set the shape of the drop area with `border-radius` on the wrapper.'
  ],
  receipt: [
    'Put an empty `<rdev-receipt>` in your form. After a successful save, set its textContent. In React, pass the message as a child of the Receipt component.',
    'Clear the text when editing starts again. The `--rdev-success` property sets the color of the check mark.'
  ],
  magnet: [
    'Put labels with radio buttons inside `<rdev-magnet>`. Place each input directly in its label and give all of them the same name.',
    'Set `border-radius` on the labels to shape the highlight. Set `--rdev-accent` and `--rdev-duration` on the group. Adjust opacity with `--magnet-strength` or style `rdev-magnet > label:has(> :checked)::before` directly.'
  ],
  flow: [
    'Put your content inside `<rdev-flow>`. The ribbon is drawn behind it and fills the whole element, so give the element a background and enough padding or height.',
    'Keep text readable: place it where the ribbon is calm, or put a gradient between the text and the ribbon.',
    'The animation runs only while the element is on screen. With reduced motion the ribbon stands still.'
  ],
  autoplay: [
    'Wrap your `<input type="range">` fields in `<rdev-autoplay>`. The pointer visits them one by one and sends the same `input` events as a person, so your page needs no extra code.',
    'Style the pointer and name tag with `::part(pointer)` and `::part(label)`. Choose the values it visits with `data-autoplay="1.35 0.7"` on a field. Without it the pointer picks them itself.',
    'A mouse, a touch or keyboard focus stops the pointer at once. It comes back about four seconds after the person has left. With reduced motion it never starts.'
  ],
  glow: [
    'Put your cards directly inside `<rdev-glow>`. Each direct child is one card and keeps its own styles. The light follows its border and `border-radius`.',
    'The group is a grid that fits as many cards as it can. Set your own `grid-template-columns` and `gap` on it when you need another layout.',
    'Set `--glow-color` on the group, or on a single card to give it its own color. Adjust the light with `--glow-size`, `--glow-width` and `--glow-fill`.'
  ],
  'card-fan': [
    'Put the cards directly inside `<rdev-card-fan>`. A card can be a photo, a link or any other element, and their number is up to you. Wrap the content of a card in `<rdev-holo>` and the foil will follow the light shared by the whole fan.',
    'Change the angle with `--fan-step` and the size with `--fan-card`. Add `fit` to shrink the cards when the fan has too little room. The limit is `--fan-card` or `min(38vw, 200px)` by default. Add `track="page"` to let the light follow the pointer across the whole page. `--fan-glow` lights up the background behind the cards.'
  ],
  hero: [
    'Copy the complete section from the Code tab and replace the headline, links and images. It is made of `<rdev-card-fan>` and `<rdev-holo>`, so it needs no script of its own.',
    'Add or remove cards freely, the fan centers them by itself. Change the colors with `--hero-background`, `--hero-accent` and `--fan-glow`, and the fan with `--fan-card` and `--fan-step`.'
  ],
  preset: [
    'Copy the complete form from the Code tab. Enter a name, choose the intensity and attach a thumbnail if you like. Saving keeps the data in IndexedDB in this browser.',
    'Set `--rdev-accent` on the form to change the color of every field. You can pass your own save function to connectPreset as the second argument.'
  ]
}

for (const name of ['roll','shine','press-button','hold','submit','segment','trace']) {
  guides[name][1] += ' Set minimum sizes with `--rdev-button-height` and `--rdev-button-width`.'
}

export function renderGuide(panel, key, hint) {
  const [setup, settings] = guides[key]
  for (const [label, content] of [['How to add it', setup], ['How to try it', hint], ['How to customize it', settings]]) {
    const heading = document.createElement('h3')
    heading.textContent = label
    const paragraph = document.createElement('p')
    for (const [index, part] of content.split('`').entries()) {
      if (index % 2 === 0) paragraph.append(part)
      else {
        const code = document.createElement('code')
        code.textContent = part
        paragraph.append(code)
      }
    }
    panel.append(heading, paragraph)
    if (label === 'How to add it' && !['hero', 'preset'].includes(key)) {
      const intro = document.createElement('p')
      intro.textContent = 'Or copy the source into your project with shadcn'
      panel.append(command(installCommand), intro, command(`npx shadcn@latest add ${origin}/r/${key}.json`))
    }
  }
}
