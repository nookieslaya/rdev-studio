import {registerFormEffect} from './register-form.js'
import {connectFileDrop} from '../effects/file-drop/file-drop.js'
import css from '../effects/file-drop/file-drop.css?inline'

registerFormEffect('rdev-file-drop', css, connectFileDrop)
