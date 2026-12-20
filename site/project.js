import {version} from '../package.json'
import {projectStage} from './project-stage.js'
import {projectCss} from './project-css.js'
import {markup} from './project-markup.js'

const sources = import.meta.glob('./demos/behaviors/*.js', {query:'?raw', import:'default', eager:true})

export function openProject({slug, title, blurb}, technology, scene, target = '_blank') {
  const react = technology === 'React'
  const {root, tags} = projectStage(scene)
  const behavior = sources[scene.behavior]
  const code = markup(root, tags, react, behavior)
  const css = projectCss(root, scene.sheets, scene.ratio)
  const head = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
`
  const cdn = `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib/${tags.length > 1 ? 'index' : slug}.js`
  const dependencies = {react:'19', 'react-dom':'19', vite:'7', '@rdev-studio/styles':version}
  const files = react ? {
    'package.json':JSON.stringify({private:true, type:'module', scripts:{dev:'vite'}, dependencies}, null, 2),
    'index.html':head + '<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>',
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

  const form = Object.assign(document.createElement('form'), {
    hidden:true, method:'post', action:'https://stackblitz.com/run', target, rel:target === '_blank' ? 'noopener' : ''
  })
  function add(name, value) {
    form.append(Object.assign(document.createElement('input'), {type:'hidden', name:'project' + name, value}))
  }
  add('[title]', title)
  add('[description]', blurb)
  add('[template]', react ? 'node' : 'javascript')
  if (react) add('[dependencies]', JSON.stringify(dependencies))
  for (const [path, content] of Object.entries(files)) add(`[files][${path}]`, content)
  document.body.append(form)
  try { form.submit() } finally { form.remove() }
}

