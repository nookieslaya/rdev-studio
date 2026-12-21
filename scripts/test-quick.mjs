// Quick check during work: Chromium only, and only the tests of the effects and test files that changed.
// Usage: npm run test:quick [-- slug ...]. Without changes or names it runs every test in Chromium.
import {execFileSync, spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'

const git = (...args) => execFileSync('git', args, {encoding: 'utf8'}).split('\n').filter(Boolean)
const changed = [...git('diff', '--name-only', 'HEAD'), ...git('ls-files', '--others', '--exclude-standard')]
const slugs = new Set(process.argv.slice(2))
const files = new Set()
if (!slugs.size) for (const file of changed) {
  const effect = file.match(/^(?:effects\/([\w-]+)\/|elements\/([\w-]+)\.js$)/)
  const name = effect?.[1] ?? effect?.[2]
  if (name && name !== 'index' && existsSync('effects/' + name)) slugs.add(name)
  else if (/^tests\/[\w-]+\.spec\.js$/.test(file)) files.add(file)
}
const args = ['playwright', 'test', '--project=chromium', ...files]
// Every test that names a changed effect, in any test file. Names are matched without case.
if (slugs.size) args.push(...(files.size ? [] : ['tests/']), '--grep', '\\b(?:' + [...slugs].join('|') + ')\\b')
console.log(slugs.size || files.size ? 'Checking ' + [...slugs, ...files].join(', ') : 'No changed effects found, checking everything in Chromium')
const {status} = spawnSync('npx', args, {stdio: 'inherit'})
process.exit(status ?? 1)
