import {registerSurface} from './register-surface.js'
import {connectPress} from '../effects/press/press.js'
import css from '../effects/press/press.css?inline'

registerSurface('rdev-press', css, `<svg aria-hidden="true"><defs>
  <filter id="indent" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feFlood result="neutral" flood-color="#808080"/><feImage preserveAspectRatio="none"/>
    <feMerge result="offsets"><feMergeNode in="neutral"/><feMergeNode/></feMerge>
    <feDisplacementMap in="SourceGraphic" in2="offsets" xChannelSelector="R" yChannelSelector="G" scale="0"/>
  </filter></defs></svg>`, connectPress)
