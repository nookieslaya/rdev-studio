import {connectCopy} from './copy.js'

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
  button: ["Put one `<button>` or `<a>` inside `<rdev-button>`. `kind` makes it `quiet`, `text` or `danger`, and `size` makes it `small` or `large`. For an icon alone add `icon` and an `aria-label` on the button. While something is being saved, set `aria-busy=\"true\"` on the button to show a spinner. A disabled button is an ordinary `disabled` one."],
  field: ["Put a `<label>` first inside `<rdev-field>`, then one `<input>`, `<select>` or `<textarea>`. Add a `<p data-hint>` for help and a `<p data-error>` for the message. The message shows when someone leaves the field with a mistake against your rules, such as `required`. To show an error from your server, set `aria-invalid=\"true\"` on the field yourself and remove it later. The element connects the label and both texts for screen readers."],
  choice: ["Put one or more `<label>` elements inside `<rdev-choice>`, each with a checkbox or a radio button first and then its text. Add a `<small>` for a note. With `card` the whole label fills with color when chosen. For a group of radio buttons put a `<fieldset>` with a `<legend>` inside. A `<p data-error>` shows when a required choice is missing."],
  card: ["Put an `<img>` and a `<div>` with the text inside `<rdev-card>`. A link in the heading makes the whole card clickable, and it stays one link for the keyboard. A `<footer>` in the `<div>` keeps to the bottom, so cards in a row line up. Labels, avatars and buttons fit inside."],
  label: ["Put a word or two inside `<rdev-label>` and set `tone` to `accent`, `good`, `warning` or `bad`. Without it the label is neutral. Say the state in words, because color alone is not enough."],
  alert: ["Put a `<strong>` title and a `<p>` inside `<rdev-alert>` and set `tone` to `accent`, `good`, `warning` or `bad`. Each tone has its own sign. A button or a link at the end stands on the right, and below the text on phones. If the message appears while the page is open, keep it in an element with `role=\"status\"`."],
  avatar: ["Put an `<img>` or a `<span>` with initials inside `<rdev-avatar>`. Several of them overlap in a row. Name each face: `alt` on a photo, `role=\"img\"` and `aria-label` on initials. Set `--avatar-ring` to the color behind the row."],
  tabs: ["Put a `<div>` with the buttons first inside `<rdev-tabs>` and give it an `aria-label`. Then add one panel per button, in the same order. All panels stay readable without JavaScript. Listen for `change`: `event.detail.selected` holds the number of the open tab, counted from 0."],
  menu: ["Put a button first inside `<rdev-menu>` and then a `<div hidden>` with buttons or links. Add `<hr>` to separate groups, `<kbd>` to show a shortcut and `data-danger` to an action that deletes something. Arrow keys move through the menu and Escape closes it."],
  drawer: ["Put a button with `data-open-drawer` and a `<dialog>` inside `<rdev-drawer>`. Name the dialog with `aria-labelledby` and give it a button with `data-close`. Escape and a click outside also close it. On phones every drawer opens from the bottom."],
  dialog: ["Put a button and a `<dialog>` with an `id` inside `<rdev-dialog>`. Set `commandfor` on the button to that `id`, and `command=\"show-modal\"`. Add `data-close` to the button that closes it. Escape and a click outside also close it. To close it from your code, call `dismiss()` on the element."],
  tooltip: ["Put a button and a hidden `<span role=\"tooltip\">` with an `id` inside `<rdev-tooltip>`. Set `aria-describedby` on the button to that `id`. The hint does not show on touch screens, so never keep important information only there. Keep it out of parents with `transform` or `filter`, which would move or cut it."],
  toast: ["Put one empty `<rdev-toast>` on the page with the `<div role=\"status\">` from the example inside. Call `show(\"Saved\")` on it to show a note. For a button in the note, add its text and a function: `show(\"Saved\", \"Undo\", restore)`. Notes wait while someone points at them or uses the keyboard inside. They can be closed with a swipe or the Close button."],
  color: ["Put one `<input type=\"color\">` with a label inside `<rdev-color>`. List your colors in `swatches`, with spaces between them. Add `popup` to keep them behind a button."],
  combobox: ["Put one `<select>` with a label inside `<rdev-combobox>`. Your options and their groups become a list that can be searched. Add `data-note` to an option for a second line and `data-image` for a photo. An empty option lets people clear the field. The form still sends the value of your `<select>`."],
  calendar: ["Put two `<input type=\"date\">` inside `<rdev-calendar>` for the first and the last day. One input picks a single day. Set `min` and `max` on the inputs, or add `no-past`. People can also type “next weekend” or “12–18 Jan”. These words are English."],
  command: ["Put a `<dialog>` with an `aria-label` inside `<rdev-command>`, and one `<div>` with a `<section aria-label>` for each group in it. Commands are buttons or links, with a `<small>` note if you like. Add `data-open-command` to the button that opens the window, or set `shortcut=\"k\"`. A button with `data-page=\"look\"` opens the sections that have the same `data-page`. Listen for `run` (`onRun` in React): `event.detail.value` holds the `value` of the button."],
  passcode: ["Put one `<input>` with `maxlength`, `inputmode=\"numeric\"` and `autocomplete=\"one-time-code\"` inside `<rdev-passcode>`. Phones then offer the code from a message. When the last digit is in, the element sends `complete` (`onComplete` in React) with `event.detail.code`. Check the code on your server and call `wait()`, `done()` or `fail()` on the element, each with a message. `reset()` empties it."],
  stepper: ["Put one `<input type=\"number\">` with a label inside `<rdev-stepper>`. Set `min`, `max`, `step` and `value` on the input. People can click, hold, type, drag the number sideways or use the arrow keys."],
  tags: ["Put one text `<input>` with a label inside `<rdev-tags>`. Its value holds the tags separated by commas, and the form sends it that way. List suggestions in `ideas` and set a limit with `max`. Enter or a comma adds a tag, Backspace removes it."],
  range: ["Put one `<input type=\"range\">` with a label inside `<rdev-range>`. Set `min`, `max`, `step` and `value` on the input. Add `default` to mark the usual value. Add `chip` for a field where the number can be typed, and `unit` for the sign after it."],
  switch: ["Put one `<input type=\"checkbox\" role=\"switch\">` with a label inside `<rdev-switch>`. Add `checked` when it should start switched on. It works in forms like any checkbox."],
  progress: ["Put one `<progress>` with an `aria-label` inside `<rdev-progress>`. Change its `value` from your code and the bar moves there. Remove `value` when you do not know how long it will take. When the bar is full, it changes color."],
  transition: ["Add `@view-transition { navigation: auto; }` to the styles of both pages and load the element on both. On each page, put one `<figure>` and one `<h2>` inside `<rdev-transition>`. An ordinary link between the pages then moves the photo and the heading to their new places. Both pages have to be on the same site. Browsers without this feature open the page as usual."],
  roll: ["Put one button or link with plain text inside `<rdev-roll>` and style it in your CSS. The letters roll over when the pointer or the keyboard reaches it. Screen readers get the text once."],
  shine: ["Put one button or link inside `<rdev-shine>` and style it in your CSS. A light follows the pointer across it. With the keyboard, the light passes over once."],
  'press-button': ["Put one button or link inside `<rdev-press-button>` and style it in your CSS. It gives way under the pointer, Enter or Space, and springs back when released."],
  burst: ["Put one button inside `<rdev-burst>`. With `aria-pressed` it works as a switch: each click changes it, and the icon fills with color. Without `aria-pressed`, every click gives a burst. To save the choice, listen for `click` on `<rdev-burst>` and read `aria-pressed` from the button."],
  hold: ["Put one button inside `<rdev-hold>` and run your action on the `confirm` event (`onConfirm` in React). It comes only after a full hold. Letting go early cancels it. Do not put the action on `click`. Screen readers hear how to use the button."],
  submit: ["Put one submit button inside `<rdev-submit>`. After a click it shows that something is loading. Send your request, then call `done()` or `fail()` on the element. In a `<form>`, the button checks the fields first and does not reload the page. For requests you want to cancel when the element leaves the page, set `action(signal)` to a function that returns a promise."],
  segment: ["Put two or more buttons inside `<rdev-segment>` and set `aria-pressed=\"true\"` on the chosen one. Give the group a name with `role=\"group\"` and `aria-label`. Listen for `change`: `event.detail.value` holds the `value` of the chosen button, or its text."],
  morph: ["Put one button with an `<svg>` icon and an `aria-label` inside `<rdev-morph>`. Your icon shows until the script loads. The menu icon uses `aria-expanded`, the play and plus icons use `aria-pressed`. A click changes both the icon and that attribute."],
  trace: ["Put one button or link inside `<rdev-trace>` and give it a corner radius. The line starts where the pointer enters and runs around the edge."],
  pointer: ["Put a section of your page inside `<rdev-pointer>`. A disc follows the pointer and inverts headings under it. Add `data-pointer=\"View\"` to a link to show that word next to the pointer. Add `data-pointer=\"Drag\"` to a row that is wider than the page, and people can drag it, or move it with the arrow keys."],
  tug: ["Put a link or a button inside `<rdev-tug>`, with its text or icon in a `<span>` or an `<svg>`. It moves towards the pointer when you come close. Add `data-tug-area` to a parent, and it reacts only while the pointer is inside that parent."],
  glimpse: ["Put links inside `<rdev-glimpse>` with one photo in each. The photo shows next to the pointer, or when the keyboard reaches the link. On touch screens and with reduced motion the photos stay small and visible in the list."],
  trail: ["Put the photos directly inside `<rdev-trail>`, before your text. Give it a height and `tabindex=\"0\"`. The photos follow the pointer and disappear. With the keyboard, the first five photos show at once."],
  peek: ["Put two layers directly inside `<rdev-peek>`, the front one first. The pointer uncovers the second layer. Set `label` to a short name, such as `Show the night`, so that people can switch the layers with a tap or the keyboard."],
  wake: ["Put one photo inside `<rdev-wake>` and give it a height. The photo has to come from your own site or from a server that allows CORS (a permission to read files from another site). Add `tabindex=\"0\"` so the keyboard can reach it: Enter makes a wave in the middle. Call `drop(x, y)` to make one from your code. Both numbers go from 0 to 1, starting at the top left."],
  toss: ["Put links, buttons or short words directly inside `<rdev-toss>`. Give it a height: that is the box they fall into. Round their ends in your CSS: collisions treat every item as a pill. Links and buttons still work: a tap opens them, a drag throws them.", "`--toss-focus` (black) — Keyboard focus outline color."],
  roam: ["Put links with one photo each directly inside `<rdev-roam>`. Give it a height and `tabindex=\"0\"`. Drag the wall, or move it with the arrow keys. On touch screens the first tap turns moving on. To give scrolling back to the page, press Escape, tap outside, or use a button with `data-roam-exit` next to the wall."],
  sideways: ["Each direct child is one panel. Make it narrower than the window. Scroll down the page and the row moves sideways. On narrow screens and with reduced motion people swipe the row instead. Moving with Tab brings the focused panel into view."],
  sidebar: ["Put a `<nav>` first and your page after it inside `<rdev-sidebar>`. In each link, put the icon in an `<svg>` and the text in a `<span>`. Set `aria-current=\"page\"` on the current link. On narrow screens the menu moves behind a button, which is added for you. When people fold the menu, `change` tells you about it in `event.detail.rail`."],
  bento: ["Each direct child is one tile. Put a `<button>` in it and the details right after the button. A tile without a button stays as it is. One tile is open at a time. Escape closes it. To react in your code, listen for `change`: `event.detail.index` is the open tile, or −1."],
  chapters: ["Each direct child is one chapter: a photo and its text. Scroll the page: the photos stay in place and wipe over each other while the text moves. On phones the photo stays at the top. With reduced motion every photo sits next to its own text."],
  expand: ["Put one `<div>` inside with a photo or a video. Add a heading made of two `<span>` elements: they move apart as the photo grows. Text in an `<article>` or an element with `data-copy` shows at the end. Give a video a `poster`."],
  curtain: ["Put exactly two elements inside: the cover first, then the part it hides. Give the cover a solid background. At the end of the page the cover lifts and shows the second part. If that part is taller than the window, it scrolls to its end."],
  squish: ["Put your content inside `<rdev-squish>` and give it a height. Add `data-squish-avoid` to text and buttons, so the drops keep away from them. Call `press(x, y)` to press from your code. Both numbers go from 0 to 1, starting at the top left."],
  canopy: ["Wrap a `<header>` with your logo, a `<nav>` with links and, if you like, one button. The bar hides when people scroll down and comes back as a small floating bar when they scroll up. Below 800px the links move into a menu that the element builds for you. To use your own menu, add `data-menu` to its button and `data-panel` to its panel."],
  spill: ["Put one button or link inside `<rdev-spill>`. The color pours in where the pointer enters and drains where it leaves. On touch screens it fills while pressed. When the button has a gradient or a photo as its background, set it with `--spill-base`."],
  reveal: ["Wrap the elements that should arrive one after another. Set the layout, such as a grid, on `<rdev-reveal>` itself. Use `rise` for any content and `wipe` for photos. What is already on the first screen is never hidden. Call `play()` to repeat the entrance."],
  pile: ["Put each card directly inside `<rdev-pile>` and give it its own background. While you scroll, a card stops below the top edge and the next one lands on it. When a card is taller than the window, the cards stay an ordinary list."],
  split: ["Put two photos of the same size inside. The first one is left of the line, the second one right of it. A `<figure>` with a caption works too. Give the element a height. Drag the line, or focus it and press the arrow keys. To react in your code, listen for `change`: `event.detail.value` is the position."],
  fold: ["Put `<details>` elements inside `<rdev-fold>`. Each one starts with a `<summary>`, followed by one `<div>` with another `<div>` inside for the answer. One answer is open at a time, unless you add `multiple`."],
  drift: ["Put one photo inside `<rdev-drift>` and set the size of the frame in your CSS. Inside a link or a button, the photo reacts to the whole link, also when the keyboard reaches it."],
  fluid: ["Put your content inside `<rdev-fluid>` and give it a height. Move the pointer or tap to stir the colors."],
  beams: ["Put your content inside `<rdev-beams>` and give it a height. The light follows the pointer. Place text at the bottom, where the light is weaker."],
  badge: ["Put the front of the card inside `<rdev-badge>`. Add a second element with `slot=\"back\"` for the other side. Drag the card and let go, or click it to turn it over. Enter works too. To style the pieces, use `::part(card)`, `::part(clip)` and `::part(strap)`."],
  arc: ["Put photos, links or cards directly inside `<rdev-arc>`. Give them one size in your CSS. Drag the row, or focus it and press the arrow keys. The item in the middle is read out to screen readers with the text from `status`."],
  rotor: ["Put one tag per word inside `<rdev-rotor>`. The words change one after another and stop while the pointer is over them. Screen readers get the sentence with the first word. Call `next()` to change the word from your code, or `play()` to start again."],
  bubble: ["Put buttons or links inside `<rdev-bubble>`. Mark the chosen button with `aria-pressed=\"true\"`, or the chosen link with `aria-current=\"page\"`. Listen for `change`: `event.detail.value` holds the `value` of the item, or its text. Arrow keys move between items."],
  contour: ["Put your content inside `<rdev-contour>` and give it padding or a height. The map lines are drawn behind the content."],
  warp: ["Put your content inside `<rdev-warp>` and give it a height and a dark background. Move the pointer to steer. Hold it down to fly faster."],
  swell: ["Put plain text inside `<rdev-swell>`. The letters under the pointer get thicker, so use a variable font (one font file with every weight in it). Call `play()` to repeat the wave."],
  ticker: ["Put short phrases or photos directly inside `<rdev-ticker>`. They repeat by themselves, so add each one once. Scrolling the page speeds the row up or turns it around. It stops under the pointer and while something inside has focus. Set `boost` to 0 to ignore scrolling."],
  dock: ["Put buttons or links with an `<svg>` icon and an `aria-label` inside `<rdev-dock>`. The label shows above the icon. Set `--dock-item` on the dock for one color, or on a single button to give it its own. Style the bar and the label with `::part(bar)` and `::part(label)`."],
  orbit: ["Put a card or a button inside `<rdev-orbit>`. Set its corner radius in your CSS: the light runs along that edge. It moves towards the pointer when you come close."],
  dots: ["Put your content inside `<rdev-dots>` and give it a height and a background. The dots are drawn behind the content."],
  aurora: ["Put your content inside `<rdev-aurora>` and give it a height. Raise or lower the lights with `level` to leave a calm place for text."],
  assemble: ["Put plain text inside `<rdev-assemble>`, best in a heading. The letters come together when the text appears on screen. Call `play()` to repeat it."],
  cipher: ["Put plain text inside `<rdev-cipher>`. Random characters turn into your text, and nothing around it moves. Call `play()` to repeat it."],
  counter: ["Set `value` to the number and put the finished text, such as `$24,860`, inside `<rdev-counter>`. That text shows when JavaScript is off. `locale` decides how the number is written, for example `en` or `de`. Call `play()` to count again."],
  stack: ["Put photos with alt text inside `<rdev-stack>` and set the width and proportions of the stack in your CSS. Drag the top card away, or click it, to see the next one. `label` and `status` are read by screen readers: translate them and keep `{index}`, `{count}` and `{name}`."],
  holo: ["Put a photo or a whole HTML card inside `<rdev-holo>`. Set its width and corner radius in your CSS. Move the pointer or a finger over the card to see the foil. To cover only the picture on a card, give `--holo-area` its distance from the edges, for example `12% 6% 31% 6%`. For your own foil, set `--holo-image` to any CSS image."],
  bevel: ["Put one photo inside `<rdev-bevel>`. Set its width and corner radius in your CSS: the light follows the rounded edge. Photos with straight lines show the bent edge best."],
  press: ["Put one photo inside `<rdev-press>` and set its width. Hold the pointer or a finger on it and the photo bends there. With the keyboard, focus the photo and hold Space or Enter. With reduced motion a shadow marks the spot instead."],
  halftone: ["Put a photo or a heading inside `<rdev-halftone>`. The dots show under the pointer. Dark areas get bigger dots. Start with a distance of 8px and raise it to see the print up close."],
  fragment: ["Put one photo with alt text inside `<rdev-fragment>` and set its width. Nine pieces join into the photo under the pointer. Leave some free space around it for the pieces. In React the component is called `FragmentCard`."],
  lenticular: ["Put two photos inside `<rdev-lenticular>` and add `slot=\"back\"` to the second one. Moving across the card turns one photo into the other, like a ridged postcard. With `orientation=\"auto\"` the side you enter from decides the direction."],
  aperture: ["Put two photos inside `<rdev-aperture>` and add `slot=\"back\"` to the second one. The blades close in the middle and open on the other photo."],
  peel: ["Put a photo inside `<rdev-peel>`. For a second photo underneath, add it next to the first one with `slot=\"back\"`. With one photo only the corner folds, up to `--peel-limit`."],
  seam: ["Put two or more photos or cards directly inside `<rdev-seam>`. Leave a `gap` between them: that is where the thread shows. Add `tabindex=\"0\"` to photos so the keyboard can reach them."],
  raster: ["Put one photo inside `<rdev-raster>`. The photo turns into large pixels where the pointer moves and comes back into focus after a moment."],
  diorama: ["Put one photo inside `<rdev-diorama>`. The depth shows best in a photo with both bright and dark areas."],
  prism: ["Put one photo inside `<rdev-prism>`. A band of glass follows the pointer and shifts what is under it. Lines that cross the band show it best. Leave `angle` out if the slant should follow the pointer."],
  slats: ["Put one photo inside `<rdev-slats>` and set its width. The strips line up when the pointer enters. The side it comes from decides which strip goes first."],
  spotlight: ["Put a heading or a paragraph inside `<rdev-spotlight>`. A beam of light follows the pointer and changes the color of the letters. Do not set `color` on tags inside, or the beam cannot change it."],
  ripple: ["Put text inside `<rdev-ripple>` and set its font and color in your CSS. Move the pointer over the letters to send waves through them."],
  echo: ["Put text inside `<rdev-echo>` and set its font and color in your CSS. Near the pointer the letters split into two colors. Raise `spread` to move the colors further apart."],
  signature: ["Put one text input or `<textarea>` with a label inside `<rdev-signature>`. A line unrolls from the middle when the field is in use."],
  scale: ["Put one `<input type=\"range\">` with a label inside `<rdev-scale>`. Set `min`, `max` and `step` on the input."],
  'file-drop': ["Put one `<input type=\"file\">` with a label inside `<rdev-file-drop>`. Files can be dropped or chosen. Add `multiple` to the input to take more than one file. Read them from the input or from `FormData`, as usual."],
  receipt: ["Put an empty `<rdev-receipt>` in your form. After saving works, set its `textContent` to your message. Clear the text when someone starts typing again. In React you can also pass the message as a child."],
  magnet: ["Put labels with one radio input each inside `<rdev-magnet>` and give all inputs the same `name`. The highlight slides to the chosen one. Round it with `border-radius` on the labels."],
  flow: ["Put your content inside `<rdev-flow>` and give it a height and a background. The ribbon is drawn behind the content. Place text where the ribbon is calm, so it stays easy to read."],
  autoplay: ["Put your range inputs inside `<rdev-autoplay>`. A pointer moves them one by one, as a person would, so your own code reacts without changes. `data-autoplay=\"1.35 0.7\"` on an input sets the values to visit. The pointer stops as soon as someone uses the inputs, and comes back about four seconds after they leave. With reduced motion it never starts."],
  glow: ["Put your cards directly inside `<rdev-glow>`. The light follows the border of each card, with the corner radius you gave it. The cards sit in a CSS grid, so set your own `grid-template-columns` and `gap` when you need another layout. For a different color on one card, set `--glow-color` on that card."],
  'card-fan': ["Put the cards directly inside `<rdev-card-fan>`. A card can be a photo, a link or anything else, and you can add as many as you like. Wrap a card in `<rdev-holo>` for the shiny foil: all cards then share one light. Add `fit` to shrink the cards when there is too little room."],
  hero: ["Copy the whole section from the Code section and put in your own headline, links and photos. Add or remove cards as you like: the fan centers them by itself."],
  preset: ["Copy the whole form from the Code section. It saves the name, intensity and photo in this browser. To save them on your server, give `connectPreset` your own function as the second argument."]
}

export function prose(target, content) {
  for (const [index, part] of content.split('`').entries()) {
    target.append(index % 2 ? Object.assign(document.createElement('code'), {textContent:part}) : part)
  }
  return target
}

// One line per sentence. Texts that only repeat the Settings table (`--name` (default) …) are left out.
export function renderGuide(list, key) {
  const lines = guides[key].filter((text, index) => !index || !/^`[^`]+` \(/.test(text))
  for (const line of lines.flatMap(text => text.split(/(?<=[^.][.!?]) (?=[A-Z`])/))) {
    list.append(prose(document.createElement('li'), line))
  }
}
