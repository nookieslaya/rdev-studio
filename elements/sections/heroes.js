import {registerFormEffect} from '../register-form.js'
import {connectHeroes} from '../../effects/sections/heroes.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/heroes.css?inline'
// Everything the layouts use.
import '../button.js'
import '../expand.js'
import '../reveal.js'
import '../swell.js'
import '../tabs.js'

registerFormEffect('rdev-heroes', '', connectHeroes, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-heroes'))
