// Steps of a release. `npm run release minor` runs the first two, the Deploy workflow the others:
// --ready       stops before anything changes when the changelog is empty
// (nothing)     moves "Unreleased" in the changelog and the version in the README
// --check TAG   stops when the tag and the files name different versions
// --notes       prints the changelog of this version
// --wait        waits until npm serves this version
import {readFileSync, writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'

const [step, tag] = process.argv.slice(2)
const {name, version} = JSON.parse(readFileSync('package.json'))
const changelog = readFileSync('CHANGELOG.md', 'utf8')
const section = title => changelog.split(/^## /m).find(part => part.startsWith(title + '\n'))?.slice(title.length).trim()
const stop = message => { console.error('::error::' + message); process.exit(1) }

if (step === '--ready') {
  if (!section('Unreleased')) stop('CHANGELOG.md has nothing under "Unreleased".')
} else if (!step) {
  writeFileSync('CHANGELOG.md', changelog.replace(/^## Unreleased$/m, '## ' + version))
  const readme = readFileSync('README.md', 'utf8')
  writeFileSync('README.md', readme.replace(/(@rdev-studio\/styles@)\d+\.\d+\.\d+/g, '$1' + version))
} else if (step === '--check') {
  if (tag !== 'v' + version) stop(`The tag ${tag} does not match version ${version} in package.json.`)
  if (!section(version)) stop(`CHANGELOG.md has no entries for ${version}.`)
  console.log('Releasing ' + version)
} else if (step === '--notes') {
  console.log(section(version))
} else if (step === '--wait') {
  for (let attempt = 0; attempt < 90; attempt++) {
    const response = await fetch(`https://registry.npmjs.org/${name}/${version}`, {signal:AbortSignal.timeout(10000)}).catch(() => {})
    if (response?.ok) { console.log(`npm serves ${version}`); process.exit() }
    await wait(10000)
  }
  stop(`npm does not serve ${version}. The site was not changed.`)
} else stop('Unknown step ' + step)
