import {registerFormEffect} from './register-form.js'
import {connectDrift} from '../effects/drift/drift.js'
import css from '../effects/drift/drift.css?inline'

registerFormEffect('rdev-drift', css, connectDrift)
