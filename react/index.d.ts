import type {CSSProperties, ForwardRefExoticComponent, HTMLAttributes, RefAttributes} from 'react'

/** Check Trace uses `--check-trace-fill` (transparent) for the checked background and `--rdev-accent` for the mark. Fold uses `--fold-shadow` (#041614) for the gradient. */
// React's own style type rejects CSS variables such as --rdev-accent.
/** Dialog uses `--dialog-paper` and `--dialog-ink`, Switch uses `--switch-thumb`,
Check Trace uses `--check-trace-size` and Toast uses `--toast-hover`.
Roll, Shine, Press Button, Hold, Submit, Segment and Trace accept
`--rdev-button-height` and `--rdev-button-width` for minimum sizes. */
// React supports the invoker command attributes that open Dialog, but its types may lag behind.
declare module 'react' {
  interface ButtonHTMLAttributes<T> {commandFor?: string, command?: string}
  // `flap`, `flap coal` or `flap pine` on an element or any parent. Import the `flap` module of the package once.
  interface HTMLAttributes<T> {look?: string}
  // The shared colors can be set on any tag above the elements.
  interface CSSProperties {[variable: `--rdev-${string}`]: string | number | undefined}
}

type Style = CSSProperties & {[variable: `--${string}`]: string | number}
type Effect<Props, Node extends HTMLElement = HTMLElement> = ForwardRefExoticComponent<
  Omit<HTMLAttributes<HTMLElement>, 'style' | (keyof Props & 'onChange')> & {style?: Style} & Props & RefAttributes<Node>
>

type ToastElement = HTMLElement & {show(message: string, label?: string, action?: () => void): void}
type DialogElement = HTMLElement & {dismiss(): void}
type Rotating = HTMLElement & {play(): void, next(): void}
type SplitChange = (event: CustomEvent<{value: number}>) => void
type BubbleChange = (event: CustomEvent<{value: string, item: HTMLElement}>) => void
type Playable = HTMLElement & {play(): void}

export const FragmentCard: Effect<{
  color?: string
  gap?: number
  rotation?: number
  speed?: number
  glow?: boolean
  lightning?: boolean
  paused?: boolean
}>
export const Spotlight: Effect<{
  radius?: number
  softness?: number
  color?: string
  ink?: string
}>
export const Prism: Effect<{
  band?: number
  angle?: number
  depth?: number
  spectrum?: boolean
  preview?: boolean
}>
export const Slats: Effect<{
  orientation?: 'vertical' | 'horizontal'
  count?: number
}>

export const Echo: Effect<{
  leftColor?: string
  rightColor?: string
  radius?: number
  spread?: number
}>

export const Ripple: Effect<{
  radius?: number
  strength?: number
}>

export const Diorama: Effect<{
  tilt?: number
  depth?: number
}>

export const Raster: Effect<{
  cell?: number
  radius?: number
}>

export const SelectMotion: Effect<{
  duration?: number
  offset?: number
}>

export const Signature: Effect<object>

export const CheckTrace: Effect<object>

export const Magnet: Effect<{strength?: number}>
export const Scale: Effect<object>
export const FieldNote: Effect<{message?: string}>
export const Receipt: Effect<object>
/** A ready form for a name, an intensity and a photo. Set `save` on the element to store them on your server; without it they stay in this browser. */
export const Preset: Effect<object, HTMLElement & {save?: (preset: {name: string, intensity: number, thumbnail: File | null}) => unknown}>
export const FileDrop: Effect<object>
export const Seam: Effect<object>
export const Peel: Effect<object>
export const Aperture: Effect<{duration?: number, color?: string}>
export const Lenticular: Effect<{orientation?: 'auto' | 'horizontal' | 'vertical'}>
export const Bevel: Effect<{color?: string}>
export const Press: Effect<object>
export const Halftone: Effect<object>
export const Holo: Effect<{
  image?: string
  pattern?: 'cosmos' | 'rainbow' | 'cracked'
  tilt?: number
  strength?: number
  area?: string
}>

