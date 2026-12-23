import {registerPart} from './register-part.js'
import {setup} from '../effects/calendar/calendar.js'
import css from '../effects/calendar/calendar.css?inline'

registerPart('rdev-calendar', css, 'input', ['locale', 'count', 'presets', 'placeholder', 'no-past', 'sunday', 'field-label', 'back-label', 'next-label', 'hint-label'], setup)
