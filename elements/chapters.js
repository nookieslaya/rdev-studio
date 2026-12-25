import {registerFormEffect} from './register-form.js'
import {connectChapters} from '../effects/chapters/chapters.js'
import css from '../effects/chapters/chapters.css?inline'
import look from '../effects/chapters/look.css?inline'

registerFormEffect('rdev-chapters', css, connectChapters, undefined, look)
