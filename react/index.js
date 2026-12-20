'use client'

import {createElement, forwardRef, useEffect} from 'react'

// Register each element after hydration. The server emits the original children.
const register = {
  dots: () => import('@rdev-studio/styles/dots'),
  aurora: () => import('@rdev-studio/styles/aurora'),
  assemble: () => import('@rdev-studio/styles/assemble'),
  cipher: () => import('@rdev-studio/styles/cipher'),
  counter: () => import('@rdev-studio/styles/counter'),
  stack: () => import('@rdev-studio/styles/stack'),
  'flow': () => import('@rdev-studio/styles/flow'),
  'autoplay': () => import('@rdev-studio/styles/autoplay'),
  'glow': () => import('@rdev-studio/styles/glow'),
  'card-fan': () => import('@rdev-studio/styles/card-fan'),
  'holo': () => import('@rdev-studio/styles/holo'),
  'signature': () => import('@rdev-studio/styles/signature'),
  'check-trace': () => import('@rdev-studio/styles/check-trace'),
  'field-note': () => import('@rdev-studio/styles/field-note'),
  'receipt': () => import('@rdev-studio/styles/receipt'),
  'file-drop': () => import('@rdev-studio/styles/file-drop'),
  'bevel': () => import('@rdev-studio/styles/bevel'),
  'press': () => import('@rdev-studio/styles/press'),
  'halftone': () => import('@rdev-studio/styles/halftone'),
  'lenticular': () => import('@rdev-studio/styles/lenticular'),
  'aperture': () => import('@rdev-studio/styles/aperture'),
  'peel': () => import('@rdev-studio/styles/peel'),
  'seam': () => import('@rdev-studio/styles/seam'),
  'scale': () => import('@rdev-studio/styles/scale'),
  'magnet': () => import('@rdev-studio/styles/magnet'),

  fragment: () => import('@rdev-studio/styles/fragment'),
  spotlight: () => import('@rdev-studio/styles/spotlight'),
  'select-motion': () => import('@rdev-studio/styles/select-motion'),
  raster: () => import('@rdev-studio/styles/raster'),
  diorama: () => import('@rdev-studio/styles/diorama'),
  prism: () => import('@rdev-studio/styles/prism'),
  ripple: () => import('@rdev-studio/styles/ripple'),
  echo: () => import('@rdev-studio/styles/echo'),
  slats: () => import('@rdev-studio/styles/slats')
}

const effectComponent = (name, attributes = props => props) =>
  forwardRef(function Effect({children, className, ...props}, ref) {
    useEffect(() => { void register[name]() }, [])
    return createElement(`rdev-${name}`, {
      ...attributes(props),
      class: className,
      ref
    }, children)
  })

export const FragmentCard = effectComponent('fragment', ({glow = true, lightning = true, paused, color, style, ...props}) => ({
  style: {'--fragment-color': color, ...style},
  ...props,
  'no-glow': glow ? undefined : '',
  'no-lightning': lightning ? undefined : '',
  paused: paused ? '' : undefined
}))

export const Prism = effectComponent('prism', ({spectrum = true, preview, ...props}) => ({
  ...props,
  'no-spectrum': spectrum ? undefined : '',
  preview: preview ? '' : undefined
}))

export const Echo = effectComponent('echo', ({leftColor, rightColor, style, ...props}) => ({
  ...props,
  style: {
    '--echo-left': leftColor,
    '--echo-right': rightColor,
    ...style
  }
}))

export const Ripple = effectComponent('ripple')

export const Raster = effectComponent('raster')

export const Diorama = effectComponent('diorama')

export const Slats = effectComponent('slats')

export const Spotlight = effectComponent('spotlight', ({radius, softness, color, ink, style, ...props}) => ({
  ...props,
  style: {
    '--spotlight-radius': radius == null ? undefined : `${radius}px`,
    '--spotlight-softness': softness == null ? undefined : `${softness}%`,
    '--spotlight-color': color,
    '--spotlight-ink': ink,
    ...style
  }
}))

export const SelectMotion = effectComponent('select-motion', ({duration, offset, style, ...props}) => ({
  ...props,
  style: {
    '--select-duration': duration == null ? undefined : `${duration}ms`,
    '--select-offset': offset == null ? undefined : `${-offset}px`,
    ...style
  }
}))

export const Signature = effectComponent('signature')

export const CheckTrace = effectComponent('check-trace')

export const Magnet = effectComponent('magnet', ({strength, style, ...props}) => ({
  ...props,
  style: {'--magnet-strength': strength, ...style}
}))
export const Scale = effectComponent('scale')
export const FieldNote = effectComponent('field-note')
export const Receipt = effectComponent('receipt')
export const FileDrop = effectComponent('file-drop')
export const Seam = effectComponent('seam')
export const Peel = effectComponent('peel')
export const Aperture = effectComponent('aperture', ({color, style, ...props}) => ({
  ...props, style: {'--aperture-color': color, ...style}
}))
export const Lenticular = effectComponent('lenticular')
export const Bevel = effectComponent('bevel', ({color, style, ...props}) => ({
  ...props, style: {'--bevel-color': color, ...style}
}))
export const Press = effectComponent('press')
export const Halftone = effectComponent('halftone')

export const Holo = effectComponent('holo', ({strength, area, image, style, ...props}) => ({
  ...props,
  style: {
    '--holo-strength': strength,
    '--holo-area': area,
    '--holo-image': image,
    ...style
  }
}))

export const CardFan = effectComponent('card-fan', ({fit, ...props}) => ({
  ...props,
  fit: fit ? '' : undefined
}))
export const Glow = effectComponent('glow')
export const Flow = effectComponent('flow')
export const Autoplay = effectComponent('autoplay')

export const Dots = effectComponent('dots', ({from, to, style, ...props}) => ({
  ...props,
  style: {'--dots-from': from, '--dots-to': to, ...style}
}))

export const Aurora = effectComponent('aurora', ({from, to, style, ...props}) => ({
  ...props,
  style: {'--aurora-from': from, '--aurora-to': to, ...style}
}))

export const Assemble = effectComponent('assemble')

export const Cipher = effectComponent('cipher', ({color, style, ...props}) => ({
  ...props,
  style: {'--cipher-color': color, ...style}
}))

export const Counter = effectComponent('counter')

export const Stack = effectComponent('stack')
