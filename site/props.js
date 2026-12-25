import {sections, siteColors} from './sections.js'
import {flapped} from '../effects/flap/flap.js'
// Public settings of every element, keyed by its name without the rdev- prefix.
// Row: [name in HTML or CSS, React prop, accepted values, default, description].
// A null React prop means the CSS variable is passed through `style`.
const accent = (text, fallback = 'text color') => ['--rdev-accent', null, 'color', fallback, text]
const duration = (text, fallback = '240ms') => ['--rdev-duration', null, 'time', fallback, text]
const ease = ['--rdev-ease', null, 'CSS easing', 'cubic-bezier(.22,.75,.3,1)', 'Easing of the motion.']
const back = ['slot="back"', 'slot="back"', 'photo', 'required', 'Marks the second photo.']

const shared = [
  ['--rdev-accent',null,'color','#006954','Buttons, marks and focus.'],
  ['--rdev-on-accent',null,'color','#ffffff','Text on the accent.'],
  ['--rdev-paper',null,'color','#ffffff','Background of the field and its list.'],
  ['--rdev-ink',null,'color','#1c2420','Text.'],
  ['--rdev-radius',null,'length','10px','Corners.']
]
const basic = [
  ...shared.slice(0, 4),
  ['--rdev-pop',null,'color','#b9e3c9','Block that slides in.'],
  ['--rdev-on-pop',null,'color','#1c2420','Text on that block.'],
  shared[4]
]
const slide = duration('Time the block takes to slide in.', '320ms')
const wrong = ['--rdev-error',null,'color','#b3203a','Wrong field and its message.']
const tones = ['tone','tone','accent | good | warning | bad','none','Meaning of the color.']
const soft = [
  ['--rdev-success',null,'color','#12684a','Good.'],
  ['--rdev-warning',null,'color','#8a4b00','Warning.'],
  ['--rdev-error',null,'color','#b3203a','Bad.'],
  ['--rdev-success-soft',null,'color','color-mix(in srgb, var(--rdev-success) 18%, var(--rdev-paper))','Background of good.'],
  ['--rdev-warning-soft',null,'color','color-mix(in srgb, var(--rdev-warning) 20%, var(--rdev-paper))','Background of warning.'],
  ['--rdev-error-soft',null,'color','color-mix(in srgb, var(--rdev-error) 15%, var(--rdev-paper))','Background of bad.']
]
const says = (name, text, description) => [name, name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase()), 'text', text, description]

const only = (...names) => basic.filter(([name]) => names.includes(name.slice(7)))

// Every ready section takes its look from the same few variables.
const sectionLook = [
  ['--rdev-accent', null, 'color', '#2b1036', 'Strong color: the main button and the dark blocks.'],
  ['--rdev-on-accent', null, 'color', '#ffffff', 'Text on the strong color.'],
  ['--rdev-paper', null, 'color', '#ffffff', 'Background of the section.'],
  ['--rdev-ink', null, 'color', '#2b1036', 'Color of the text and the lines.'],
  ['--rdev-pop', null, 'color', '#ff8fb8', 'Bright color: the large fields and the block that slides in.'],
  ['--rdev-on-pop', null, 'color', '#2b1036', 'Text on the bright color.'],
  ['--rdev-radius', null, 'length', '0px', 'Corner radius of cards, photos and fields.'],
]
// Whole sites start with colors of their own, taken from their photos.
const flapRow = ['look', 'look', 'flap | flap coal | flap pine', 'none', 'Dark plates that turn over when something changes. Works on the section or on any parent, after `import \'@rdev-studio/styles/flap\'`.']
const siteLook = (values, names = []) => [
  ...sectionLook.map(([name, prop, type, , text]) => [name, prop, type, values[name.slice(7)], text.replace('section', 'page')]),
  ...['error', 'error-soft', ...names].map(name => ['--rdev-' + name, null, 'color', values[name], stateWords[name]])
]
const stateWords = {
  error:'Color of an error.', 'error-soft':'Background of an error.', success:'Color of good news.', 'success-soft':'Background of good news.',
  warning:'Color of a warning.', 'warning-soft':'Background of a warning.'
}
const sectionForm = [...sectionLook,
  ['--rdev-error', null, 'color', '#b3203a', 'Color of an error.'],
  ['--rdev-error-soft', null, 'color', '#ffb4c4', 'Background of an error.']
]

