'use client'

import {createElement, forwardRef, useEffect, useImperativeHandle, useRef} from 'react'
import * as attributes from './attributes.js'

// Register each element after hydration. The server emits the original children.
const register = {
  fluid: () => import('@rdev-studio/styles/fluid'),
  beams: () => import('@rdev-studio/styles/beams'),
  badge: () => import('@rdev-studio/styles/badge'),
  arc: () => import('@rdev-studio/styles/arc'),
  rotor: () => import('@rdev-studio/styles/rotor'),
  canopy: () => import('@rdev-studio/styles/canopy'),
  spill: () => import('@rdev-studio/styles/spill'),
  reveal: () => import('@rdev-studio/styles/reveal'),
  pointer: () => import('@rdev-studio/styles/pointer'),
  tug: () => import('@rdev-studio/styles/tug'),
  glimpse: () => import('@rdev-studio/styles/glimpse'),
  trail: () => import('@rdev-studio/styles/trail'),
  peek: () => import('@rdev-studio/styles/peek'),
  wake: () => import('@rdev-studio/styles/wake'),
  toss: () => import('@rdev-studio/styles/toss'),
  roll: () => import('@rdev-studio/styles/roll'),
  shine: () => import('@rdev-studio/styles/shine'),
  'press-button': () => import('@rdev-studio/styles/press-button'),
  burst: () => import('@rdev-studio/styles/burst'),
  tabs: () => import('@rdev-studio/styles/tabs'),
  board: () => import('@rdev-studio/styles/board'),
  menu: () => import('@rdev-studio/styles/menu'),
  pricing: () => import('@rdev-studio/styles/sections/pricing'),
  heroes: () => import('@rdev-studio/styles/sections/heroes'),
  features: () => import('@rdev-studio/styles/sections/features'),
  testimonials: () => import('@rdev-studio/styles/sections/testimonials'),
  galleries: () => import('@rdev-studio/styles/sections/galleries'),
  faq: () => import('@rdev-studio/styles/sections/faq'),
  contact: () => import('@rdev-studio/styles/sections/contact'),
  'call-to-action': () => import('@rdev-studio/styles/sections/call-to-action'),
  club: () => import('@rdev-studio/styles/sections/club'),
  company: () => import('@rdev-studio/styles/sections/company'),
  shop: () => import('@rdev-studio/styles/sections/shop'),
  desk: () => import('@rdev-studio/styles/sections/desk'),
  drawer: () => import('@rdev-studio/styles/drawer'),
  dialog: () => import('@rdev-studio/styles/dialog'),
  tooltip: () => import('@rdev-studio/styles/tooltip'),
  toast: () => import('@rdev-studio/styles/toast'),
  color: () => import('@rdev-studio/styles/color'),
  range: () => import('@rdev-studio/styles/range'),
  combobox: () => import('@rdev-studio/styles/combobox'),
  calendar: () => import('@rdev-studio/styles/calendar'),
  command: () => import('@rdev-studio/styles/command'),
  passcode: () => import('@rdev-studio/styles/passcode'),
  stepper: () => import('@rdev-studio/styles/stepper'),
  tags: () => import('@rdev-studio/styles/tags'),
  header: () => import('@rdev-studio/styles/header'),
  footer: () => import('@rdev-studio/styles/footer'),
  grid: () => import('@rdev-studio/styles/grid'),
  carousel: () => import('@rdev-studio/styles/carousel'),
  table: () => import('@rdev-studio/styles/table'),
  breadcrumbs: () => import('@rdev-studio/styles/breadcrumbs'),
  pagination: () => import('@rdev-studio/styles/pagination'),
  chart: () => import('@rdev-studio/styles/chart'),
  skeleton: () => import('@rdev-studio/styles/skeleton'),
  empty: () => import('@rdev-studio/styles/empty'),
  button: () => import('@rdev-studio/styles/button'),
  field: () => import('@rdev-studio/styles/field'),
  choice: () => import('@rdev-studio/styles/choice'),
  card: () => import('@rdev-studio/styles/card'),
  label: () => import('@rdev-studio/styles/label'),
  alert: () => import('@rdev-studio/styles/alert'),
  avatar: () => import('@rdev-studio/styles/avatar'),
  switch: () => import('@rdev-studio/styles/switch'),
  progress: () => import('@rdev-studio/styles/progress'),
  transition: () => import('@rdev-studio/styles/transition'),
  hold: () => import('@rdev-studio/styles/hold'),
  submit: () => import('@rdev-studio/styles/submit'),
  segment: () => import('@rdev-studio/styles/segment'),
  morph: () => import('@rdev-studio/styles/morph'),
  trace: () => import('@rdev-studio/styles/trace'),
  roam: () => import('@rdev-studio/styles/roam'),
  sideways: () => import('@rdev-studio/styles/sideways'),
  sidebar: () => import('@rdev-studio/styles/sidebar'),
  bento: () => import('@rdev-studio/styles/bento'),
  chapters: () => import('@rdev-studio/styles/chapters'),
  expand: () => import('@rdev-studio/styles/expand'),
  curtain: () => import('@rdev-studio/styles/curtain'),
  squish: () => import('@rdev-studio/styles/squish'),
  pile: () => import('@rdev-studio/styles/pile'),
  split: () => import('@rdev-studio/styles/split'),
  fold: () => import('@rdev-studio/styles/fold'),
  drift: () => import('@rdev-studio/styles/drift'),
  bubble: () => import('@rdev-studio/styles/bubble'),
  contour: () => import('@rdev-studio/styles/contour'),
  warp: () => import('@rdev-studio/styles/warp'),
  swell: () => import('@rdev-studio/styles/swell'),
  ticker: () => import('@rdev-studio/styles/ticker'),
  dock: () => import('@rdev-studio/styles/dock'),
  orbit: () => import('@rdev-studio/styles/orbit'),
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
  'preset': () => import('@rdev-studio/styles/preset'),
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

export const FragmentCard = effectComponent('fragment', attributes.FragmentCard)

export const Prism = effectComponent('prism', attributes.Prism)

export const Echo = effectComponent('echo', attributes.Echo)

export const Ripple = effectComponent('ripple')

export const Raster = effectComponent('raster')

export const Diorama = effectComponent('diorama')

export const Slats = effectComponent('slats')

export const Spotlight = effectComponent('spotlight', attributes.Spotlight)

export const SelectMotion = effectComponent('select-motion', attributes.SelectMotion)

export const Signature = effectComponent('signature')

export const CheckTrace = effectComponent('check-trace')

export const Magnet = effectComponent('magnet', attributes.Magnet)
export const Scale = effectComponent('scale')
export const FieldNote = effectComponent('field-note')
export const Receipt = effectComponent('receipt')
export const Preset = effectComponent('preset')
export const FileDrop = effectComponent('file-drop')
export const Seam = effectComponent('seam')
export const Peel = effectComponent('peel')
export const Aperture = effectComponent('aperture', attributes.Aperture)
export const Lenticular = effectComponent('lenticular')
export const Bevel = effectComponent('bevel', attributes.Bevel)
export const Press = effectComponent('press')
export const Halftone = effectComponent('halftone')

export const Holo = effectComponent('holo', attributes.Holo)

export const CardFan = effectComponent('card-fan', attributes.CardFan)
export const Glow = effectComponent('glow')
export const Flow = effectComponent('flow')
export const Autoplay = effectComponent('autoplay')

export const Dots = effectComponent('dots', attributes.Dots)

export const Aurora = effectComponent('aurora', attributes.Aurora)

export const Assemble = effectComponent('assemble')

export const Cipher = effectComponent('cipher', attributes.Cipher)

export const Counter = effectComponent('counter', attributes.Counter)

export const Stack = effectComponent('stack')
export const Contour = effectComponent('contour', attributes.Contour)
export const Warp = effectComponent('warp', attributes.Warp)
export const Swell = effectComponent('swell')
export const Ticker = effectComponent('ticker', attributes.Ticker)
export const Dock = effectComponent('dock', attributes.Dock)
export const Orbit = effectComponent('orbit', attributes.Orbit)
export const Fluid = effectComponent('fluid', attributes.Fluid)
export const Beams = effectComponent('beams', attributes.Beams)
export const Badge = effectComponent('badge', attributes.Badge)
export const Arc = effectComponent('arc')
export const Rotor = effectComponent('rotor', attributes.Rotor)
const BubbleElement = effectComponent('bubble', attributes.Bubble)

export const Bubble = forwardRef(function Bubble({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(BubbleElement, {...props, ref: host})
})

export const Canopy = effectComponent('canopy', attributes.Canopy)

export const Spill = effectComponent('spill', attributes.Spill)

export const Reveal = effectComponent('reveal', attributes.Reveal)

export const Pile = effectComponent('pile', attributes.Pile)

const SplitElement = effectComponent('split', attributes.Split)

export const Split = forwardRef(function Split({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(SplitElement, {...props, ref: host})
})


export const Fold = effectComponent('fold', attributes.Fold)

export const Drift = effectComponent('drift', attributes.Drift)

export const Sideways = effectComponent('sideways', attributes.Sideways)

const SidebarElement = effectComponent('sidebar', attributes.Sidebar)

export const Sidebar = forwardRef(function Sidebar({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(SidebarElement, {...props, ref: host})
})

const BentoElement = effectComponent('bento', attributes.Bento)

export const Bento = forwardRef(function Bento({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(BentoElement, {...props, ref: host})
})

export const Chapters = effectComponent('chapters', attributes.Chapters)

export const Expand = effectComponent('expand', attributes.Expand)

export const Curtain = effectComponent('curtain', attributes.Curtain)

export const Squish = effectComponent('squish', attributes.Squish)

export const Pointer = effectComponent('pointer', attributes.Pointer)

export const Tug = effectComponent('tug', attributes.Tug)

export const Glimpse = effectComponent('glimpse', attributes.Glimpse)

export const Trail = effectComponent('trail', attributes.Trail)

export const Peek = effectComponent('peek', attributes.Peek)

export const Wake = effectComponent('wake', attributes.Wake)

export const Toss = effectComponent('toss', attributes.Toss)

export const Roam = effectComponent('roam', attributes.Roam)

export const Roll = effectComponent('roll')

export const Shine = effectComponent('shine')

export const PressButton = effectComponent('press-button')

export const Burst = effectComponent('burst')

const TabsElement = effectComponent('tabs')

export const Tabs = forwardRef(function Tabs({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    const change = event => { if (event.target === node) onChange(event) }
    node.addEventListener('change', change)
    return () => node.removeEventListener('change', change)
  }, [onChange])
  return createElement(TabsElement, {...props, ref: host})
})
export const Menu = effectComponent('menu')
export const Drawer = effectComponent('drawer')
export const Dialog = effectComponent('dialog')
export const Tooltip = effectComponent('tooltip')
export const Toast = effectComponent('toast')
export const Color = effectComponent('color', attributes.Color)
export const Range = effectComponent('range')
export const Combobox = effectComponent('combobox', attributes.Combobox)
export const Calendar = effectComponent('calendar', attributes.Calendar)
export const Stepper = effectComponent('stepper', attributes.Stepper)
export const Tags = effectComponent('tags', attributes.Tags)
export const Header = effectComponent('header', attributes.Header)
export const Footer = effectComponent('footer', attributes.Footer)
export const Grid = effectComponent('grid')
export const Carousel = effectComponent('carousel', attributes.Carousel)
const TableElement = effectComponent('table', attributes.Table)

export const Table = forwardRef(function Table({onSort, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onSort) return
    const node = host.current
    node.addEventListener('sort', onSort)
    return () => node.removeEventListener('sort', onSort)
  }, [onSort])
  return createElement(TableElement, {...props, ref: host})
})

export const Breadcrumbs = effectComponent('breadcrumbs', attributes.Breadcrumbs)
const PaginationElement = effectComponent('pagination', attributes.Pagination)

export const Pagination = forwardRef(function Pagination({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(PaginationElement, {...props, ref: host})
})

export const Board = effectComponent('board', attributes.Board)
export const Chart = effectComponent('chart', attributes.Chart)
export const Skeleton = effectComponent('skeleton', attributes.Skeleton)
export const Empty = effectComponent('empty')
export const Button = effectComponent('button', attributes.Button)
export const Field = effectComponent('field')
export const Choice = effectComponent('choice', attributes.Choice)
export const Card = effectComponent('card')
export const Label = effectComponent('label')
export const Alert = effectComponent('alert')
export const Avatar = effectComponent('avatar')

const CommandElement = effectComponent('command', attributes.Command)

export const Command = forwardRef(function Command({onRun, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onRun) return
    const node = host.current
    node.addEventListener('run', onRun)
    return () => node.removeEventListener('run', onRun)
  }, [onRun])
  return createElement(CommandElement, {...props, ref: host})
})

const PasscodeElement = effectComponent('passcode', attributes.Passcode)

export const Passcode = forwardRef(function Passcode({onComplete, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onComplete) return
    const node = host.current
    node.addEventListener('complete', onComplete)
    return () => node.removeEventListener('complete', onComplete)
  }, [onComplete])
  return createElement(PasscodeElement, {...props, ref: host})
})
export const Switch = effectComponent('switch')
export const Progress = effectComponent('progress')
export const Transition = effectComponent('transition')
const HoldElement = effectComponent('hold')

