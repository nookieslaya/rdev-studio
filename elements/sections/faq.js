import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/faq.css?inline'
// Everything the layouts use.
import '../board.js'
import '../button.js'
import '../fold.js'
import '../grid.js'
import '../tabs.js'

registerFormEffect('rdev-faq', '', undefined, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-faq'))