// With fit, each card shrinks from --fan-card or min(38vw, 200px).
export const CardFan: Effect<{track?: 'self' | 'page', fit?: boolean}>
export const Glow: Effect<object>
export const Flow: Effect<{
  twist?: number
  wave?: number
  spread?: number
  angle?: number
  speed?: number
}>

// Wraps range inputs. Style ::part(pointer) and ::part(label).
export const Autoplay: Effect<{label?: string}>

export const Dots: Effect<{
  spacing?: number
  size?: number
  pattern?: 'swell' | 'rings' | 'fronts' | 'still'
  speed?: number
  strength?: number
  from?: string
  to?: string
}>

export const Aurora: Effect<{
  speed?: number
  height?: number
  level?: number
  strength?: number
  from?: string
  to?: string
}>

export const Assemble: Effect<{
  from?: 'rise' | 'scatter' | 'fold' | 'focus'
  duration?: number
  stagger?: number
}, Playable>

export const Cipher: Effect<{
  charset?: string
  duration?: number
  color?: string
}, Playable>

export const Counter: Effect<{
  value?: number
  prefix?: string
  suffix?: string
  decimals?: number
  duration?: number
  locale?: string
}, Playable>

export const Stack: Effect<{
  spread?: number
  rotation?: number
  label?: string
  status?: string
}>

export const Contour: Effect<{
  density?: number
  speed?: number
  strength?: number
  line?: string
  accent?: string
}>

export const Warp: Effect<{
  speed?: number
  count?: number
  strength?: number
  direction?: 'forward' | 'down'
  color?: string
  accent?: string
}>

export const Swell: Effect<{
  radius?: number
  from?: number
  to?: number
}, Playable>

export const Ticker: Effect<{
  speed?: number
  boost?: number
  gap?: number | string
  fade?: number | string
}>

export const Dock: Effect<{
  colorful?: boolean
  size?: number
  reach?: number
  item?: string
  itemRadius?: number | string
  itemSize?: number | string
  icon?: string
  iconSize?: number | string
  gap?: number | string
  bar?: string
}>

export const Orbit: Effect<{
  speed?: number
  length?: number
  count?: number
  color?: string
  width?: number | string
}>

export const Fluid: Effect<{
  strength?: number
  swirl?: number
  fade?: number
  speed?: number
  from?: string
  to?: string
  ground?: string
}>

export const Beams: Effect<{
  origin?: 'top' | 'top-left' | 'top-right'
  spread?: number
  length?: number
  speed?: number
  strength?: number
  color?: string
  accent?: string
}>

export const Badge: Effect<{
  length?: number
  gravity?: number
  damping?: number
  strapText?: string
  strap?: string
  ink?: string
}>

export const Arc: Effect<{
  bend?: number
  gap?: number
  autoplay?: number
  status?: string
}>

export const Rotor: Effect<{
  effect?: 'roll' | 'slide' | 'flip' | 'blur'
  interval?: number
  stagger?: number
  duration?: number
  background?: string
  padding?: string | number
}, Rotating>

export const Bubble: Effect<{
  onChange?: BubbleChange
  goo?: number
  duration?: number
  value?: string
  color?: string
  ink?: string
  background?: string
}>

export const Canopy: Effect<{
  label?: string
  still?: boolean
  scroller?: string
}>

export const Spill: Effect<{}>

export const Reveal: Effect<{
  effect?: 'rise' | 'wipe' | 'focus' | 'deal'
  duration?: number
  stagger?: number
  distance?: number
}, Playable>

export const Pile: Effect<{
  scale?: number
}>

export const Split: Effect<{
  value?: number
  bend?: number
  label?: string
  onChange?: SplitChange
}>

export const Fold: Effect<{
  multiple?: boolean
  speed?: number
}>

export const Drift: Effect<{}>

