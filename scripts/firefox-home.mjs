// macOS may refuse ~/Library/Application Support/Firefox, and Firefox then exits with
// "Could not find profile folder". Launch options that give it its own home there.
import {mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export function firefoxOptions() {
  if (process.platform !== 'darwin') return {}
  const home = join(tmpdir(), 'rdev-firefox-home')
  mkdirSync(home, {recursive: true})
  return {env: {...process.env, CFFIXED_USER_HOME: home}}
}
