export const FragmentCard = ({glow = true, lightning = true, paused, color, style, ...props}) => ({
  style: {'--fragment-color': color, ...style},
  ...props,
  'no-glow': glow ? undefined : '',
  'no-lightning': lightning ? undefined : '',
  paused: paused ? '' : undefined
})

export const Prism = ({spectrum = true, preview, ...props}) => ({
  ...props,
  'no-spectrum': spectrum ? undefined : '',
  preview: preview ? '' : undefined
})

export const Echo = ({leftColor, rightColor, style, ...props}) => ({
  ...props,
  style: {
    '--echo-left': leftColor,
    '--echo-right': rightColor,
    ...style
  }
})

export const Spotlight = ({radius, softness, color, ink, style, ...props}) => ({
  ...props,
  style: {
    '--spotlight-radius': radius == null ? undefined : `${radius}px`,
    '--spotlight-softness': softness == null ? undefined : `${softness}%`,
    '--spotlight-color': color,
    '--spotlight-ink': ink,
    ...style
  }
})

export const SelectMotion = ({duration, offset, style, ...props}) => ({
  ...props,
  style: {
    '--select-duration': duration == null ? undefined : `${duration}ms`,
    '--select-offset': offset == null ? undefined : `${-offset}px`,
    ...style
  }
})

export const Magnet = ({strength, style, ...props}) => ({
  ...props,
  style: {'--magnet-strength': strength, ...style}
})

export const Aperture = ({color, style, ...props}) => ({
  ...props, style: {'--aperture-color': color, ...style}
})

export const Bevel = ({color, style, ...props}) => ({
  ...props, style: {'--bevel-color': color, ...style}
})

export const Holo = ({strength, area, image, style, ...props}) => ({
  ...props,
  style: {
    '--holo-strength': strength,
    '--holo-area': area,
    '--holo-image': image,
    ...style
  }
})

export const CardFan = ({fit, ...props}) => ({
  ...props,
  fit: fit ? '' : undefined
})

export const Dots = ({from, to, style, ...props}) => ({
  ...props,
  style: {'--dots-from': from, '--dots-to': to, ...style}
})

export const Aurora = ({from, to, style, ...props}) => ({
  ...props,
  style: {'--aurora-from': from, '--aurora-to': to, ...style}
})

export const Cipher = ({color, style, ...props}) => ({
  ...props,
  style: {'--cipher-color': color, ...style}
})

// Every element has a read-only `prefix` property, and React 19 would try to set it.
export const Counter = ({prefix, ...props}) => ({
  ...props,
  'data-prefix': prefix
})
