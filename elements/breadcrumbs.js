import {registerBasic} from './register-basic.js'
import {connectBreadcrumbs} from '../effects/breadcrumbs/breadcrumbs.js'
import css from '../effects/breadcrumbs/breadcrumbs.css?inline'

registerBasic('breadcrumbs', css, connectBreadcrumbs)
