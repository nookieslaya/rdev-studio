import {registerFormEffect} from './register-form.js'
import {connectPart} from '../effects/parts.js'
import shared from '../effects/parts.css?inline'

// `native` finds the field that the element wraps. A changed attribute from the list starts the element again.
export function registerPart(tag, css, native, attributes, setup) {
  registerFormEffect(tag, shared.replaceAll('rdev-part', tag) + css, host => connectPart(host, native, attributes, setup))
}