type Squishable = HTMLElement & {press(x: number, y: number): void}
type BentoChange = (event: CustomEvent<{index: number}>) => void
type SidebarChange = (event: CustomEvent<{rail: boolean}>) => void

export const Sideways: Effect<{
  breakpoint?: number
}>

export const Sidebar: Effect<{
  breakpoint?: number
  rail?: boolean
  duration?: number
  openLabel?: string
  closeLabel?: string
  collapseLabel?: string
  expandLabel?: string
  onChange?: SidebarChange
}>

export const Bento: Effect<{
  duration?: number
  open?: number
  onChange?: BentoChange
}>

export const Chapters: Effect<{
  wipe?: number
}>

export const Expand: Effect<{
  radius?: number
}>

export const Curtain: Effect<{
  offset?: number
}>

export const Squish: Effect<{
  amount?: number
  size?: number
  thickness?: number
  mix?: boolean
  still?: boolean
}, Squishable>

/** Wrap a section. Add data-pointer="View" to a link for a badge. Headings h1–h3 invert under the disc. Use data-pointer="Drag" on a horizontal strip with overflowing children. Drag, wheel or focus it and use arrow keys. --pointer-label-bg */
export const Pointer: Effect<{}>

/** Wrap a link or button, optionally inside rdev-spill. Put its contents in a span or SVG. Add data-tug-area to an ancestor to limit tracking. --tug-fill --tug-border */
export const Tug: Effect<{strength?: number, reach?: number, maxPull?: number}>

/** Place one image in each link. Hover or tab through links to preview photos. Touch and reduced motion keep inline thumbnails.  Style --glimpse-focus through style. */
export const Glimpse: Effect<{}>

/** Place decorative images before the foreground content as direct children. Give the host a height and tabindex="0". Keyboard focus restores the first five photos.  Style --trail-focus through style. */
export const Trail: Effect<{}>

/** Supply two direct layers, front first. Use presentational layers with a label. Enter and Space toggle the inert layer and aria-pressed. Reduced motion also supports tapping.  Style --peek-focus through style. */
export const Peek: Effect<{label?: string}>

type WakeElement = HTMLElement & {drop(x?: number, y?: number): void}

/** Give the host a height, tabindex="0" and a same-origin or CORS-enabled image. Enter drops a wave in the middle. Call drop(x, y) on the element or React ref.current with coordinates from 0 to 1 from the top left. Both default to 0.5.  */
export const Wake: Effect<{strength?: number, calm?: number}, WakeElement>

/** Size the host and give each direct link or button rounded ends. Add data-fixed to one stationary central child. Drag horizontally on touch. Resizing resets positions.  Style --toss-focus through style. */
export const Toss: Effect<{}>

/** Use direct photo links without IDs. Give the wall a height and tabindex="0". Tab centers links. Use arrows or a focused wheel. Tap to explore both axes. Escape, an outside tap or a sibling button with data-roam-exit releases scrolling.  Style --roam-focus through style. */
export const Roam: Effect<{}>

/** Use direct button or link text. Style --roll-focus. */
export const Roll: Effect<{}>

/** Style --shine with a translucent highlight color. */
export const Shine: Effect<{}>

/** Style --ring. The separate Press component acts on photos. */
export const PressButton: Effect<{}>

/** Defaults to spark. Include aria-pressed for a toggle. Style --burst and --spark. */
export const Burst: Effect<{shape?: 'spark' | 'dot' | 'star'}>

/** Hold for 400–10000 ms (default 1300). Bind only onConfirm. Style --fill and --confirmed. */
export const Hold: Effect<{duration?: number, onConfirm?: HoldChange}>

/** Set ref.current.action to return a promise or call done() or fail() via the ref. Style --mark and --error. */
export const Submit: Effect<{}, SubmitElement>

/** Group buttons with aria-pressed. Read event.detail.value in onChange. Style --track, --pill and --selected. */
export const Segment: Effect<{onChange?: SegmentChange}>

/** Defaults to menu. Supply a labeled button with a decorative SVG. Style --morph-focus. */
export const Morph: Effect<{icon?: 'menu' | 'plus' | 'play'}>

