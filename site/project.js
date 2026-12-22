import preset from '../examples/preset/behavior.js?raw'
import {library, version} from './cdn.js'
import {projectStage} from './project-stage.js'
import {projectCss} from './project-css.js'
import {markup} from './project-markup.js'

const sources = import.meta.glob('./demos/behaviors/*.js', {query:'?raw', import:'default', eager:true})

const page = title => `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
`
const starters = {
  HTML:{file:'index.html', dependencies:{}},
  React:{
    file:'src/Example.jsx',
    dependencies:{react:'19', 'react-dom':'19', '@vitejs/plugin-react':'5'},
    main:`import React from 'react'
import {createRoot} from 'react-dom/client'
import Example from './Example.jsx'

createRoot(document.getElementById('root')).render(<React.StrictMode><Example /></React.StrictMode>)
`,
    config:`import react from '@vitejs/plugin-react'

export default {plugins:[react()]}
`},
  Vue:{
    file:'src/Example.vue',
    dependencies:{vue:'3', '@vitejs/plugin-vue':'6'},
    main:`import {createApp} from 'vue'
import Example from './Example.vue'

createApp(Example).mount('#root')
`,
    config:`import vue from '@vitejs/plugin-vue'

// Vue has to know that rdev-* tags are custom elements.
export default {plugins:[vue({template:{compilerOptions:{isCustomElement:tag => tag.startsWith('rdev-')}}})]}
`},
  Svelte:{
    file:'src/Example.svelte',
    dependencies:{svelte:'5', '@sveltejs/vite-plugin-svelte':'6'},
    main:`import {mount} from 'svelte'
import Example from './Example.svelte'

mount(Example, {target:document.getElementById('root')})
`,
    config:`import {svelte} from '@sveltejs/vite-plugin-svelte'

export default {plugins:[svelte()]}
`}
}

// The project holds the code shown on the page plus the few files needed to run it.
function openExample({title, blurb}, technology, code, target) {
  const {file, main, config, ...starter} = starters[technology]
  const html = technology === 'HTML'
  const dependencies = {...starter.dependencies, vite:'7', '@rdev-studio/styles':version}
  const entry = technology === 'React' ? 'src/main.jsx' : 'src/main.js'
  const files = {
    ...(html ? {[file]:page(title) + '\n' + code + '\n'} : {
      [file]:code + '\n',
      [entry]:main,
      'index.html':page(title) + `<div id="root"></div>\n<script type="module" src="/${entry}"></script>\n`,
      'vite.config.js':config
    }),
    'package.json':JSON.stringify({private:true, type:'module', scripts:{dev:'vite'}, dependencies}, null, 2)
  }
  send({title, blurb, template:'node', files, dependencies, open:file, target})
}

export function openProject(effect, technology, scene, target = '_blank') {
  if (scene.code) return openExample(effect, technology, scene.code, target)
  const {slug, title, blurb} = effect
  const react = technology === 'React'
  const {root, tags} = projectStage(scene)
  const behavior = slug === 'preset'
    ? preset + '\nexport function connect(root) { return connectPreset(root.querySelector(".preset-form")) }'
    : sources[scene.behavior]
  const code = markup(root, tags, react, behavior)
  const css = projectCss(root, scene.sheets, scene.ratio)
  const cdn = library(tags.length > 1 || slug === 'preset' ? 'index' : slug)
  const dependencies = {react:'19', 'react-dom':'19', vite:'7', '@rdev-studio/styles':version}
  const files = react ? {
    'package.json':JSON.stringify({private:true, type:'module', scripts:{dev:'vite'}, dependencies}, null, 2),
    'index.html':page(title) + '<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>',
    'src/main.jsx':`import React from 'react'
import {createRoot} from 'react-dom/client'
import Example from './Example.jsx'
import './style.css'

createRoot(document.getElementById('root')).render(<React.StrictMode><Example /></React.StrictMode>)`,
    'src/Example.jsx':code,
    'src/style.css':css
  } : {
    // This kind of project opens fastest, but ignores styles and scripts linked in index.html.
    'index.html':code,
    'index.js':`import './style.css'
${behavior ? "import {connect} from './behavior.js'\n\nconnect(document.querySelector('.stage'))\n" : ''}
// On your own page, one line of HTML does the same:
// <script type="module" src="${cdn}"></script>
const script = document.createElement('script')
script.type = 'module'
script.src = '${cdn}'
document.head.append(script)
`,
    'style.css':css
  }

  if (behavior) files[react ? 'src/behavior.js' : 'behavior.js'] = behavior

  send({title, blurb, template:react ? 'node' : 'javascript', files, dependencies:react && dependencies, open:react ? 'src/Example.jsx' : 'index.html', target})
}

function send({title, blurb, template, files, dependencies, open, target}) {
  const form = Object.assign(document.createElement('form'), {
    hidden:true, method:'post', action:'https://stackblitz.com/run?file=' + encodeURIComponent(open), target, rel:target === '_blank' ? 'noopener' : ''
  })
  function add(name, value) {
    form.append(Object.assign(document.createElement('input'), {type:'hidden', name:'project' + name, value}))
  }
  add('[title]', title)
  add('[description]', blurb)
  add('[template]', template)
  if (dependencies) add('[dependencies]', JSON.stringify(dependencies))
  for (const [path, content] of Object.entries(files)) add(`[files][${path}]`, content)
  document.body.append(form)
  try { form.submit() } finally { form.remove() }
}

