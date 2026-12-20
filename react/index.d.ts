import type {CSSProperties, ForwardRefExoticComponent, HTMLAttributes, RefAttributes} from 'react'

// React's own style type rejects CSS variables such as --rdev-accent.
type Style = CSSProperties & {[variable: `--${string}`]: string | number}
type Effect<Props, Node extends HTMLElement = HTMLElement> = ForwardRefExoticComponent<
  Omit<HTMLAttributes<HTMLElement>, 'style' | (keyof Props & 'onChange')> & {style?: Style} & Props & RefAttributes<Node>
>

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
