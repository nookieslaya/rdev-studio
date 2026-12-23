import {registerBasic} from './register-basic.js'
import {connectGrid} from '../effects/grid/grid.js'
import css from '../effects/grid/grid.css?inline'

registerBasic('grid', css, connectGrid)
