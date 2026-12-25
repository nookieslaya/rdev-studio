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

export const Contour = ({line, accent, style, ...props}) => ({
  ...props,
  style: {
    '--contour-line': line,
    '--contour-accent': accent,
    ...style
  }
})

export const Warp = ({color, accent, style, ...props}) => ({
  ...props,
  style: {
    '--warp-color': color,
    '--warp-accent': accent,
    ...style
  }
})

export const Ticker = ({gap, fade, style, ...props}) => ({
  ...props,
  style: {
    '--ticker-gap': typeof gap === 'number' ? gap + 'px' : gap,
    '--ticker-fade': typeof fade === 'number' ? fade + '%' : fade,
    ...style
  }
})

export const Dock = ({item, itemRadius, itemSize, icon, iconSize, gap, bar, style, ...props}) => ({
  ...props,
  style: {
    '--dock-item': item,
    '--dock-item-radius': typeof itemRadius === 'number' ? itemRadius + '%' : itemRadius,
    '--dock-item-size': typeof itemSize === 'number' ? itemSize + 'px' : itemSize,
    '--dock-icon': icon,
    '--dock-icon-size': typeof iconSize === 'number' ? iconSize + '%' : iconSize,
    '--dock-gap': typeof gap === 'number' ? gap + 'px' : gap,
    '--dock-bar': bar,
    ...style
  }
})

export const Orbit = ({color, width, style, ...props}) => ({
  ...props,
  style: {
    '--orbit-color': color,
    '--orbit-width': typeof width === 'number' ? width + 'px' : width,
    ...style
  }
})

export const Fluid = ({from, to, ground, style, ...props}) => ({
  ...props,
  style: {
    '--fluid-from': from,
    '--fluid-to': to,
    '--fluid-ground': ground,
    ...style
  }
})

export const Beams = ({color, accent, style, ...props}) => ({
  ...props,
  style: {
    '--beams-color': color,
    '--beams-accent': accent,
    ...style
  }
})

export const Badge = ({strap, ink, strapText, style, ...props}) => ({
  ...props,
  'strap-text': strapText,
  style: {
    '--badge-strap': strap,
    '--badge-ink': ink,
    ...style
  }
})

export const Rotor = ({background, padding, style, ...props}) => ({
  ...props,
  style: {
    '--rotor-background': background,
    '--rotor-padding': typeof padding === 'number' ? padding + 'px' : padding,
    ...style
  }
})

export const Bubble = ({color, ink, background, style, ...props}) => ({
  ...props,
  style: {
    '--bubble-color': color,
    '--bubble-ink': ink,
    '--bubble-background': background,
    ...style
  }
})

export const Canopy = ({still, ...props}) => ({...props, still: still ? '' : undefined})

export const Spill = props => props

export const Reveal = props => props

export const Pile = props => props

export const Split = props => props

export const Fold = ({multiple, ...props}) => ({...props, multiple: multiple ? '' : undefined})

export const Drift = props => props

export const Sideways = props => props

export const Sidebar = ({rail, openLabel, closeLabel, collapseLabel, expandLabel, ...props}) => ({...props, rail: rail ? '' : undefined, 'open-label': openLabel, 'close-label': closeLabel, 'collapse-label': collapseLabel, 'expand-label': expandLabel})

export const Bento = props => props

export const Chapters = props => props

export const Expand = props => props

export const Curtain = props => props

export const Squish = ({mix, still, ...props}) => ({...props, mix: mix ? '' : undefined, still: still ? '' : undefined})

export const Pointer = props => props

export const Tug = ({maxPull, ...props}) => ({...props, 'max-pull': maxPull})

export const Glimpse = props => props

export const Trail = props => props

export const Peek = props => props

export const Wake = props => props

export const Toss = props => props

export const Roam = props => props

// clearLabel becomes clear-label, and true flags become empty attributes.
export const words = props => Object.fromEntries(Object.entries(props).map(([key, value]) => [/^\w+Label$|^noPast$/.test(key) ? key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()) : key, value]))
export const flag = value => value ? '' : undefined

export const Combobox = words

export const Calendar = ({noPast, sunday, ...props}) => words({...props, noPast: flag(noPast), sunday: flag(sunday)})

export const Command = ({inline, ...props}) => words({...props, inline: flag(inline)})

export const Passcode = ({letters, ...props}) => ({...props, letters: flag(letters)})

export const Stepper = words

export const Tags = words

export const Header = ({sticky, ...props}) => ({...words(props), sticky: flag(sticky)})
export const Footer = ({quiet, ...props}) => ({...props, quiet: flag(quiet)})
export const Carousel = words
export const Table = ({sortable, stack, ...props}) => ({...words(props), sortable: flag(sortable), stack: flag(stack)})
export const Breadcrumbs = words
export const Pagination = words
export const Chart = words
export const Board = ({play, ...props}) => ({...props, play: flag(play)})
export const Skeleton = ({loading, ...props}) => ({...words(props), loading: flag(loading)})
export const Button = ({icon, ...props}) => ({...props, icon: flag(icon)})

export const Choice = ({card, ...props}) => ({...props, card: flag(card)})

export const Color = ({popup, ...props}) => ({...props, popup: popup ? '' : undefined})
