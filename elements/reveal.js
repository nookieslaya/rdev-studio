import {registerFormEffect} from './register-form.js'
import {connectReveal} from '../effects/reveal/reveal.js'
import css from '../effects/reveal/reveal.css?inline'

registerFormEffect('rdev-reveal', css, connectReveal)