export const properties = {
  header: [
    ['sticky','sticky','attribute present','absent','Keeps the bar at the top while the page scrolls.'],
    says('menu-label', 'Menu', 'Text of the button on narrow screens.'),
    ['--header-height',null,'length','72px','Height of the bar.'],
    ['--header-width',null,'length','1200px','Widest the content gets.'],
    slide, ...only('accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius')
  ],
  footer: [
    ['quiet','quiet','attribute present','absent','Paper instead of the block color.'],
    ['--footer-paper',null,'color','var(--rdev-pop)','Background.'],
    ['--footer-ink',null,'color','var(--rdev-on-pop)','Text.'],
    ['--footer-width',null,'length','1200px','Widest the content gets.'],
    ['--footer-word',null,'length','20cqi','Size of an element with data-word.'],
    slide, ...only('pop', 'on-pop', 'paper', 'ink', 'radius')
  ],
  grid: [
    ['--grid-min',null,'length','240px','Smallest width of a column.'],
    ['--grid-gap',null,'length','20px','Space between the items.']
  ],
  carousel: [
    says('label', 'Slides', 'Name of the row for screen readers.'),
    says('previous-label', 'Previous', 'Name of the back button.'),
    says('next-label', 'Next', 'Name of the forward button.'),
    says('slide-label', 'Go to slide {index}', 'Name of a place on the line.'),
    says('status', '{index} of {count}', 'Read out after a move.'),
    ['--carousel-size',null,'length','300px','Width of a slide, at most the whole row.'],
    ['--carousel-gap',null,'length','16px','Space between the slides.'],
    slide, ...basic
  ],
  table: [
    ['sortable','sortable','attribute present','absent','Click a column to sort it.'],
    ['stack','stack','attribute present','absent','Rows become cards below 560px.'],
    says('label', 'caption of the table', 'Name for screen readers when it scrolls.'),
    says('sort-label', 'Sort by {name}', 'Name of a sorting button.'),
    ['--table-space',null,'length','16px','Space in a cell.'],
    slide, ...only('accent', 'paper', 'ink', 'pop', 'on-pop', 'radius')
  ],
  breadcrumbs: [
    says('more-label', 'Show {count} more', 'Name of the button that shows the hidden steps.'),
    slide, ...only('accent', 'paper', 'ink', 'pop', 'on-pop', 'radius')
  ],
  pagination: [
    ['page','page','number','1','Current page.'],
    ['pages','pages','number','1','How many there are.'],
    ['href','href','address','none','Address of a page, with {page} for its number. Without it the pages are buttons.'],
    says('label', 'Pages', 'Name of the navigation.'),
    says('page-label', 'Page {page}', 'Name of one page.'),
    says('previous-label', 'Previous page', 'Name of the back button.'),
    says('next-label', 'Next page', 'Name of the forward button.'),
    slide, ...basic
  ],
  board: [
    ['index', 'index', 'number', '0', 'The slide on the board. The first one is 0.'],
    ['columns', 'columns', 'number', '12', 'Plates in a row. On a board narrower than 640 pixels half as many.'],
    ['rows', 'rows', 'number', '4', 'Rows of plates. Longer words add rows.'],
    ['play', 'play', 'attribute present', 'off', 'A plate under the pointer or a finger turns to a color and back.'],
    ['tone', 'tone', '0 | 1 | 2 | 3 | 4 | 5', '1', 'Color of a single word. On a slide write data-tone. 0 is the light plate.'],
    ['--board-1', null, 'color', '#c7b5ff', 'First color of the plates.'],
    ['--board-2', null, 'color', '#ff8fb8', 'Second color.'],
    ['--board-3', null, 'color', '#ffd35c', 'Third color.'],
    ['--board-4', null, 'color', '#92e4bd', 'Fourth color.'],
    ['--board-5', null, 'color', '#9ecfff', 'Fifth color.'],
    ['--board-light', null, 'color', '#fbf3ff', 'The light plates, used for the time.'],
    ['--board-blank', null, 'color', '#38243f', 'Plates without a letter.'],
    ['--board-ink', null, 'color', '#20102a', 'The letters.'],
    ['--board-gap', null, 'length', '5px', 'Space between the plates.'],
    ['--board-radius', null, 'length', '6px', 'Corner radius of a plate.'],
    ['--board-size', null, 'length', '1.6em', 'Size of the letters of a single word.']
  ],
  chart: [
    ['type','type','bars | line','bars','Bars or lines.'],
    says('table-label', 'Show table', 'Text of the button under the chart.'),
    says('chart-label', 'Show chart', 'Text of the button under the table.'),
    says('hint-label', 'Use the arrow keys to read the values.', 'Read out when the chart gets focus.'),
    ['--chart-height',null,'length','260px','Height of the chart.'],
    ['--chart-main',null,'color','var(--rdev-accent)','Color of the first series.'],
    ['--chart-other',null,'color','color-mix(in srgb, var(--rdev-ink) 48%, var(--rdev-paper))','Color of the second series.'],
    ...only('accent', 'paper', 'ink', 'radius')
  ],
  skeleton: [
    ['loading','loading','attribute present','absent','Draws the content as bars. Remove it when the content is ready.'],
    says('label', 'Loading', 'Read out when loading starts.'),
    says('done-label', 'none', 'Read out when the content is ready.'),
    ['--skeleton-lines',null,'number','2','Lines of an empty paragraph.'],
    ['--skeleton-color',null,'color','color-mix(in srgb, var(--rdev-ink) 16%, var(--rdev-paper))','Color of the bars.'],
    ['--skeleton-duration',null,'time','900ms','Time of one pulse.'],
    ...only('accent', 'on-accent', 'paper', 'ink', 'radius')
  ],
  empty: [
    ['kind','kind','search | error','none','Picture. Without it, a list.'],
    ['--empty-space',null,'length','40px','Space above and below.'],
    slide, ...only('accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius')
  ],
  button: [
    ['kind','kind','quiet | text | danger','none','How strong the button is.'],
    ['size','size','small | large','none','Height and text size.'],
    ['icon','icon','attribute present','absent','Square button for an icon alone. Name it with aria-label.'],
    ['--rdev-error',null,'color','#b3203a','Color of the danger button.'],
    slide, ...basic
  ],
  field: [wrong, slide, ...basic],
  choice: [['card','card','attribute present','absent','The whole label becomes the choice.'], wrong, slide, ...basic],
  card: [
    ['--card-photo',null,'aspect ratio','4 / 3','Proportions of the photo.'],
    ['--card-space',null,'length','22px','Space around the text.'],
    slide, ...basic
  ],
  label: [tones, ...soft, ...shared],
  alert: [tones, ...soft, ...shared],
  avatar: [
    ['--avatar-size',null,'length','46px','Size of one face.'],
    ['--avatar-radius',null,'length','50%','Corners of a face.'],
    ['--avatar-ring',null,'color','--rdev-paper','Line between faces in a row.'],
    ...basic.slice(4, 6)
  ],
  tabs: [["selected", "selected", "zero-based index", "0", "Initial tab."], ["--tabs-gap", null, "length", "20px", "Gap."], ["--tabs-edge", null, "color", "#8885", "Edge."], ["--tabs-color", null, "color", "var(--rdev-accent,currentColor)", "Color."]],
  menu: [["align", "align", "start | end", "end", "Trigger edge."], ["--menu-paper", null, "color", "Canvas", "Paper."], ["--menu-ink", null, "color", "CanvasText", "Ink."], ["--menu-edge", null, "color", "#8885", "Edge."], ["--menu-danger", null, "color", "#c43c27", "Danger."]],
  drawer: [["side", "side", "left | right | bottom", "right", "Opening edge."], ["--drawer-width", null, "length", "420px", "Width."], ["--drawer-paper", null, "color", "Canvas", "Paper."], ["--drawer-ink", null, "color", "CanvasText", "Ink."], ["--drawer-veil", null, "color", "#09151188", "Veil."]],
  'dialog': [
    ["--dialog-paper", null, "color", "#fffef7", "Panel background."],
    ["--dialog-ink", null, "color", "inherit", "Panel text."],
    ["duration", "duration", "0–1200", "310", "Duration in milliseconds."], ["--dialog-veil", null, "color", "#11182788", "Backdrop."]],
  'tooltip': [["delay", "delay", "0–2000", "360", "Delay in milliseconds."], ["--tooltip-paper", null, "color", "#172223", "Background."], ["--tooltip-ink", null, "color", "#ffffff", "Text."]],
  'toast': [
    ["--toast-hover", null, "color", "color-mix(in srgb, currentColor 14%, transparent)", "Button hover background."],
    ["duration", "duration", "1500–60000", "6000", "Duration in milliseconds."], ["--toast-paper", null, "color", "#182021", "Background."], ["--toast-ink", null, "color", "#ffffff", "Text."]],
  color: [
    ['swatches','swatches','hex list','none','Suggested colors separated by commas or spaces.'],
    ['popup','popup','attribute present','absent','Keep the suggested colors in a small popup.'],
    ['--color-edge',null,'color','color-mix(in srgb,currentColor 28%,transparent)','Edge color.'],
    ['--color-ring',null,'color','currentColor','Ring color.'],
    ['--color-ink',null,'color','inherit','Text of the field.'],
    ['--color-field',null,'color','color-mix(in srgb,currentColor 6%,transparent)','Field color.'],
    ['--color-popup',null,'color','Canvas','Popup background.'],
  ],
  combobox: [
    ['placeholder','placeholder','text','none','Text of the empty field.'],
    says('clear-label','Clear','Name of the clear button.'),
    says('results-label','{count} results','Read out while you type.'),
    says('empty-label','Nothing matches “{text}”.','Shown when nothing fits.'),
    ...shared
  ],
  calendar: [
    ['no-past','noPast','attribute present','absent','Block the days before today.'],
    ['sunday','sunday','attribute present','absent','Start the week on Sunday.'],
    ['count','count','nights | days','nights','What the length of a range counts.'],
    ['presets','presets','text','This weekend, Next weekend, Next week','Quick dates, separated by commas. Empty hides them.'],
    ['locale','locale','text','language of the page','Language of months, weekdays and dates.'],
    ['placeholder','placeholder','text','Type “next weekend” or “12–18 Jan”','Text of the empty field.'],
    says('field-label','Dates','Name of the text field.'),
    says('hint-label','Now choose the last day','Shown after the first day.'),
    says('back-label','Earlier','Name of the left arrow.'),
    says('next-label','Later','Name of the right arrow.'),
    ...shared
  ],
  command: [
    ['inline','inline','attribute present','absent','Keep the list open on the page.'],
    ['placeholder','placeholder','text','Type a command','Text of the empty field.'],
    ['shortcut','shortcut','one letter','none','Letter that opens the window with ⌘ or Ctrl.'],
    says('empty-label','No command matches “{text}”.','Shown when nothing fits.'),
    says('back-label','Back','Name of the back button.'),
    says('move-label','Move','Hint next to the arrow keys.'),
    says('run-label','Run','Hint next to Enter.'),
    says('close-label','Close','Hint next to Escape.'),
    ['--command-veil',null,'color','#14061c8c','Backdrop of the window.'],
    ...shared
  ],
  passcode: [
    ['letters','letters','attribute present','absent','Accept letters as well as digits.'],
    ['--rdev-success',null,'color','#12684a','Accepted code.'],
    ['--rdev-error',null,'color','#b3203a','Wrong code.'],
    ...shared
  ],
  stepper: [
    ['--stepper-size',null,'length','48px','Size of the digits.'],
    says('less-label','Less','Name of the minus button.'),
    says('more-label','More','Name of the plus button.'),
    ...shared
  ],
  tags: [
    ['max','max','number','none','Most tags allowed.'],
    ['ideas','ideas','text','none','Suggestions, separated by commas.'],
    ['placeholder','placeholder','text','Add your own','Text of the empty field.'],
    says('ideas-label','Ideas','Name of the suggestions.'),
    says('remove-label','Remove','Name of the remove buttons, before the tag.'),
    says('removed-label','{tag} removed.','Shown after a removal.'),
    says('undo-label','Undo','Button that brings the tag back.'),
    says('same-label','{tag} is already on the list.','Shown for a repeated tag.'),
    says('full-label','That is all {max}. Remove one to add another.','Shown when the list is full.'),
    ...shared
  ],
  range: [
    ['default','default','number','none','Marker position within the native bounds.'],
    ['chip','chip','attribute present','absent','Show a number field.'],
    ['unit','unit','text','none','Suffix in the number field.'],
    ['--range-fill',null,'color','var(--rdev-accent,currentColor)','Fill color.'],
    ['--range-track',null,'color','color-mix(in srgb,currentColor 22%,transparent)','Track color.'],
    ['--range-thumb',null,'color','white','Thumb color.'],
    ['--range-ink',null,'color','inherit','Text of the number field.'],
    ['--range-field',null,'color','color-mix(in srgb,currentColor 6%,transparent)','Field color.'],
  ],
  'switch': [
    ["--switch-thumb", null, "color", "white", "Checked thumb."],
    ["duration", "duration", "0–900", "330", "Duration in milliseconds."], ["--switch-on", null, "color", "#006954", "On."], ["--switch-off", null, "color", "#687374", "Off."]],
  'progress': [["duration", "duration", "0–1500", "320", "Duration in milliseconds."], ["--progress-fill", null, "color", "#2257ca", "Fill."], ["--progress-done", null, "color", "#00835a", "Finished."]],
  'transition': [["duration", "duration", "0–1000", "300", "Duration in milliseconds."], ["--transition-rise", null, "length", "14px", "Rise."]],
  'roll': [["--roll-focus", null, "color", "Highlight", "Focus color."]],
  'shine': [["--shine", null, "color", "#fff4", "Shine color."]],
  'press-button': [["--ring", null, "color", "currentColor", "Ring color."]],
  'burst': [["shape", "shape", "spark, star, dot", "spark", "Choose the shape."], ["--burst", null, "color", "currentColor", "Burst color."], ["--spark", null, "color", "currentColor", "Spark color."]],
  'hold': [["duration", "duration", "400–10000", "1300", "Hold time in milliseconds."], ["--fill", null, "color", "currentColor", "Fill color."], ["--confirmed", null, "color", "#155843", "Confirmed color. Bind the action only to the bubbling confirm event (React onConfirm). Early release cancels. Click defaults are prevented. Instructions and confirmation are announced politely."]],
  'submit': [["--mark", null, "color", "white", "Mark color."], ["--error", null, "color", "#a51e39", "Error color. Set action(signal) to return a promise. Removal aborts the signal. Without action call done() or fail() after click via the element or React ref. Submit checks validity and prevents native submission. A polite status announces progress and the button resets 1.6 seconds after feedback."]],
  'segment': [["--track", null, "color", "#ddd", "Track color."], ["--pill", null, "color", "#222", "Pill color."], ["--selected", null, "color", "white", "Selected color. Label the group. The first enabled pressed button wins, otherwise the first enabled button. Click or use arrows. The bubbling change event (React onChange) exposes detail.value from the button value or trimmed text."]],
  'morph': [["icon", "icon", "menu, play, plus", "menu", "Choose the icon."], ["--morph-focus", null, "color", "Highlight", "Focus color."]],
  'trace': [["--trace", null, "color", "currentColor", "Trace color."]],
  pointer: [["--pointer-label-bg", null, "color", "white", "Fill behind a data-pointer label."]],
  tug: [["strength", "strength", "number", "0.35", "Pull from 0 to 1."], ["reach", "reach", "number", "90", "Positive distance beyond the control in pixels."], ["max-pull", "maxPull", "number", "0", "Maximum displacement in pixels. Zero removes the cap."], ["--tug-fill", null, "text", "transparent", "Control background color."], ["--tug-border", null, "text", "none", "Control border."]],
  glimpse: [["--glimpse-focus", null, "color", "currentColor", "Keyboard focus outline color."]],
  trail: [["--trail-focus", null, "color", "currentColor", "Keyboard focus outline color."]],
  peek: [["--peek-focus", null, "color", "white", "Keyboard focus outline color."], ["label", "label", "text", "", "Accessible toggle name. Leave empty for a passive reveal."]],
  wake: [["strength", "strength", "number", "0.65", "Refraction from 0 to 1."], ["calm", "calm", "number", "0.45", "Wave damping from 0 to 1."]],
  toss: [["--toss-focus", null, "color", "black", "Keyboard focus outline color."]],
  roam: [["--roam-focus", null, "color", "currentColor", "Keyboard focus outline color."]],
  sideways: [["breakpoint", "breakpoint", "number", "800", "Window width in pixels for desktop mode. Range 480–1600."]],
  sidebar: [["breakpoint", "breakpoint", "number", "800", "Window width in pixels for desktop mode. Range 480–1600."], ["rail", "rail", "attribute present", "false", "Start folded."], ["duration", "duration", "number", "290", "Menu motion in milliseconds. Range 0–2000."], ["--sidebar-width", null, "length", "220px", "Menu width. Range 140–400."], ["--sidebar-rail-width", null, "length", "68px", "Folded width. Range 48–140."], ["--sidebar-paper", null, "color", "#ffffff", "Background of the menu."], ["--sidebar-highlight", null, "color", "#dbeafe", "Active row color."], ["--sidebar-highlight-ink", null, "color", "currentColor", "Text color of the active row. Set it when the highlight is dark."], ["open-label", "openLabel", "text", "Open menu", "Accessible name for the open button."], ["close-label", "closeLabel", "text", "Close menu", "Accessible name for the close button."], ["collapse-label", "collapseLabel", "text", "Collapse menu", "Accessible name for the collapse button."], ["expand-label", "expandLabel", "text", "Expand menu", "Accessible name for the expand button."]],
  bento: [["duration", "duration", "number", "480", "Tile motion in milliseconds. Range 0–2000."], ["open", "open", "number", "-1", "Zero-based tile index. Use -1 to close."], ["--bento-span", null, "number", "1", "Columns per closed tile. Range 1–2."], ["--bento-open-span", null, "number", "2", "Columns per expanded tile. Range 1–2."]],
  chapters: [["wipe", "wipe", "number", "0.42", "Scroll distance per wipe in viewport heights. Range 0.1–1."]],
  expand: [["radius", "radius", "number", "32", "Starting corner radius in pixels. Range 0–200."]],
  curtain: [["offset", "offset", "number", "0", "Lift a short footer by this many pixels. Range 0–300."]],
  squish: [["amount", "amount", "number", "0.32", "Fraction covered by drops. Range 0.15–0.6."], ["size", "size", "number", "1", "Relative drop size. Range 0.4–2."], ["thickness", "thickness", "number", "1", "Resistance to motion. Range 0.3–3."], ["mix", "mix", "attribute present", "false", "Blend the colors."], ["still", "still", "attribute present", "false", "Stop idle movement."], ["--squish-oil", null, "color", "#ffefb5", "Base liquid."], ["--squish-a", null, "color", "#3445bb", "First dye."], ["--squish-b", null, "color", "#ed3164", "Second dye."], ["--squish-c", null, "color", "#3445bb", "Third dye, follows the first unless set."]],
  canopy: [["label", "label", "text", "Menu", "Accessible name of the menu button."], ["still", "still", "attribute present", "false", "Keep the bar on screen while scrolling down."], ["scroller", "scroller", "text", "window", "Selector of the scrolling ancestor the bar belongs to."], ["--canopy-width", null, "length", "780px", "Width of the floating bar."], ["--canopy-background", null, "color", "#ffffff", "Background of the floating bar and the open menu."], ["--canopy-ink", null, "color", "#111111", "Text color on that background."], ["--canopy-top-ink", null, "color", "#ffffff", "Text color at the top of the page, before scrolling."]],
  spill: [["--spill-color", null, "color", "#111111", "Color that pours in."], ["--spill-ink", null, "color", "#ffffff", "Text color on the poured color."], ["--spill-shift", null, "length", "5px", "How far an SVG icon inside moves."], ["--rdev-duration", null, "time", "550ms", "Time to fill and to drain."]],
  reveal: [["effect", "effect", "rise | wipe | focus | deal", "rise", "How items arrive."], ["duration", "duration", "number", "900", "Entrance time in milliseconds."], ["stagger", "stagger", "number", "90", "Delay between items in milliseconds."], ["distance", "distance", "number", "56", "How far items travel in pixels."]],
  pile: [["--pile-top", null, "length", "92px", "Distance from the top where cards stop."], ["--pile-step", null, "length", "14px", "How much of each covered card stays visible."], ["scale", "scale", "number", "0.045", "How much a card shrinks for every card on top of it, from 0 to 1."], ["--pile-shade", null, "number", "0.22", "How much a covered card darkens, from 0 to 1."]],
  split: [["value", "value", "number", "50", "Position of the line from 0 to 100."], ["bend", "bend", "number", "1", "How much the line bends while it moves, from 0 to 1."], ["label", "label", "text", "Compare", "Accessible name of the control."], ["--split-line", null, "color", "#ffffff", "Color of the line and the handle."], ["--split-ink", null, "color", "#10211f", "Color of the arrows on the handle."]],
  fold: [["multiple", "multiple", "attribute present", "false", "Let several answers stay open."], ["speed", "speed", "number", "1", "Speed of the motion from 0.5 to 2."]],
  drift: [["--drift-zoom", null, "number", "0.08", "How much the photo grows: 0.08 is 8%."]],
  fluid: [
    ['strength', 'strength', 'number', '.85', 'Pointer force.'],
    ['swirl', 'swirl', 'number', '.7', 'Vortex strength.'],
    ['fade', 'fade', 'number', '.65', 'Trail persistence.'],
    ['speed', 'speed', 'number', '1', 'Flow rate.'],
    ['--fluid-from', 'from', 'color', '#5141ea', 'First dye.'],
    ['--fluid-to', 'to', 'color', '#ee308f', 'Second dye.'],
    ['--fluid-ground', 'ground', 'color', '#100a32', 'Base color.'],
  ],
  beams: [
    ['origin', 'origin', 'top | top-left | top-right', 'top-left', 'Light source.'],
    ['spread', 'spread', 'number', '.85', 'Fan width.'],
    ['length', 'length', 'number', '1', 'Beam reach.'],
    ['speed', 'speed', 'number', '1', 'Dust speed.'],
    ['strength', 'strength', 'number', '.8', 'Brightness.'],
    ['--beams-color', 'color', 'color', '#afffd1', 'Main light.'],
    ['--beams-accent', 'accent', 'color', '#ffe4a3', 'Secondary light.'],
  ],
  badge: [
    ['length', 'length', 'number', '145', 'Strap length in pixels.'],
    ['gravity', 'gravity', 'number', '1800', 'Downward acceleration.'],
    ['damping', 'damping', 'number', '.015', 'Energy loss.'],
    ['strap-text', 'strapText', 'text', 'empty string', 'Repeating label.'],
    ['--badge-strap', 'strap', 'color', '#4433dd', 'Ribbon color.'],
    ['--badge-ink', 'ink', 'color', '#ffffff', 'Print color.'],
    ['slot="back"', 'slot="back"', 'content', 'optional', 'Reverse side.'],
    ['::part(card)', null, 'CSS', 'inherited', 'Card.'],
    ['::part(strap)', null, 'CSS', 'inherited', 'Strap.'],
    ['::part(clip)', null, 'CSS', 'inherited', 'Clip.'],
  ],
  arc: [
    ['bend', 'bend', 'number', '.55', 'Signed curvature.'],
    ['gap', 'gap', 'number', '16', 'Spacing in pixels.'],
    ['autoplay', 'autoplay', 'number', '0', 'Seconds between slides, zero disables.'],
    ['status', 'status', 'text', '{index} / {total}', 'Announcement template.'],
  ],
  rotor: [
    ['effect', 'effect', 'roll | slide | flip | blur', 'roll', 'Letter transition.'],
    ['interval', 'interval', 'number', '2400', 'Pause in milliseconds.'],
    ['stagger', 'stagger', 'number', '26', 'Letter delay in milliseconds.'],
    ['duration', 'duration', 'number', '550', 'Transition in milliseconds.'],
    ['--rotor-background', 'background', 'color', '#d7ff70', 'Word background.'],
    ['--rotor-padding', 'padding', 'length', '0', 'Word padding.'],
  ],
  bubble: [
    ['goo', 'goo', 'number', '.75', 'Stretch amount.'],
    ['duration', 'duration', 'number', '550', 'Transition in milliseconds.'],
    ['value', 'value', 'text', 'first item', 'Selected value or label.'],
    ['--bubble-color', 'color', 'color', '#a5c1ff', 'Highlight.'],
    ['--bubble-ink', 'ink', 'color', '#111237', 'Selected text.'],
    ['--bubble-background', 'background', 'color', '#eef2ff', 'Track.'],
  ],
  contour: [
    ['density', 'density', '1–30', '7', 'Lines per level.'],
    ['speed', 'speed', '0+', '1', 'Drift rate.'],
    ['strength', 'strength', '0–1', '0.85', 'Peak height.'],
    ['--contour-line', 'line', 'color', '#577965', 'Valley lines.'],
    ['--contour-accent', 'accent', 'color', '#cf672d', 'Peak lines.']
  ],
  warp: [
    ['speed', 'speed', '0+', '0.7', 'Flight speed.'],
    ['count', 'count', '1–10000', '750', 'Stars.'],
    ['strength', 'strength', '0–1', '0.55', 'Trail strength.'],
    ['direction', 'direction', 'forward/down', 'forward', 'Flight direction.'],
    ['--warp-color', 'color', 'color', '#d7ecff', 'Star color.'],
    ['--warp-accent', 'accent', 'color', '#9184ff', 'Trail color.']
  ],
  swell: [
    ['radius', 'radius', '1+', '110', 'Reach in pixels.'],
    ['from', 'from', '1–1000', '350', 'Resting weight.'],
    ['to', 'to', '1–1000', '650', 'Active weight.']
  ],
  ticker: [
    ['speed', 'speed', '±5000', '40', 'Pixels per second. Negative values move right.'],
    ['boost', 'boost', '0–1', '0.45', 'Scroll response.'],
    ['--ticker-gap', 'gap', 'length', '32px', 'Item spacing.'],
    ['--ticker-fade', 'fade', 'percentage', '8%', 'Edge fade.']
  ],
  dock: [
    ['size', 'size', '1+', '72', 'Expanded size in pixels.'],
    ['reach', 'reach', '1+', '200', 'Wave radius in pixels.'],
    ['colorful', 'colorful', 'attribute present', 'absent', 'A different background for each icon.'],
    ['--dock-item', 'item', 'background', '#3979ee', 'Icon background.'],
    ['--dock-item-radius', 'itemRadius', 'radius', '26%', 'Corner radius.'],
    ['--dock-item-size', 'itemSize', 'length', '44px', 'Resting size.'],
    ['--dock-icon', 'icon', 'color', 'inherit', 'Icon color.'],
    ['--dock-icon-size', 'iconSize', 'percentage', '60%', 'Icon size.'],
    ['--dock-gap', 'gap', 'length', '6px', 'Spacing.'],
    ['--dock-bar', 'bar', 'background', '#ffffff38', 'Bar background.'],
    ['::part(bar)', null, 'CSS', 'translucent', 'Bar.'],
    ['::part(label)', null, 'CSS', 'dark', 'Tooltip.']
  ],
  orbit: [
    ['speed', 'speed', '0+', '120', 'Pixels per second.'],
    ['length', 'length', '0.01–1', '0.35', 'Lit fraction.'],
    ['count', 'count', '1–3', '1', 'Lights.'],
    ['--orbit-color', 'color', 'color', '#81eaff', 'Light color.'],
    ['--orbit-width', 'width', 'length', '2px', 'Stroke width.'],
    ['::part(light)', null, 'CSS', 'absolute', 'Light layer.']
  ],
  dots: [
    ['spacing', 'spacing', '6–150', '21', 'Grid spacing in pixels.'],
    ['size', 'size', '0.1–30', '3', 'Dot radius in pixels.'],
    ['pattern', 'pattern', 'swell, rings, fronts, still', 'swell', 'Wave shape.'],
    ['speed', 'speed', '0–10', '0.7', 'Wave speed.'],
    ['strength', 'strength', '0–1', '0.65', 'Vertical displacement.'],
    ['--dots-from', 'from', 'color', '#243964', 'Shadow color.'],
    ['--dots-to', 'to', 'color', '#9cc4ff', 'Highlight color.']
  ],
  aurora: [
    ['speed', 'speed', '0–10', '0.8', 'Drift speed.'],
    ['height', 'height', '0.1–3', '1.2', 'Ray length.'],
    ['level', 'level', '-0.5–1', '0', 'Vertical position.'],
    ['strength', 'strength', '0–3', '1.1', 'Brightness.'],
    ['--aurora-from', 'from', 'color', '#52ffc9', 'Lower light.'],
    ['--aurora-to', 'to', 'color', '#9955ff', 'Upper light.']
  ],
  assemble: [
    ['from', 'from', 'rise, scatter, fold, focus', 'rise', 'Entrance motion.'],
    ['duration', 'duration', 'ms', '750', 'Time per letter.'],
    ['stagger', 'stagger', 'ms', '50', 'Delay between letters.'],
    ['::part(text)', null, 'CSS', 'inherited', 'Visible text.']
  ],
  cipher: [
    ['charset', 'charset', 'letters, digits, blocks or custom text', 'letters', 'Scramble alphabet.'],
    ['duration', 'duration', 'ms', '1500', 'Time to decode.'],
    ['--cipher-color', 'color', 'color', '#9cc4ff', 'Scrambled characters.'],
    ['::part(text)', null, 'CSS', 'inherited', 'Visible text.']
  ],
  counter: [
    ['value', 'value', 'number', '0', 'Final number.'],
    ['prefix', 'prefix', 'text', '', 'Before the number.'],
    ['suffix', 'suffix', 'text', '', 'After the number.'],
    ['decimals', 'decimals', '0–20', '0', 'Fraction digits.'],
    ['duration', 'duration', 'ms', '1600', 'Roll time.'],
    ['locale', 'locale', 'language tag', 'en', 'Defaults to the page language, then English.'],
    ['::part(text)', null, 'CSS', 'inherited', 'Visible text.']
  ],
  stack: [
    ['spread', 'spread', '0–50', '16', 'Card offset in pixels.'],
    ['rotation', 'rotation', '0–45', '7', 'Tilt in degrees.'],
    ['label', 'label', 'text', 'Next card', 'Accessible button name.'],
    ['status', 'status', 'text', 'Card {index} of {count}. {name}', 'Announcement template.']
  ],
  holo: [
    ['pattern', 'pattern', 'cosmos, rainbow, cracked', 'cosmos', 'Foil pattern.'],
    ['tilt', 'tilt', '0–30', '14', 'Maximum tilt of the card in degrees.'],
    ['--holo-strength', 'strength', '0–1', '0.8', 'Strength of the foil.'],
    ['--holo-image', 'image', 'CSS image', 'built-in pattern', 'Replace the pattern with a URL or gradient.'],
    ['--holo-area', 'area', 'distances from the edges', '0', 'Area covered by the foil. Zero covers the whole card.'],
    ['::part(card)', 'CSS', '—', '—', 'The tilting card.'],
    ['::part(foil)', 'CSS', '—', '—', 'Foil layer.'],
    ['::part(glare)', 'CSS', '—', '—', 'The reflection above the foil.']
  ],
  bevel: [
    ['--bevel-color', 'color', 'color', '#ffffff', 'Light on the cut edge.'],
    ['--bevel-width', null, 'length', '10px', 'Width of the cut edge.']
  ],
  press: [['--press-radius', null, '20–220 px', '88px', 'Radius of the dent.']],
  halftone: [['--halftone-pitch', null, 'length', '8px', 'Distance between the printed dots.']],
  raster: [
    ['cell', 'cell', '4–48', '12', 'Size of a mosaic pixel in px.'],
    ['radius', 'radius', '12–240', '68', 'Radius of the trail in px.']
  ],
  diorama: [
    ['tilt', 'tilt', '0–30', '14', 'Maximum tilt in degrees.'],
    ['depth', 'depth', '0–50', '24', 'Strength of the relief in px.']
  ],
  prism: [
    ['band', 'band', '0–300', '100', 'Width of the glass band in px.'],
    ['depth', 'depth', '0–60', '18', 'Shift of the image inside the glass in px.'],
    ['angle', 'angle', '0–360', 'follows the pointer', 'Fixed angle of the band in degrees.'],
    ['no-spectrum', 'spectrum={false}', 'attribute present', 'colors on', 'Turns the rainbow tint off.'],
    ['preview', 'preview', 'attribute present', 'off', 'Shows the band even without a pointer.']
  ],
  slats: [
    ['count', 'count', '3–24', '9', 'Number of strips.'],
    ['orientation', 'orientation', 'vertical, horizontal', 'vertical', 'Direction of the strips.']
  ],
  fragment: [
    ['--fragment-color', 'color', 'color', '#75e0a2', 'Glow and lightning. Preserves the different tints.'],
    ['gap', 'gap', '0 or more', '24', 'Distance between the pieces in px.'],
    ['rotation', 'rotation', '0 or more', '12', 'Rotation of the pieces in degrees.'],
    ['speed', 'speed', '0 or more', '650', 'Time the pieces take to join, in ms.'],
    ['no-glow', 'glow={false}', 'attribute present', 'glow on', 'Turns the edge glow off.'],
    ['no-lightning', 'lightning={false}', 'attribute present', 'lightning on', 'Turns the lightning off.'],
    ['paused', 'paused', 'attribute present', 'motion on', 'Stops the continuous motion.']
  ],
  lenticular: [
    back,
    ['orientation', 'orientation', 'auto, horizontal, vertical', 'horizontal', 'Axis along which the photos change.'],
    ['--lenticular-pitch', null, '2–24 px', '6px', 'Distance between the lenses.'],
    accent('Outline shown for keyboard focus.')
  ],
  aperture: [
    ['--aperture-color', 'color', 'color', '#303438', 'Blade color with shaded edges.'],
    back,
    ['duration', 'duration', '0–3000', '680', 'Length of the full cycle in ms.'],
    ['aria-label', 'aria-label', 'text', 'alt text of both photos', 'Your own description of the button for screen readers.'],
    ['--aperture-background', null, 'color', '#171918', 'Background around the second photo.'],
    accent('Outline shown for keyboard focus.')
  ],
  peel: [
    ['slot="back"', 'slot="back"', 'photo', 'optional', 'Second photo revealed underneath.'],
    ['--peel-limit', null, 'length', '128px', 'Largest fold with a single photo.'],
    ['--peel-paper', null, 'color', '#fffaf0', 'Color of the back of the paper.'],
    ['--peel-background', null, 'color', '#191b19', 'Background under the fold when there is a second photo.'],
    duration('Duration of the peel.', '220ms')
  ],
  seam: [
    ['--seam-strength', null, '0–100', '60', 'Strength of the stitch and the wave.'],
    ['gap', null, 'CSS property', '1rem', 'Distance between the cards.'],
    accent('Color of the thread.', '#d1f68a')
  ],
  spotlight: [
    ['--spotlight-radius', 'radius', 'length, px in React', '100px', 'Radius of the beam.'],
    ['--spotlight-softness', 'softness', '0–100%', '35%', 'Softness of the edge of the light.'],
    ['--spotlight-color', 'color', 'color', '#bcff85', 'Color of the lit letters.'],
    ['--spotlight-ink', 'ink', 'color', '#acb9ae', 'Color of the other letters.']
  ],
  ripple: [
    ['radius', 'radius', '0–400', '120', 'Reach of the wave in px.'],
    ['strength', 'strength', '0–60', '16', 'Amount of distortion in px.']
  ],
  echo: [
    ['radius', 'radius', '0–400', '84', 'Reach of the effect in px.'],
    ['spread', 'spread', '0–40', '6', 'Distance of the reflections from the letters in px.'],
    ['--echo-left', 'leftColor', 'color', '#fd547e', 'Color of the left reflection.'],
    ['--echo-right', 'rightColor', 'color', '#53e7fa', 'Color of the right reflection.']
  ],
  signature: [
    ['--signature-thickness', null, 'length', '2px', 'Thickness of the line.'],
    ['--signature-inset', null, 'length', '.85em', 'Distance from the line to the sides of the field.'],
    accent('Color of the line.'), duration('Time the line takes to unroll.'), ease
  ],
  magnet: [
    accent('Color of the highlight.'), duration('Time the highlight takes to slide.'), ease,
    ['--magnet-strength', 'strength', '0–1', '0.2', 'Opacity of the highlight.']
  ],
  scale: [
    ['--scale-step', null, 'length', '8px', 'Distance between the tick marks.'],
    accent('Color of the active part.'), duration('Response time of the scale.'), ease
  ],
  'file-drop': [accent('Color of the edge under a dragged file.'), duration('Response time of the edge.'), ease],
  receipt: [
    ['--rdev-success', null, 'color', '--rdev-accent', 'Color of the check mark.'],
    accent('Color of the mark when --rdev-success is not set.'), duration('Time the mark takes to draw.'), ease
  ],
  flow: [
    ['twist', 'twist', '0–4', '1.6', 'How many times the ribbon turns.'],
    ['wave', 'wave', '0–1', '0.45', 'Height of the waves.'],
    ['spread', 'spread', '0–1', '0.35', 'How far the threads spread apart.'],
    ['angle', 'angle', '-45–45', '-12', 'Slope of the ribbon in degrees.'],
    ['speed', 'speed', '0–2', '0.55', 'Speed of the movement. Zero stops it.'],
    ['--flow-from', null, 'color', '#ff7a4d', 'Color at the left end.'],
    ['--flow-to', null, 'color', '#9cc4ff', 'Color at the right end.']
  ],
  autoplay: [
    ['::part(pointer)', 'CSS', '—', '—', 'Drawn pointer.'],
    ['::part(label)', 'CSS', '—', '—', 'Pointer name tag.'],
    ['label', 'label', 'text', 'rdev', 'Name shown next to the pointer.'],
    accent('Color of the pointer and its label.', '#ff7a4d')
  ],
  glow: [
    ['--glow-color', null, 'color', '#d1f68a', 'Color of the light, for the group or for a single card.'],
    ['--glow-size', null, 'length', '280px', 'How far the light reaches.'],
    ['--glow-width', null, 'length', '1.5px', 'Width of the lit edge.'],
    ['--glow-fill', null, '0–1', '.1', 'Strength of the light inside the cards.']
  ],
  'card-fan': [
    ['track', 'track', 'self, page', 'self', 'Where the light follows the pointer: over the fan or across the whole page.'],
    ['--fan-step', null, 'angle', '12deg', 'Angle between neighboring cards.'],
    ['fit', 'fit', 'attribute present', 'off', 'Shrinks the cards when the fan has too little room. Made for 5 / 7 cards.'],
    ['--fan-card', null, 'length', 'min(38vw, 200px)', 'Width of a card. With fit, capped at this width (min(38vw, 200px) by default).'],
    ['--fan-glow', null, 'color', 'transparent', 'Color of the light on the background.'],
    ['::part(glow)', 'CSS', '—', '—', 'The light behind the cards.']
  ],
  heroes:sectionLook, features:sectionLook, pricing:sectionLook, testimonials:sectionLook, galleries:sectionLook, faq:sectionLook,
  contact:sectionForm, 'call-to-action':sectionForm,
  club:[['look', 'look', 'flap | flap coal | flap pine', 'flap', 'The colors: Plum, Coal or Pine.'], ['--club-title', null, 'font', '"Sofia Sans Extra Condensed"', 'Font of the headings and the plates.']],
  company:siteLook(siteColors.company.Cabin), shop:siteLook(siteColors.shop.Tent), app:siteLook(siteColors.app.Ice, ['success', 'success-soft', 'warning', 'warning-soft']),
  hero: [
    ['--rdev-paper', null, 'color', '#0b1220', 'Background of the section.'],
    ['--rdev-ink', null, 'color', '#eef3fb', 'Color of the text.'],
    ['--rdev-accent', null, 'color', '#ff7a4d', 'Color of the main button.'],
    ['--rdev-on-accent', null, 'color', '#1d0c05', 'Text color of the main button.'],
    ['--fan-glow', null, 'color', '#2b4a96', 'Color of the light behind the cards.'],
    ['--fan-card', null, 'length', 'clamp(210px, 12vw + 140px, 370px)', 'Width of a card.'],
    ['--fan-step', null, 'angle', '12deg', 'Angle between neighboring cards.']
  ],
  preset: [accent('Shared color of every field in the form.', '#ff7a4d')]
}

