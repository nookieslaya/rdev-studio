import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'

export default defineConfig({
  plugins:[{
    name:'riftroom',
    generateBundle() {
      const fileName = 'themes/riftroom.css'
      this.emitFile({type:'asset', fileName, source:readFileSync(fileName)})
    }
  }],
  publicDir: false,
  build: {
    outDir: 'lib',
    lib: {
      entry: {'flap':'elements/flap.js', 'fluid':'elements/fluid.js', 'beams':'elements/beams.js', 'badge':'elements/badge.js', 'arc':'elements/arc.js', 'rotor':'elements/rotor.js', 'canopy':'elements/canopy.js', 'spill':'elements/spill.js', 'reveal':'elements/reveal.js', 'pointer':'elements/pointer.js', 'tug':'elements/tug.js', 'glimpse':'elements/glimpse.js', 'trail':'elements/trail.js', 'peek':'elements/peek.js', 'wake':'elements/wake.js', 'toss':'elements/toss.js', 'roll':'elements/roll.js', 'shine':'elements/shine.js', 'press-button':'elements/press-button.js', 'burst':'elements/burst.js', 'tabs':'elements/tabs.js', 'menu':'elements/menu.js', 'drawer':'elements/drawer.js', 'dialog':'elements/dialog.js', 'tooltip':'elements/tooltip.js', 'toast':'elements/toast.js', 'color':'elements/color.js', 'combobox':'elements/combobox.js', 'calendar':'elements/calendar.js', 'command':'elements/command.js', 'passcode':'elements/passcode.js', 'stepper':'elements/stepper.js', 'tags':'elements/tags.js', 'chart':'elements/chart.js', 'header':'elements/header.js', 'footer':'elements/footer.js', 'grid':'elements/grid.js', 'carousel':'elements/carousel.js', 'table':'elements/table.js', 'breadcrumbs':'elements/breadcrumbs.js', 'pagination':'elements/pagination.js', 'skeleton':'elements/skeleton.js', 'empty':'elements/empty.js', 'button':'elements/button.js', 'field':'elements/field.js', 'choice':'elements/choice.js', 'card':'elements/card.js', 'label':'elements/label.js', 'alert':'elements/alert.js', 'avatar':'elements/avatar.js', 'range':'elements/range.js', 'switch':'elements/switch.js', 'progress':'elements/progress.js', 'transition':'elements/transition.js', 'hold':'elements/hold.js', 'submit':'elements/submit.js', 'segment':'elements/segment.js', 'morph':'elements/morph.js', 'trace':'elements/trace.js', 'roam':'elements/roam.js', 'sideways':'elements/sideways.js', 'sidebar':'elements/sidebar.js', 'bento':'elements/bento.js', 'chapters':'elements/chapters.js', 'expand':'elements/expand.js', 'curtain':'elements/curtain.js', 'squish':'elements/squish.js', 'pile':'elements/pile.js', 'split':'elements/split.js', 'fold':'elements/fold.js', 'drift':'elements/drift.js', 'bubble':'elements/bubble.js', 'contour':'elements/contour.js', 'warp':'elements/warp.js', 'swell':'elements/swell.js', 'ticker':'elements/ticker.js', 'dock':'elements/dock.js', 'orbit':'elements/orbit.js', 'dots':'elements/dots.js', 'aurora':'elements/aurora.js', 'assemble':'elements/assemble.js', 'cipher':'elements/cipher.js', 'counter':'elements/counter.js', 'stack':'elements/stack.js', 'flow':'elements/flow.js', 'autoplay':'elements/autoplay.js', 'glow':'elements/glow.js', 'card-fan':'elements/card-fan.js', 'holo':'elements/holo.js', 'signature':'elements/signature.js', 'check-trace':'elements/check-trace.js', 'field-note':'elements/field-note.js', 'receipt':'elements/receipt.js', 'file-drop':'elements/file-drop.js', 'bevel':'elements/bevel.js', 'press':'elements/press.js', 'halftone':'elements/halftone.js', 'lenticular':'elements/lenticular.js', 'aperture':'elements/aperture.js', 'peel':'elements/peel.js', 'seam':'elements/seam.js', 'scale':'elements/scale.js', 'magnet':'elements/magnet.js', 'select-motion':'elements/select-motion.js', index: 'elements/index.js', fragment: 'elements/fragment.js', spotlight: 'elements/spotlight.js', raster: 'elements/raster.js', diorama: 'elements/diorama.js', prism: 'elements/prism.js', slats: 'elements/slats.js', echo: 'elements/echo.js', ripple: 'elements/ripple.js'},
      formats: ['es'],
      fileName: (_, name) => name + '.js'
    }
  }
})
