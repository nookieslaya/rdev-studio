import {defineConfig} from 'vite'
import {pages} from './vite.pages.js'
import {registry} from './vite.registry.js'

export default defineConfig({
  base:'/',
  build:{copyPublicDir:false},
  plugins:[pages(), registry()]
})
