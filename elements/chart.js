import {registerBasic} from './register-basic.js'
import {connectChart} from '../effects/chart/chart.js'
import css from '../effects/chart/chart.css?inline'

registerBasic('chart', css, connectChart)
