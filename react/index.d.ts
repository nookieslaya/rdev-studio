import type {CSSProperties, ForwardRefExoticComponent, HTMLAttributes, RefAttributes} from 'react'

// React's own style type rejects CSS variables such as --rdev-accent.
type Style = CSSProperties & {[variable: `--${string}`]: string | number}
type Effect<Props> = ForwardRefExoticComponent<
  Omit<HTMLAttributes<HTMLElement>, 'style'> & {style?: Style} & Props & RefAttributes<HTMLElement>
>

export const FragmentCard: Effect<{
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
export const Aperture: Effect<{duration?: number}>
export const Lenticular: Effect<{orientation?: 'auto' | 'horizontal' | 'vertical'}>
export const Bevel: Effect<object>
export const Press: Effect<object>
export const Halftone: Effect<object>
export const Holo: Effect<{
  pattern?: 'cosmos' | 'rainbow' | 'cracked'
  tilt?: number
  strength?: number
  area?: string
}>

// Every direct child is one card.
export const CardFan: Effect<{track?: 'self' | 'page', fit?: boolean}>
export const Glow: Effect<object>
export const Flow: Effect<{
  twist?: number
  wave?: number
  spread?: number
  angle?: number
  speed?: number
}>

// Wraps range inputs.
export const Autoplay: Effect<{label?: string}>
