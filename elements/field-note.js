import {registerFormEffect} from './register-form.js'
import {connectFieldNote} from '../effects/field-note/field-note.js'
import css from '../effects/field-note/field-note.css?inline'

registerFormEffect('rdev-field-note', css, connectFieldNote)
