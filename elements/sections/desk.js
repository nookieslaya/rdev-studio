import {registerFormEffect} from '../register-form.js'
import {connectDesk} from '../../effects/sections/desk.js'
import colors from '../../effects/sections/colors.css?inline'
import css from '../../effects/sections/desk.css?inline'
// Everything the layouts use.
import '../alert.js'
import '../avatar.js'
import '../button.js'
import '../chart.js'
import '../choice.js'
import '../drawer.js'
import '../empty.js'
import '../field.js'
import '../label.js'
import '../range.js'
import '../segment.js'
import '../sidebar.js'
import '../table.js'
import '../toast.js'

// The type of a whole site is in its own file, so it stays weaker than the sections inside.
registerFormEffect('rdev-desk', '', connectDesk, undefined, (colors + css).replaceAll('rdev-section', 'rdev-desk'))
