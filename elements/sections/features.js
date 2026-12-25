import {registerFormEffect} from '../register-form.js'
import {connectFeatures} from '../../effects/sections/features.js'
import colors from '../../effects/sections/colors.css?inline'
import shared from '../../effects/sections/section.css?inline'
import css from '../../effects/sections/features.css?inline'
// Everything the layouts use.
import '../avatar.js'
import '../button.js'
import '../chapters.js'
import '../drift.js'
import '../grid.js'
import '../label.js'
import '../segment.js'
import '../table.js'

registerFormEffect('rdev-features', '', connectFeatures, undefined, (colors + shared + css).replaceAll('rdev-section', 'rdev-features'))
