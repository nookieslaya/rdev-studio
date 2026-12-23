import {registerPart} from './register-part.js'
import {setup} from '../effects/command/command.js'
import css from '../effects/command/command.css?inline'

registerPart('rdev-command', css, 'dialog > div', ['placeholder', 'inline', 'shortcut', 'empty-label', 'back-label', 'move-label', 'run-label', 'close-label'], setup)
