import {registerFormEffect} from './register-form.js'
import {connectPile} from '../effects/pile/pile.js'
import css from '../effects/pile/pile.css?inline'
import look from '../effects/pile/look.css?inline'

registerFormEffect('rdev-pile', css, connectPile, undefined, look)