export const Hold = forwardRef(function Hold({onConfirm, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onConfirm) return
    const node = host.current
    node.addEventListener('confirm', onConfirm)
    return () => node.removeEventListener('confirm', onConfirm)
  }, [onConfirm])
  return createElement(HoldElement, {...props, ref: host})
})

export const Submit = effectComponent('submit')

const SegmentElement = effectComponent('segment')

export const Segment = forwardRef(function Segment({onChange, ...props}, ref) {
  const host = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    if (!onChange) return
    const node = host.current
    node.addEventListener('change', onChange)
    return () => node.removeEventListener('change', onChange)
  }, [onChange])
  return createElement(SegmentElement, {...props, ref: host})
})

/** A ready section. */
export const Pricing = effectComponent('pricing')
export const Heroes = effectComponent('heroes')
export const Features = effectComponent('features')
export const Testimonials = effectComponent('testimonials')
export const Galleries = effectComponent('galleries')
export const Faq = effectComponent('faq')
export const Contact = effectComponent('contact')
export const CallToAction = effectComponent('call-to-action')
export const Club = effectComponent('club')
export const Company = effectComponent('company')
export const Shop = effectComponent('shop')
export const Desk = effectComponent('desk')

export const Morph = effectComponent('morph')

export const Trace = effectComponent('trace')
