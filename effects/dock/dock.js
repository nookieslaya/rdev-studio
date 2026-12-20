import { motion } from '../motion.js'

const sheets = new WeakMap()
const separator = 'hr,[role="separator"]'
function styleItems(host) {
  const root = host.getRootNode()
  if (sheets.get(root)?.isConnected) return
  const sheet = host.ownerDocument.createElement('style')
  sheet.textContent = `
    :where(rdev-dock > *){
      --_extra:0px;
      --_tile:calc(var(--dock-item-size,44px) + var(--_extra));
      --_share:tan(atan2(var(--dock-icon-size,60%),100%));
      box-sizing:border-box;flex:none;display:grid;place-items:center;
      grid-template:100% / 100%;width:var(--_tile);height:var(--_tile);
      margin:calc(-1 * var(--_extra)) calc(-.5 * var(--_extra)) 0;
      padding:0;border:0;border-radius:var(--dock-item-radius,26%);
      background:var(--dock-item,#3979ee);color:var(--dock-icon,inherit);
      font-size:calc(var(--_tile) * var(--_share));line-height:1;
      text-decoration:none;transform-origin:center bottom;object-fit:contain;
    }
    :where(rdev-dock > img,rdev-dock > svg){
      padding:calc(var(--_tile) * (1 - var(--_share)) / 2)
    }
    :where(rdev-dock > * :is(svg,img)){
      display:block;width:var(--dock-icon-size,60%);height:var(--dock-icon-size,60%);
      object-fit:contain;min-width:0;min-height:0
    }
    :where(rdev-dock > :is(${separator})){
      width:1px;height:calc(var(--dock-item-size,44px) * .75);
      align-self:center;background:#8888;pointer-events:none
    }`
  ;(root.head ?? root).append(sheet)
  sheets.set(root, sheet)
}

