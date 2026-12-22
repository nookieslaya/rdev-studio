let scene, pending, submit

export function rememberStage(stage, behavior) {
  scene = {stage, behavior, markup:stage.outerHTML, sheets:[...document.styleSheets]}
  // The stage is hidden while the Code tab is open, so keep its last visible size.
  new ResizeObserver(measure).observe(stage)
}

// Content settings edit the scene, so the exported copy gets the same edit.
export function editStage(edit) {
  if (!scene) return
  const template = document.createElement('template')
  template.innerHTML = scene.markup
  edit(template.content.firstElementChild)
  scene.markup = template.innerHTML
}

// How much larger the window is than the stage. A hidden stage keeps the last values.
function measure() {
  const {clientWidth:width, clientHeight:height} = scene.stage
  if (width && height) scene.ratio = {w:innerWidth / width, h:innerHeight / height}
}

function preload() {
  return pending ??= import('./project.js').then(module => {
    submit = module.openProject
    return submit
  })
}

// `code` returns the example to open, or null to export the whole preview.
export function openButton(effect, technology, code) {
  const button = Object.assign(document.createElement('button'), {
    className:'stackblitz', type:'button'
  })
  button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 4H3v13h13v-5M9 11l8-8m-6 0h6v6"/></svg><span></span>'
  button.refresh = () => {
    const label = `Open ${technology()} in StackBlitz`
    button.lastChild.textContent = label
    button.title = label + ' (opens in a new tab)'
    button.setAttribute('aria-label', button.title)
  }
  button.onpointerenter = button.onfocus = preload
  button.onclick = () => {
    const language = technology()
    const project = {...scene, code:code(language)}
    if (submit) return submit(effect, language, project)
    const target = 'example-' + Date.now()
    const tab = window.open('', target)
    if (!tab) return
    tab.opener = null
    // Keep the click's values even if loading takes a while.
    const stage = document.implementation.createHTMLDocument().importNode(scene.stage, true)
    stage.fanValues = scene.stage.fanValues
    const select = stage.querySelector('select')
    if (select) select.value = scene.stage.querySelector('select').value
    preload().then(open => open(effect, language, {...project, stage}, target)).catch(error => {
      tab.close()
      throw error
    })
  }
  return button
}
