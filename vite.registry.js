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

const theme = {
  name:'riftroom', title:'Riftroom', type:'registry:file',
  files:[{path:'themes/riftroom.css', type:'registry:file', target:'themes/riftroom.css'}]
}
items.push(theme)

function adapter(name) {
  const component = componentName(name)
  const declaration = types.split(`export const ${component}: Effect<`)[1].split('>')[0]
  const bubble = ['bubble','split','sidebar','bento','hold','segment','tabs'].includes(name)
  const rotating = declaration.endsWith(', Rotating')
  const playable = /,\s*Playable$/.test(declaration)
  const squish = name === 'squish'
  const props = declaration.replace(/,\s*(RangeElement|ColorElement|Playable|Rotating|Squishable|WakeElement|SubmitElement|ToastElement|DialogElement)$/, '')
  const base = types.slice(0, types.indexOf('type Effect')).replace('ForwardRefExoticComponent, ', '').replace(', RefAttributes', '')
  const map = attributes[component]
  const extra = name === "range" || name === "color" ? component + "Element" : name === "toast" ? "ToastElement" : name === "dialog" ? "DialogElement" : name === "submit" ? "SubmitElement" : name === "wake" ? "WakeElement" : squish ? "Squishable" : rotating ? 'Rotating' : bubble ? component + 'Change' : playable ? 'Playable' : null
  const definition = extra ? types.split('\n').find(line => line.startsWith('type ' + extra + ' =')) : ''
  return `'use client'

import {createElement, forwardRef, useEffect${bubble ? ', useImperativeHandle, useRef' : ''}} from 'react'
${base}${definition}
type Props = Omit<HTMLAttributes<HTMLElement>, 'style'${bubble ? " | 'onChange'" : ''}> & {style?: Style} & ${props}

${map ? 'const attributes: (props: Props) => object = ' + map.toString() + '\n\n' : ''}export const ${component} = forwardRef<${name === "range" || name === "color" ? component + "Element" : name === "toast" ? "ToastElement" : name === "dialog" ? "DialogElement" : name === "submit" ? "SubmitElement" : name === "wake" ? "WakeElement" : squish ? "Squishable" : rotating ? 'Rotating' : playable ? 'Playable' : 'HTMLElement'}, Props>(
  function ${component}({children, className, ${bubble ? 'onChange, ' : ''}...props}, ref) {
    useEffect(() => {
      // @ts-ignore The bundled JavaScript registers the element as a side effect.
      void import('./element.js')
    }, [])
${bubble ? `    const host = useRef<HTMLElement>(null)
    useImperativeHandle(ref, () => host.current!, [])
    useEffect(() => {
      if (!onChange) return
      const node = host.current!
      const listener = ${name === 'tabs' ? '(event: Event) => { if (event.target === node) onChange(event as CustomEvent<{selected: number}>) }' : 'onChange as EventListener'}
      node.addEventListener('change', listener)
      return () => node.removeEventListener('change', listener)
    }, [onChange])
` : ''}    return createElement('rdev-${name}', {
      ...${map ? 'attributes(props)' : 'props'},
      class: className,
      ref${bubble ? ': host' : ''}
    }, children)
  }
)
`.replaceAll('onChange', name === 'hold' ? 'onConfirm' : 'onChange')
    .replaceAll("'change'", name === 'hold' ? "'confirm'" : "'change'")
}

async function source(item) {
  const {name, files} = item
  if (item === theme) return JSON.stringify({
    $schema:'https://ui.shadcn.com/schema/registry-item.json', ...theme,
    files:[{...files[0], content:readFileSync(files[0].path, 'utf8')}]
  }, null, 2)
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
