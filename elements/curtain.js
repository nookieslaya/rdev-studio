import {registerFormEffect} from './register-form.js'
import {connectCurtain} from '../effects/curtain/curtain.js'
import css from '../effects/curtain/curtain.css?inline'

registerFormEffect('rdev-curtain', css, connectCurtain)
