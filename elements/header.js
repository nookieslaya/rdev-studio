import {registerBasic} from './register-basic.js'
import {connectHeader} from '../effects/header/header.js'
import css from '../effects/header/header.css?inline'

registerBasic('header', css, connectHeader)
