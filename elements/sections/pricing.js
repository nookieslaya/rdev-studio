import {registerFormEffect} from '../register-form.js'
import {connectPricing} from '../../effects/sections/pricing.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/pricing.css?inline'
// Everything the three layouts use.
import '../button.js'
import '../choice.js'
import '../counter.js'
import '../range.js'
import '../segment.js'
import '../stepper.js'
import '../table.js'

registerFormEffect('rdev-pricing', '', connectPricing, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-pricing'))
