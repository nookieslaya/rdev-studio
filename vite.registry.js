import {readFileSync} from 'node:fs'
import {build} from 'vite'
import {effects, isExample, retired} from './site/catalog.js'
import {origin, effectUrl} from './site/routes.js'
import {componentName} from './site/example.js'
import * as attributes from './react/attributes.js'

const {version} = JSON.parse(readFileSync('package.json'))
const types = readFileSync('react/index.d.ts', 'utf8')
const type = 'registry:component'
const items = [...effects.filter(effect => !isExample(effect)), ...Object.entries(retired).map(([slug, effect]) => ({slug, ...effect}))]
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

// Events that the adapter passes on: [prop, name of the event].
const events = {hold:['onConfirm', 'confirm'], command:['onRun', 'run'], passcode:['onComplete', 'complete'], table:['onSort', 'sort'], pagination:['onChange', 'change']}
for (const name of ['bubble', 'split', 'sidebar', 'bento', 'segment', 'tabs']) events[name] = ['onChange', 'change']

// The type of one component, with the types it names.
function typed(component) {
  const start = types.indexOf(`export const ${component}: Effect<`) + `export const ${component}: Effect<`.length
  const declaration = types.slice(start, types.indexOf('\n', types.indexOf('>', start))).replace(/>\s*$/, '')
  const split = declaration.match(/,\s*(\w+|HTMLElement & \{.*\})$/), node = split?.[1]
  const own = types.split('\n').filter(line => { const name = line.match(/^type (\w+) =/)?.[1]; return name && new RegExp(`\\b${name}\\b`).test(declaration) })
  return {props:node ? declaration.slice(0, split.index) : declaration, node:node ?? 'HTMLElement', own}
}

function adapter(name) {
  const component = componentName(name)
  const {props, node, own} = typed(component)
  const [prop, event] = events[name] ?? []
  const base = types.slice(0, types.indexOf('type Effect')).replace('ForwardRefExoticComponent, ', '').replace(', RefAttributes', '')
    // TypeScript allows this index signature once in a project, and each copied file would repeat it.
    .replace(/  \/\/ The shared colors[^\n]*\n  interface CSSProperties [^\n]*\n/, '')
  const map = attributes[component]?.toString()
  // Small helpers of react/attributes.js that this map calls.
  const helpers = map ? ['words', 'flag'].filter(helper => map.includes(helper + '(') || attributes[component] === attributes[helper]) : []
  const types_ = {words:'(props: Record<string, any>) => Record<string, any>', flag:'(value?: boolean) => string | undefined'}
  return `'use client'

import {createElement, forwardRef, useEffect${prop ? ', useImperativeHandle, useRef' : ''}} from 'react'
${base}${own.join('\n')}
type Props = Omit<HTMLAttributes<HTMLElement>, 'style'${prop === 'onChange' ? " | 'onChange'" : ''}> & {style?: Style} & ${props}

${helpers.map(helper => `const ${helper}: ${types_[helper]} = ${attributes[helper].toString()}\n\n`).join('')}${map ? 'const attributes: (props: Props) => object = ' + (attributes[component] === attributes.words ? 'words' : map) + '\n\n' : ''}export const ${component} = forwardRef<${node}, Props>(
  function ${component}({children, className, ${prop ? prop + ', ' : ''}...props}, ref) {
    useEffect(() => {
      // @ts-ignore The bundled JavaScript registers the element as a side effect.
      void import('./element.js')
    }, [])
${prop ? `    const host = useRef<${node}>(null)
    useImperativeHandle(ref, () => host.current!, [])
    useEffect(() => {
      if (!${prop}) return
      const node = host.current!
      const listener = ${name === 'tabs' ? '(event: Event) => { if (event.target === node) onChange(event as CustomEvent<{selected: number}>) }' : `${prop} as unknown as EventListener`}
      node.addEventListener('${event}', listener)
      return () => node.removeEventListener('${event}', listener)
    }, [${prop}])
` : ''}    return createElement('rdev-${name}', {
      ...${map ? 'attributes(props)' : 'props'},
      class: className,
      ref${prop ? ': host' : ''}
    }, children)
  }
)
`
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
