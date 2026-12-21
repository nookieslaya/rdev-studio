import {numberSetting} from './motion.js'

export function connectInterface(host, setup) {
  const life = new AbortController()
  const on = (target, event, fn, options) =>
    target.addEventListener(event, fn, {...options, signal: life.signal})
  const dispose = setup(host, on, matchMedia('(prefers-reduced-motion: reduce)'), numberSetting(host))
  return () => {
    life.abort()
    dispose?.()
  }
}