/** Use a uniform corner radius. Style --trace. */
export const Trace: Effect<{}>

type HoldChange = (event: CustomEvent<null>) => void
type SegmentChange = (event: CustomEvent<{value: string}>) => void
type SubmitElement = HTMLElement & {action?: (signal: AbortSignal) => Promise<unknown>, done(): void, fail(): void}

/** `duration` (310, 0–1200) — Duration in milliseconds. `--dialog-veil` (#11182788, color) — Backdrop. */
export const Dialog: Effect<{duration?: number}, DialogElement>

/** `delay` (360, 0–2000) — Delay in milliseconds. `--tooltip-paper` (#172223, color) — Background. `--tooltip-ink` (#ffffff, color) — Text. */
export const Tooltip: Effect<{delay?: number}>

/** `duration` (6000, 1500–60000) — Duration in milliseconds. `--toast-paper` (#182021, color) — Background. `--toast-ink` (#ffffff, color) — Text. */
export const Toast: Effect<{duration?: number}, ToastElement>

/** `duration` (330, 0–900) — Duration in milliseconds. `--switch-on` (#006954, color) — On. `--switch-off` (#687374, color) — Off. */
type ColorElement = HTMLElement & {value: string}
export const Color: Effect<{swatches?: string, popup?: boolean}, ColorElement>
type RangeElement = HTMLElement & {value: number}
export const Range: Effect<{default?: number, chip?: boolean, unit?: string}, RangeElement>
export const Switch: Effect<{duration?: number}>

/** Wrap a select. `data-image` and `data-note` on an option add a photo and a note. Combobox, Calendar, Command, Passcode, Stepper and Tags share `--rdev-accent`, `--rdev-on-accent`, `--rdev-paper`, `--rdev-ink` and `--rdev-radius`. */
export const Combobox: Effect<{placeholder?: string, clearLabel?: string, resultsLabel?: string, emptyLabel?: string}>

type CalendarElement = HTMLElement & {pick(text: string): boolean, clear(): void}
/** Wrap two date inputs for a range or one for a single day. Typed words such as "next weekend" are English. */
export const Calendar: Effect<{locale?: string, count?: 'nights' | 'days', presets?: string, placeholder?: string, noPast?: boolean, sunday?: boolean, fieldLabel?: string, backLabel?: string, nextLabel?: string, hintLabel?: string}, CalendarElement>

type CommandElement = HTMLElement & {show(opener?: Element): void}
type CommandRun = (event: CustomEvent<{value: string, title: string}>) => void
/** Wrap a labelled dialog with one div of sections. `data-page` on a button opens the sections with the same `data-page`. `--command-veil` colors the backdrop. */
export const Command: Effect<{placeholder?: string, inline?: boolean, shortcut?: string, emptyLabel?: string, backLabel?: string, moveLabel?: string, runLabel?: string, closeLabel?: string, onRun?: CommandRun}, CommandElement>

type PasscodeElement = HTMLElement & {wait(message?: string): void, done(message?: string): void, fail(message?: string): void, reset(): void}
type PasscodeComplete = (event: CustomEvent<{code: string}>) => void
/** Wrap one input with maxLength. Answer onComplete with wait(), done() or fail() via the ref. `--rdev-success` and `--rdev-error` color the answers. */
export const Passcode: Effect<{letters?: boolean, onComplete?: PasscodeComplete}, PasscodeElement>

type StepperElement = HTMLElement & {add(amount: number): boolean}
/** Wrap a number input with min, max and step. `--stepper-size` sets the size of the digits. */
export const Stepper: Effect<{lessLabel?: string, moreLabel?: string}, StepperElement>

/** Wrap a text input that holds the tags separated by commas. */
export const Tags: Effect<{max?: number, ideas?: string, placeholder?: string, ideasLabel?: string, removeLabel?: string, removedLabel?: string, undoLabel?: string, sameLabel?: string, fullLabel?: string}>

