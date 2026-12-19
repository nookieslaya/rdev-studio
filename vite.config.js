import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'

import {effects} from './site/catalog.js'
import {pages} from './vite.pages.js'

const items = Object.fromEntries(effects.filter(effect => effect.category !== 'templates' && effect.slug !== 'preset')
  .map(effect => [effect.slug, effect.title]))
function registryItem(id){
  const nativeForms = ['signature', 'check-trace', 'magnet', 'scale', 'field-note', 'receipt', 'file-drop'].includes(id)
  const paths = [`effects/${id}/${id}.css`]
  if (!['receipt', 'check-trace', 'halftone'].includes(id)) paths.push(`effects/${id}/${id}.js`)
  if (['raster', 'prism', 'slats'].includes(id)) paths.push('effects/photo-rect.js')
  if (nativeForms) paths.push('elements/register-form.js', `elements/${id}.js`)
  if (['flow', 'autoplay', 'glow', 'card-fan', 'seam', 'peel', 'aperture', 'lenticular', 'holo'].includes(id)) paths.push(`elements/${id}.js`)
  if (['bevel', 'press', 'halftone'].includes(id)) paths.push('elements/register-surface.js', `elements/${id}.js`)
  const files = paths.map(path => ({
    path, type:'registry:file', target:path,
    content:readFileSync(new URL(`./${path}`,import.meta.url),'utf8')
  }))
  return JSON.stringify({$schema:'https://ui.shadcn.com/schema/registry-item.json',name:id,type:'registry:item',title:items[id],files},null,2)
}
export default defineConfig({
  base:'/',
  build:{copyPublicDir:false},
  plugins:[pages(), {
    name:'fragment-registry',
    configureServer(server){
      for (const id of Object.keys(items)) server.middlewares.use('/r/'+id+'.json',(_req,res)=>{
        res.setHeader('Content-Type','application/json')
        res.end(registryItem(id))
      })
    },
    generateBundle(){
      for (const id of Object.keys(items)) this.emitFile({type:'asset',fileName:'r/'+id+'.json',source:registryItem(id)})
    }
  }]
})
