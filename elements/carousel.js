import {registerBasic} from './register-basic.js'
import {connectCarousel} from '../effects/carousel/carousel.js'
import css from '../effects/carousel/carousel.css?inline'

registerBasic('carousel', css, connectCarousel)