type TableSort = (event: CustomEvent<{column: number, name: string, direction: 'ascending' | 'descending'}>) => void
type PageChange = (event: CustomEvent<{page: number}>) => void

/** Wrap a `<header>` with a link, a `<nav>` and an optional button. `--header-height` and `--header-width` set its size. */
export const Header: Effect<{sticky?: boolean, menuLabel?: string}>

/** Wrap a `<footer>` with a div, navs of links and a small. `--footer-paper` and `--footer-ink` replace its colors, `--footer-word` sizes an element with `data-word`. */
export const Footer: Effect<{quiet?: boolean}>

/** Equal columns. `--grid-min` is the smallest width of one and `--grid-gap` the space between. */
export const Grid: Effect<object>

/** Wrap a list. `--carousel-size` sets the width of a slide and `--carousel-gap` the space between. */
export const Carousel: Effect<{label?: string, previousLabel?: string, nextLabel?: string, slideLabel?: string, status?: string}>

/** Wrap a table. Call `event.preventDefault()` in `onSort` to order the rows yourself. `--table-space` sets the padding. */
export const Table: Effect<{sortable?: boolean, stack?: boolean, label?: string, sortLabel?: string, onSort?: TableSort}>

/** Wrap a `<nav>` with an ordered list of links. */
export const Breadcrumbs: Effect<{moreLabel?: string}>

/** With `href` the pages are links. Call `event.preventDefault()` in `onChange` to change the page without leaving. */
export const Pagination: Effect<{page?: number, pages?: number, href?: string, label?: string, pageLabel?: string, previousLabel?: string, nextLabel?: string, onChange?: PageChange}>

/** Wrap one element for each slide: a photo, a heading and a `<time>` for the lower corner. With plain text inside it writes one short word. `index` (0) picks the slide. */
export const Board: Effect<{index?: number, columns?: number, rows?: number, play?: boolean, tone?: 0 | 1 | 2 | 3 | 4 | 5}, HTMLElement & {index: number}>

/** Wrap a table: names in the first column, then one or two columns of numbers. */
export const Chart: Effect<{type?: 'bars' | 'line', tableLabel?: string, chartLabel?: string, hintLabel?: string}>

/** Wrap the content itself. `--skeleton-lines` sets the lines of an empty paragraph. */
export const Skeleton: Effect<{loading?: boolean, label?: string, doneLabel?: string}>

/** Wrap a heading, a paragraph and a button. Your own image replaces the drawn one. */
export const Empty: Effect<{kind?: 'search' | 'error'}>

/** Wrap one native button or link. Button, Field, Choice, Card, Label, Alert and Avatar share the variables of Combobox plus `--rdev-pop`, the color that slides in, and `--rdev-on-pop`. */
export const Button: Effect<{kind?: 'quiet' | 'text' | 'danger', size?: 'small' | 'large', icon?: boolean}>

/** Wrap a label, one input, select or textarea, and optional elements with `data-hint` and `data-error`. */
export const Field: Effect<object>

/** Wrap labels with a checkbox or a radio button. `card` makes the whole label the choice. */
export const Choice: Effect<{card?: boolean}>

/** Wrap a photo and a div. A link in the heading makes the whole card a link. `--card-photo` sets the proportions and `--card-space` the padding. */
export const Card: Effect<object>

/** Wrap a word or two. */
export const Label: Effect<{tone?: 'accent' | 'good' | 'warning' | 'bad'}>

/** Wrap a strong title, a paragraph and an optional button. */
export const Alert: Effect<{tone?: 'accent' | 'good' | 'warning' | 'bad'}>

/** Wrap one or more photos or initials. `--avatar-size` sets the size and `--avatar-ring` the line between faces. */
export const Avatar: Effect<object>

/** `duration` (320, 0–1500) — Duration in milliseconds. `--progress-fill` (#2257ca, color) — Fill. `--progress-done` (#00835a, color) — Finished. */
export const Progress: Effect<{duration?: number}>

