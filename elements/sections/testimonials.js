import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/testimonials.css?inline'
// Everything the layouts use.
import '../avatar.js'
import '../card.js'
import '../carousel.js'
import '../tabs.js'

registerFormEffect('rdev-testimonials', '', undefined, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-testimonials'))
