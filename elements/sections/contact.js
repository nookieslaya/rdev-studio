import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/contact.css?inline'
// Everything the layouts use.
import '../avatar.js'
import '../button.js'
import '../choice.js'
import '../field.js'

registerFormEffect('rdev-contact', '', undefined, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-contact'))
