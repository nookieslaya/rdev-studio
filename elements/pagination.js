import {registerBasic} from './register-basic.js'
import {connectPagination} from '../effects/pagination/pagination.js'
import css from '../effects/pagination/pagination.css?inline'

registerBasic('pagination', css, connectPagination)
