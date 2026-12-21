import {version} from '../package.json'
import {assetUrls} from './project-stage.js'
import {installCommand} from './command.js'
import template from './riftroom-sheet.html?raw'
import icons from './riftroom-icons.html?raw'
import navigation from './riftroom-navigation.html?raw'
import layout from './riftroom-navigation.css?raw'

const sheet = icons + template.replace('<!-- navigation samples -->', assetUrls(navigation)
  .replaceAll('#studio', '#components').replaceAll('#help', '#components'))

const elements = [...new Set(Array.from(sheet.matchAll(/<rdev-([\w-]+)/g), match => match[1]))]
const cdn = `https://cdn.jsdelivr.net/npm/@rdev-studio/styles@${version}/lib`
const theme = "import '@rdev-studio/styles/themes/riftroom.css'"
const font = 'https://fonts.googleapis.com/css2?family=Funnel+Sans:wght@400..700&family=JetBrains+Mono:wght@400&display=swap'
const page = (imports) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Riftroom</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${font}">
${imports}
  <style>
    body { margin: 0; line-height: 1.5 }
    ${layout}
    body > section { padding: 4% }
    .panel { max-width: 580px; margin: auto; padding: clamp(12px,2vw,24px); border: 1px solid var(--rr-border); border-radius: 30px }
    .stack { display: grid; grid-template-columns: minmax(0,1fr); align-content: start; gap: 16px; min-width: 0 }
    .row, .line { display: flex; align-items: center; flex-wrap: wrap; gap: 10px }
    .line { justify-content: space-between }
    small { font: 13px "JetBrains Mono", monospace; text-transform: uppercase; letter-spacing: .06em; color: var(--rr-muted) }
    h2 { font-size: 30px; letter-spacing: -.055em; line-height: 1; font-weight: 550; margin: 0 }
    .chips { width: 24px; height: 24px; border-radius: 50%; background: var(--rr-highlight);
             box-shadow: -19px 0 var(--rr-accent), -38px 0 var(--rr-ink) }
    .rdev-skeleton + .rdev-skeleton { width: 60%; margin-top: 8px }
    rdev-segment { justify-self: start }
    rdev-switch { display: grid; align-items: center; min-height: 36px }
    @media (max-width: 480px) {
      .stack.rdev-card { padding: 16px }
      .rdev-button[data-size=sm] { padding-inline: 8px }
    }
  </style>
</head>
<body>
${sheet.trim()}
</body>
</html>`

export const files = {
  Terminal: installCommand,
  'HTML (CDN)': page([
    `  <link rel="stylesheet" href="${cdn}/themes/riftroom.css">`,
    ...elements.map(name => `  <script type="module" src="${cdn}/${name}.js"></script>`)
  ].join('\n')),
  'main.js': `// Load Funnel Sans in index.html or self-host it. Otherwise the theme uses system fonts.
// ${font}
${theme}
${elements.map(name => `import '@rdev-studio/styles/${name}'`).join('\n')}`,
  'index.html': page('  <script type="module" src="./main.js"></script>'),
  React: `${theme}
// Load Funnel Sans in index.html (see the HTML tab) or self-host it.
import { Shine, Spill, Switch, Segment, SelectMotion, Tabs, Menu } from '@rdev-studio/styles/react'

export default function Gallery() {
  return (
    <section data-rdev-theme="riftroom" data-rdev-mode="light" data-accent="Pine">
      <div className="rdev-card" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Shine><button type="button" className="rdev-button" data-kind="primary">Save</button></Shine>
          <Spill><button type="button" className="rdev-button" data-kind="secondary">Cancel</button></Spill>
        </div>
        <Tabs selected={0}>
          <div aria-label="Studio"><button>Projects</button><button>Clients</button></div>
          <p>Fire line</p><p>Atlas Journal</p>
        </Tabs>
        <Menu align="start">
          <button className="rdev-button" data-kind="secondary">Actions</button>
          <div hidden><button>View details</button><hr /><button data-danger>Archive</button></div>
        </Menu>
        <label className="rdev-field">Gallery name
          <input className="rdev-control" defaultValue="Fire line" />
        </label>
        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>Watermark previews
          <Switch><input type="checkbox" role="switch" defaultChecked /></Switch>
        </label>
        <Segment role="group" aria-label="Resolution" style={{ justifySelf: 'start' }}>
          <button type="button" className="rdev-button" aria-pressed="true" value="Original">Original</button>
          <button type="button" className="rdev-button" aria-pressed="false" value="Web">Web</button>
        </Segment>
        <label className="rdev-field">Format
          <SelectMotion>
            <select className="rdev-control" name="format">
              <option>JPEG</option>
              <option>TIFF</option>
            </select>
          </SelectMotion>
        </label>
      </div>
    </section>
  )
}`
}
