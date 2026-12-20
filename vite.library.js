import {defineConfig} from 'vite'

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'lib',
    lib: {
      entry: {'fluid':'elements/fluid.js', 'beams':'elements/beams.js', 'badge':'elements/badge.js', 'arc':'elements/arc.js', 'rotor':'elements/rotor.js', 'canopy':'elements/canopy.js', 'spill':'elements/spill.js', 'reveal':'elements/reveal.js', 'sideways':'elements/sideways.js', 'sidebar':'elements/sidebar.js', 'bento':'elements/bento.js', 'chapters':'elements/chapters.js', 'expand':'elements/expand.js', 'curtain':'elements/curtain.js', 'squish':'elements/squish.js', 'pile':'elements/pile.js', 'split':'elements/split.js', 'fold':'elements/fold.js', 'drift':'elements/drift.js', 'bubble':'elements/bubble.js', 'contour':'elements/contour.js', 'warp':'elements/warp.js', 'swell':'elements/swell.js', 'ticker':'elements/ticker.js', 'dock':'elements/dock.js', 'orbit':'elements/orbit.js', 'dots':'elements/dots.js', 'aurora':'elements/aurora.js', 'assemble':'elements/assemble.js', 'cipher':'elements/cipher.js', 'counter':'elements/counter.js', 'stack':'elements/stack.js', 'flow':'elements/flow.js', 'autoplay':'elements/autoplay.js', 'glow':'elements/glow.js', 'card-fan':'elements/card-fan.js', 'holo':'elements/holo.js', 'signature':'elements/signature.js', 'check-trace':'elements/check-trace.js', 'field-note':'elements/field-note.js', 'receipt':'elements/receipt.js', 'file-drop':'elements/file-drop.js', 'bevel':'elements/bevel.js', 'press':'elements/press.js', 'halftone':'elements/halftone.js', 'lenticular':'elements/lenticular.js', 'aperture':'elements/aperture.js', 'peel':'elements/peel.js', 'seam':'elements/seam.js', 'scale':'elements/scale.js', 'magnet':'elements/magnet.js', 'select-motion':'elements/select-motion.js', index: 'elements/index.js', fragment: 'elements/fragment.js', spotlight: 'elements/spotlight.js', raster: 'elements/raster.js', diorama: 'elements/diorama.js', prism: 'elements/prism.js', slats: 'elements/slats.js', echo: 'elements/echo.js', ripple: 'elements/ripple.js'},
      formats: ['es'],
      fileName: (_, name) => name + '.js'
    }
  }
})
