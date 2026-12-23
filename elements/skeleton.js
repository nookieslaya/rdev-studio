import {registerBasic} from './register-basic.js'
import {connectSkeleton} from '../effects/skeleton/skeleton.js'
import css from '../effects/skeleton/skeleton.css?inline'

registerBasic('skeleton', css, connectSkeleton)
