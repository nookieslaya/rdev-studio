import {registerFormEffect} from '../register-form.js'
import {connectHeroes} from '../../effects/sections/heroes.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/heroes.css?inline'
// Everything the layouts use.
import '../board.js'
import '../button.js'
import '../card-fan.js'
import '../expand.js'
import '../holo.js'
import '../reveal.js'
import '../segment.js'
import '../swell.js'
import '../tabs.js'

registerFormEffect('rdev-heroes', '', connectHeroes, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-heroes'))
