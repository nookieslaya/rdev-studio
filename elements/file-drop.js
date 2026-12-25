import {registerFormEffect} from './register-form.js'
import {connectFileDrop} from '../effects/file-drop/file-drop.js'
import css from '../effects/file-drop/file-drop.css?inline'
import look from '../effects/file-drop/look.css?inline'

registerFormEffect('rdev-file-drop', css, connectFileDrop, undefined, look)