/** `duration` (300, 0–1000) — Duration in milliseconds. `--transition-rise` (14px, length) — Rise. */
export const Transition: Effect<{duration?: number}>

/** Use a named first child with buttons followed by one sibling per panel. Leave panels visible in HTML. The zero-based `selected` attribute sets the initial tab, falling back to the first enabled button. Focus selects automatically. Left/Right wrap, Home/End jump, disabled buttons are skipped. The line follows size changes. CSS defaults are `--tabs-gap: 20px`, `--tabs-edge: #8885` and `--tabs-color: var(--rdev-accent,currentColor)`. */
export const Tabs: Effect<{selected?: number, onChange?: TabsChange}>
type TabsChange = (event: CustomEvent<{selected: number}>) => void

/** Use a trigger button and a final hidden container of actions or links. Use hr for separators, kbd for hints and data-danger for destructive items. `align="start"` aligns left, otherwise end (right). Uses manual Popover with CSS anchors and flip fallbacks where available, fixed coordinates otherwise. Up/Down open or move, Home/End jump, Escape restores trigger focus, Tab exits and outside presses dismiss. CSS defaults are `--menu-paper: Canvas`, `--menu-ink: CanvasText`, `--menu-edge: #8885`, `--menu-danger: #c43c27`. */
export const Menu: Effect<{align?: 'start' | 'end'}>

/** Wrap one or more data-open-drawer buttons and a direct, labelled dialog with a data-close button. Native showModal handles focus containment and Escape. Backdrop dismissal requires a press and click outside. Closing returns focus to the opener. `side` accepts left, bottom or right (default and fallback). At 560px or narrower all sides become bottom sheets. CSS defaults are `--drawer-width: 420px`, `--drawer-paper: Canvas`, `--drawer-ink: CanvasText`, `--drawer-veil: #09151188`. */
export const Drawer: Effect<{side?: 'left' | 'right' | 'bottom'}>

/** A ready section: put its markup inside, see the Pricing page. `night` is the price of one night for one person in the calculator. */
export const Pricing: Effect<{layout?: 'plans' | 'calculator' | 'compare', night?: number}>
/** A ready section: put its markup inside. */
export const Heroes: Effect<{layout?: 'peak' | 'wall' | 'grow' | 'night' | 'board' | 'fan'}>
/** A ready section: put its markup inside. */
export const Features: Effect<{layout?: 'mosaic' | 'hours' | 'ledger' | 'programme'}>
/** A ready section: put its markup inside. */
export const Testimonials: Effect<{layout?: 'voice' | 'postcards' | 'guestbook'}>
/** A ready section: put its markup inside. */
export const Galleries: Effect<{layout?: 'rows' | 'walk' | 'pile'}>
/** A ready section: put its markup inside. */
export const Faq: Effect<{layout?: 'beside' | 'topics' | 'short' | 'answers'}>
/** A ready section: put its markup inside. */
export const Contact: Effect<{layout?: 'form' | 'address'}>
/** A ready section: put its markup inside. */
export const CallToAction: Effect<{layout?: 'shout' | 'lights' | 'signup' | 'board'}>
/** A ready page in the Flap look, which comes with it: put its markup inside. */
export const Club: Effect<{layout?: 'home'}>
/** A ready site: put its markup inside. */
export const Company: Effect<{layout?: 'home' | 'trip' | 'contact'}>
/** A ready site: put its markup inside. */
export const Desk: Effect<{layout?: 'tonight' | 'bookings' | 'settings'}>
/** A ready shop. `goods` holds the things of the product page; set it on the element. */
type Thing = {name: string, cost: number, photo: string, srcset?: string, position?: string, alt: string, line: string, kinds: [name: string, cost?: number, facts?: Record<string, string>][], facts: Record<string, string>}
export const Shop: Effect<{layout?: 'shop' | 'product'}, HTMLElement & {goods?: Record<string, Thing>}>
