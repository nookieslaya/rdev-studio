// Shared hosting may refuse some GitHub machines, so several start and the first one
// that gets an answer uploads. `reach.mjs` tests the server, `reach.mjs --pick` decides.
import {appendFileSync} from 'node:fs'
import {connect} from 'node:net'
import {setTimeout as wait} from 'node:timers/promises'

const {FTP_HOST = '', FTP_PORT = '21', MACHINE, MACHINES, ANSWER, GH_TOKEN, GITHUB_OUTPUT,
  GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT} = process.env
const output = line => GITHUB_OUTPUT && appendFileSync(GITHUB_OUTPUT, line + '\n')

function greeting() {
  const host = FTP_HOST.trim().replace(/^ftps?:\/\//i, '').replace(/\/+$/, '')
  return new Promise(done => {
    const socket = connect({host, port:+FTP_PORT})
    const end = answer => { clearTimeout(timer); socket.destroy(); done(answer) }
    const timer = setTimeout(end, 15000, false)
    socket.once('data', data => end(String(data).startsWith('220')))
    socket.once('error', () => end(false))
    socket.once('close', () => end(false))
  })
}

async function api(path) {
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/${path}`,
    {headers:{Authorization:'Bearer ' + GH_TOKEN, Accept:'application/vnd.github+json'}, signal:AbortSignal.timeout(10000)})
  if (!response.ok) throw new Error('GitHub answered ' + response.status)
  return response.json()
}

// What the machines before this one found: 'yes', 'no' or nothing yet.
async function earlier() {
  const {artifacts} = await api('artifacts?per_page=100')
  const names = new Set(artifacts.map(({name}) => name))
  const found = []
  let jobs
  for (let machine = 1; machine < +MACHINE; machine++) {
    const name = `machine-${GITHUB_RUN_ATTEMPT}-${machine}-`
    if (names.has(name + 'yes')) return ['yes']
    if (names.has(name + 'no')) { found.push('no'); continue }
    // After "Re-run failed jobs" the other machines stay finished and never answer.
    jobs ??= (await api('jobs?per_page=100')).jobs
    found.push(jobs.find(job => job.name === `deploy (${machine})`)?.status === 'completed' ? 'no' : undefined)
  }
  return found
}

async function pick() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (attempt) await wait(5000)
    const found = await earlier().catch(error => (console.log(error.message), [undefined]))
    if (found.includes('yes')) return console.log('Another machine uploads.')
    if (found.includes(undefined)) continue
    if (ANSWER === 'yes') {
      console.log('This machine uploads.')
      return output('use=true')
    }
    if (MACHINE !== MACHINES) return console.log('The FTP server does not answer here. The next machine tries.')
    console.log('::error::The FTP server answered none of the machines. Nothing was uploaded. Use "Re-run all jobs".')
    return process.exitCode = 1
  }
  // Never upload while another machine could still be doing it.
  console.log('::error::The other machines did not report in time.')
  process.exitCode = 1
}

if (process.argv[2] === '--pick') await pick()
else {
  const answer = await greeting() ? 'yes' : 'no'
  console.log('FTP server answers: ' + answer)
  output('answer=' + answer)
}
