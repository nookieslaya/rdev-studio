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

// Keep auxiliary editors out of form validation and forward edits through the native field.
export function linkedField(type, attributes, build, assign) {
  return Base => class extends Base {
    get field() { return this.querySelector('input[type=' + type + ']') }
    get value() { return type === 'range' ? this.field.valueAsNumber : this.field.value.toLowerCase() }
    set value(value) {
      assign(this, this.field, value)
      this.refresh?.()
    }
    setup(on, id) {
      const field = this.field
      if (!field) {
        let dispose
        const children = new MutationObserver(() => {
          if (!this.field) return
          children.disconnect()
          dispose = this.setup(on, id)
        })
        children.observe(this, {childList:true})
        return () => { children.disconnect(); dispose?.() }
      }
      const editor = document.createElement('input')
      editor.setAttribute('form', '')
      editor.id = id
      const label = field.getAttribute('aria-label') || field.labels?.[0]?.textContent.trim() || field.name || type
      const emit = event => field.dispatchEvent(new Event(event, {bubbles:true}))
      const {paint, configure, dispose} = build(this, field, editor, label, on, emit)
      this.refresh = paint
      for (const event of ['input','change']) on(field, event, paint)
      // After a click, the form resets its fields only once this event is over.
      if (field.form) on(field.form, 'reset', () => setTimeout(() => this.refresh?.()))
      const update = () => {
        editor.disabled = field.disabled
        configure()
        paint()
      }
      const observer = new MutationObserver(update)
      observer.observe(this, {attributeFilter:attributes})
      observer.observe(field, {attributeFilter:['min','max','step','value','disabled']})
      update()
      return () => {
        observer.disconnect()
        this.refresh = null
        dispose()
      }
    }
  }
}

export function connectField(host) {
  return connectInterface(host, (_, on, reduced, setting, set, id) => host.setup(on, id))
}
