import {registerFormEffect} from '../register-form.js'
import colors from '../../effects/sections/colors.css?inline'
import css from '../../effects/sections/club.css?inline'
// Everything the page uses, with the Flap look.
import '../flap.js'
import '../board.js'
import '../footer.js'
import './call-to-action.js'
import './faq.js'
import './features.js'
import './heroes.js'
import './pricing.js'

registerFormEffect('rdev-club', '', undefined, undefined, (colors + css).replaceAll('rdev-section', 'rdev-club'))
