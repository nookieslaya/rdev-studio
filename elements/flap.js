import {connectFlap} from '../effects/flap/flap.js'
import pieces from '../effects/flap/pieces.css?inline'
import css from '../effects/flap/flap.css?inline'

// Not an element: a look for the other ones. Loading it twice does no harm.
if (globalThis.document && !document.querySelector('style[data-flap-look]')) connectFlap(css, pieces)
