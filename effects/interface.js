import {numberSetting} from './motion.js'

let serial = 0

export function connectInterface(host, setup) {
  const life = new AbortController()
  const on = (target, event, fn, options) =>
    target.addEventListener(event, fn, {...options, signal: life.signal})
  const restore = []
  function set(node, attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      const old = node.getAttribute(key)
      restore.push(() => old === null ? node.removeAttribute(key) : node.setAttribute(key, old))
      node.setAttribute(key, value)
    }
  }
  const dispose = setup(host, on, matchMedia('(prefers-reduced-motion: reduce)'), numberSetting(host), set, host.localName + "-" + ++serial)
  return () => {
    life.abort()
    dispose?.()
    restore.reverse().forEach(fn => fn())
  }
}
