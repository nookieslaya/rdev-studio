import {defineConfig} from 'vite'
import {pages} from './vite.pages.js'
import {registry} from './vite.registry.js'

export default defineConfig({
  base:'/',
  build:{copyPublicDir:false, rolldownOptions:{input:['index.html','themes/riftroom/index.html','frame/index.html']}},
  plugins:[pages(), registry()]
})
