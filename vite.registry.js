import {readFileSync} from 'node:fs'
import {build} from 'vite'
import {effects} from './site/catalog.js'
import {origin, effectUrl} from './site/routes.js'
import {componentName} from './site/example.js'
import * as attributes from './react/attributes.js'

const {version} = JSON.parse(readFileSync('package.json'))
const types = readFileSync('react/index.d.ts', 'utf8')
const type = 'registry:component'
const items = effects.filter(({slug}) => !['hero', 'preset'].includes(slug))
  .map(({slug:name, title, blurb:description}) => ({
    name, title, description, type, dependencies:[],
    files:['element.js', 'index.tsx'].map(file => {
      const path = `components/rdev/${name}/${file}`
      return {path, type, target:'@' + path}
    })
  }))

function adapter(name) {
  const component = componentName(name)
  const declaration = types.split(`export const ${component}: Effect<`)[1].split('>')[0]
  const playable = /,\s*Playable$/.test(declaration)
  const props = declaration.replace(/,\s*Playable$/, '')
  const base = types.slice(0, types.indexOf('type Effect')).replace('ForwardRefExoticComponent, ', '').replace(', RefAttributes', '')
  const map = attributes[component]
  return `'use client'

import {createElement, forwardRef, useEffect} from 'react'
${base}type Props = Omit<HTMLAttributes<HTMLElement>, 'style'> & {style?: Style} & ${props}
${playable ? types.match(/type Playable = .*/)[0] + '\n' : ''}
${map ? 'const attributes: (props: Props) => object = ' + map.toString() + '\n\n' : ''}export const ${component} = forwardRef<${playable ? 'Playable' : 'HTMLElement'}, Props>(
  function ${component}({children, className, ...props}, ref) {
    useEffect(() => {
      // @ts-ignore The bundled JavaScript registers the element as a side effect.
      void import('./element.js')
    }, [])
    return createElement('rdev-${name}', {
      ...${map ? 'attributes(props)' : 'props'},
      class: className,
      ref
    }, children)
  }
)
`
}

async function source(item) {
  const {name, files} = item
  const result = await build({
    configFile:false, publicDir:false, logLevel:'silent',
    build:{write:false, minify:false, lib:{entry:`elements/${name}.js`, formats:['es']}}
  })
  const {output} = Array.isArray(result) ? result[0] : result
  if (output.length !== 1 || output[0].type !== 'chunk') throw new Error(`Expected one module for ${name}`)
  // Vite includes the CSS query in source comments.
  const code = output[0].code.replace(/\.css\?inline$/gm, '.css')
  const header = `// ${name} v${version} · MIT · ${origin}${effectUrl(name)}\n`
  return JSON.stringify({
    $schema:'https://ui.shadcn.com/schema/registry-item.json', ...item,
    files:[{...files[0], content:header + code}, {...files[1], content:adapter(name)}]
  }, null, 2)
}

export function registry() {
  const index = JSON.stringify({
    $schema:'https://ui.shadcn.com/schema/registry.json', name:'rdev-studio', homepage:origin, items
  }, null, 2)
  return {
    name:'rdev-registry',
    configureServer(server) {
      for (const item of [...items, {name:'registry'}]) {
        server.middlewares.use('/r/' + item.name + '.json', async (_req, res, next) => {
          try {
            res.setHeader('Content-Type', 'application/json')
            res.end(item.name === 'registry' ? index : await source(item))
          } catch (error) { next(error) }
        })
      }
    },
    async generateBundle() {
      this.emitFile({type:'asset', fileName:'r/registry.json', source:index})
      for (const item of items) {
        this.emitFile({type:'asset', fileName:'r/' + item.name + '.json', source:await source(item)})
      }
    }
  }
}
