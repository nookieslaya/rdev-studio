import {registerSurface} from './register-surface.js'
import {connectBevel} from '../effects/bevel/bevel.js'
import css from '../effects/bevel/bevel.css?inline'

registerSurface('rdev-bevel', css, '<div class="light" aria-hidden="true"><div class="rim"><img class="copy" alt=""></div></div>', connectBevel)