for (const [kind, {site}] of Object.entries(sections)) if (!site) properties[kind] = [...properties[kind], flapRow]

// Sidebar wears it too, but its preview is a light page.
for (const name of flapped) if (name !== 'sidebar') properties[name] = [...properties[name], ['look', 'look', 'flap | flap coal | flap pine', 'none', 'Dark plates that turn over when something changes. Works on the element or on any parent, after `import \'@rdev-studio/styles/flap\'`.']]

// Not settings of the element: attributes of its children and ordinary CSS that shape the effect.
const button = [
  ['--rdev-button-height', 'CSS variable', '44px', 'Smallest height of the button.'],
  ['--rdev-button-width', 'CSS variable', '44px', 'Smallest width of the button.']
]
export const parts = {
  roll: button, shine: button, 'press-button': button, trace: button, hold: button, submit: button, segment: button,
  toss: [
    ['data-fixed', 'on a child', null, 'Keeps one item still in the middle. The others bounce off it.'],
    ['height', 'your CSS', null, 'Size of the box the items fall into.'],
    ['border-radius', 'your CSS, on a child', null, 'Round the ends fully, as in the example.'],
    ['font-size, padding', 'your CSS, on a child', null, 'Size of each item. Collisions use the real size.']
  ],
  pointer: [
    ['data-pointer="View"', 'on a link', null, 'Shows this word next to the pointer.'],
    ['data-pointer="Drag"', 'on a strip', null, 'Lets people drag a row that is wider than the page.']
  ],
  glimpse: [['<img>', 'in each link', null, 'The photo that appears. One per link.']],
  trail: [
    ['<img>', 'direct children', null, 'Photos left behind the pointer. Place them before the text.'],
    ['height', 'your CSS', null, 'Size of the area that reacts.'],
    ['tabindex="0"', 'on the element', null, 'Lets the keyboard reach it.']
  ],
  roam: [
    ['height', 'your CSS', null, 'Size of the window onto the wall.'],
    ['tabindex="0"', 'on the element', null, 'Lets arrow keys move the wall.'],
    ['data-roam-exit', 'on a button beside it', null, 'Gives scrolling back to the page.']
  ],
  sideways: [
    ['width', 'your CSS, on a child', null, 'Width of a panel. Keep it below the window width.']
  ],
  chapters: [
    ['<img> or <picture>', 'in each child', null, 'The photo of a chapter.']
  ],
  expand: [
    ['<img> or <video>', 'in a wrapper', null, 'What grows to the full width.'],
    ['data-copy', 'on a child', null, 'Text that shows on top of the photo.']
  ],
  curtain: [
    ['first child', 'your content', null, 'The cover. Give it a solid background.'],
    ['second child', 'your content', null, 'What the cover uncovers.']
  ],
  drift: [['width, aspect-ratio', 'your CSS', null, 'Size of the frame. The photo moves inside it.']],
  press: [['<img>', 'inside', null, 'The photo that bends under the finger.']],
  halftone: [['<img> or a heading', 'inside', null, 'What gets printed in dots.']],
  preset: [['save', 'property of the element', null, 'Your own function that stores the form. It gets the name, the intensity and the photo, and may return a promise.']]
}
