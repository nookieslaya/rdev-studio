import {registerFormEffect} from './register-form.js'
import shared from '../effects/basics.css?inline'

export function registerBasic(name, css, connect) {
  const tag = 'rdev-' + name
  registerFormEffect(tag, (shared + css).replaceAll('rdev-basic', tag), connect)
}
