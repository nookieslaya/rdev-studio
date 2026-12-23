import {registerPart} from './register-part.js'
import {setup} from '../effects/tags/tags.js'
import css from '../effects/tags/tags.css?inline'

registerPart('rdev-tags', css, 'input', ['max', 'ideas', 'placeholder', 'ideas-label', 'remove-label', 'removed-label', 'undo-label', 'same-label', 'full-label'], setup)
