import {registerBasic} from './register-basic.js'
import {connectTable} from '../effects/table/table.js'
import css from '../effects/table/table.css?inline'

registerBasic('table', css, connectTable)