export function connectDock(host) {
  styleItems(host)
  const root = host.shadowRoot,
    bar = root.querySelector('i'),
    label = root.querySelector('span')
  const row = root.querySelector('div')
  const parent = host.parentElement || host.getRootNode().host || host
  return motion(
    host,
    { attributeFilter: ['size', 'reach'], childList: true },
    ({ signal, wake, num, reduced }) => {
      let items = [],
        zoom = 1,
        left,
        right,
        origin,
        height,
        reach
      let pointer = 0,
        inside = false,
        focus,
        shown,
        opacity = 0
      function reset() {
        for (const i of items) {
          i.el.style.transform = i.transform
          i.el.style.willChange = i.hint
          i.el.style.removeProperty('--_extra')
          if (i.sep) i.el.toggleAttribute('inert', i.inert)
        }
        row.style.removeProperty('zoom')
        bar.removeAttribute('style')
        label.style.opacity = 0
        shown = null
        opacity = 0
      }
      function resize() {
        const size = num('size', 72, 1)
        reach = num('reach', 200, 1)
        for (const { el } of items) {
          el.style.removeProperty('--_extra')
          el.style.transform = 'none'
        }
        row.style.zoom = 1
        const bounds = parent.getBoundingClientRect()
        const natural = row.getBoundingClientRect().width
        zoom = natural > bounds.width && bounds.width > 0 ? bounds.width / natural : 1
        row.style.zoom = zoom
        const box = host.getBoundingClientRect()
        origin = box.left
        height = box.height
        left = Math.max(0, origin - bounds.left)
        right = Math.max(0, bounds.right - box.right)
        for (const i of items) {
          const rect = i.el.getBoundingClientRect()
          i.w = rect.width
          i.start = rect.left - origin
          i.center = i.start + i.w / 2
          i.extra = i.sep ? 0 : Math.max(0, size * zoom - i.w)
        }
        // Rasterize at maximum resolution and only scale down.
        for (const i of items) if (i.extra) i.el.style.setProperty('--_extra', i.extra / zoom + 'px')
        draw(0)
      }
      function setup() {
        reset()
        items = Array.from(host.children, (el) => {
          const sep = el.matches(separator),
            inert = el.hasAttribute('inert')
          if (sep) el.setAttribute('inert', '')
          return {
            el,
            sep,
            inert,
            grow: 0,
            stage: 0,
            transform: el.style.transform,
            hint: el.style.willChange,
          }
        })
        resize()
      }
      const observer = new ResizeObserver(() => {
        resize()
        wake()
      })
      if (parent !== host) observer.observe(parent)
      signal.addEventListener('abort', () => {
        observer.disconnect()
        reset()
      })
      function point(e) {
        if (e.pointerType === 'touch') return
        pointer = e.clientX
        inside = true
        focus = null
        wake()
      }
      function leave() {
        inside = false
        wake()
      }
      host.addEventListener('pointerenter', point, { signal })
      host.addEventListener('pointermove', point, { signal })
      host.addEventListener('pointerleave', leave, { signal })
      host.addEventListener('pointercancel', leave, { signal })
      host.addEventListener(
        'focusin',
        (e) => {
          if (e.target.matches(':focus-visible')) {
            focus = e.target
            wake()
          }
        },
        { signal },
      )
      host.addEventListener(
        'focusout',
        () => {
          focus = null
          wake()
        },
        { signal },
      )
      host.addEventListener(
        'keydown',
        (e) => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
          const list = items
            .filter((i) => !i.sep && !i.el.disabled && !i.el.inert && i.el.tabIndex >= 0)
            .map((i) => i.el)
          if (!list.length) return
          e.preventDefault()
          list[
            (list.indexOf(e.target) + list.length + (e.key === 'ArrowLeft' ? -1 : 1)) % list.length
          ].focus()
        },
        { signal },
      )

      function draw(dt) {
        const active = focus && items.find((i) => !i.sep && i.el.contains(focus))
        const x = active?.center ?? (inside ? pointer - origin : null)
        const still = reduced()
        // Exact update for two cascaded filters with 12 and 65 ms time constants.
        const fast = Math.exp(-dt / 12),
          slow = Math.exp(-dt / 65)
        let total = 0,
          moving = false
        for (const i of items) {
          const d = still || x === null ? 1 : Math.min(1, Math.abs(i.center - x) / reach)
          const target = i.extra * (0.5 + 0.5 * Math.cos(Math.PI * d))
          // Discard momentum pointing away from a new target.
          if ((i.stage - i.grow) * (target - i.stage) < 0) i.stage = i.grow
          const delta = i.stage - target
          i.stage = target + delta * fast
          i.grow = target + (i.grow - target) * slow + (delta * (slow - fast) * 12) / 53
          if (still || Math.abs(i.grow - target) < 0.01) i.stage = i.grow = target
          else moving = true
          total += i.grow
        }
        const factor = total ? Math.min(1, (left + right) / total) : 1
        const width = total * factor
        let shift = -Math.max(width - right, Math.min(left, width / 2))
        bar.style.left = shift + 'px'
        let nearest,
          distance = Infinity
        for (const i of items) {
          const grow = i.grow * factor,
            dx = shift + grow / 2
          i.cx = i.center + dx
          i.h = i.w + grow
          const scale = i.sep ? 1 : i.h / (i.w + i.extra || 1)
          i.el.style.transform = 'translateX(' + dx / zoom + 'px) scale(' + scale + ')'
          i.el.style.willChange = moving ? 'transform' : i.hint
          const gap = Math.abs(i.cx - x) - i.h / 2
          if (!i.sep && gap < distance) {
            nearest = i
            distance = gap
          }
          shift += grow
        }
        bar.style.right = -shift + 'px'

        const item = active || (inside && nearest),
          el = item?.el
        const title = el && (el.getAttribute('aria-label') || el.title || el.alt)
        const next = title ? item : null
        if (still || !opacity) shown = next
        if (still) opacity = Number(!!next)
        else if (next && shown === next) opacity = Math.min(1, opacity + dt / 140)
        else opacity = Math.max(0, opacity - dt / (next ? 50 : 140))
        if (!opacity) shown = next
        if (shown) {
          if (shown === next && label.textContent !== title) label.textContent = title
          const y = height - 8 * zoom - shown.h - 8 + 4 * (1 - opacity)
          label.style.transform = 'translate(calc(' + shown.cx + 'px - 50%),' + y + 'px)'
        }
        label.style.opacity = opacity
        return moving || opacity !== Number(!!next) || shown !== next
      }
      return {
        setup,
        resize,
        draw,
        finish() {
          draw(0)
        },
      }
    },
  )
}
