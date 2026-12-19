import {randomUUID} from 'node:crypto'
import {readdir, stat} from 'node:fs/promises'
import {basename, dirname, join, relative, sep} from 'node:path'
import {Readable} from 'node:stream'
import {setTimeout as wait} from 'node:timers/promises'
import {Client} from 'basic-ftp'
import pkg from '../package.json' with {type:'json'}
import {origin} from '../site/routes.js'

const [folder, flag, extra] = process.argv.slice(2)
const launch = flag === '--launch'
const checkOnly = flag === '--check'
const {FTP_HOST = '', FTP_TLS_NAME, FTP_PORT:port = '21', FTP_USER:user, FTP_PASSWORD:password,
  FTP_DIR:target = '/', SITE_URL} = process.env
// Hosting panels show the address as ftp://name/.
const host = FTP_HOST.trim().replace(/^ftps?:\/\//i, '').replace(/\/+$/, '')
const wordpress = /^(wp-config\.php|wp-content|wp-admin|wp-includes)$/i
let failure = 'Usage: node scripts/deploy.mjs <folder> [--launch | --check]'

function order(path) {
  if (path === 'index.html') return 4
  if (path === '.htaccess') return 3
  if (path === '404.html') return 2
  return path.endsWith('.html') ? 1 : 0
}

async function inventory() {
  const files = []
  const required = new Set(['index.html', '404.html', 'assets', 'sitemap.xml'])
  if (launch) required.add('.htaccess')
  else if (!checkOnly) console.log('Skipped root .htaccess to preserve panel password rules.')
  failure = 'Cannot read local release folder.'
  for (const entry of await readdir(folder, {recursive:true, withFileTypes:true})) {
    const local = join(entry.parentPath, entry.name)
    const path = relative(folder, local).split(sep).join('/')
    if (/[\r\n]/.test(path) || entry.isSymbolicLink() || wordpress.test(path) || /^default\.php$/i.test(path)) {
      failure = 'Refusing unsafe release contents.'
      throw new Error()
    }
    if (entry.isDirectory()) {
      if (path === 'assets') required.delete(path)
      continue
    }
    if (!entry.isFile() || path === 'assets' || (!launch && path === '.htaccess')) continue
    required.delete(path)
    files.push({path, local, size:(await stat(local)).size})
  }
  if (required.size) {
    failure = 'Missing required release entries: ' + [...required].join(', ')
    throw new Error()
  }
  return files.sort((a, b) => order(a.path) - order(b.path))
}

// Shared hosting sometimes does not answer. Refused logins and certificates are not retried.
async function connect() {
  for (let attempt = 1; ; attempt++) {
    const client = new Client()
    try {
      await client.access({host, port:+port, user, password, secure:true, secureOptions:{rejectUnauthorized:true, ...(FTP_TLS_NAME && {servername:FTP_TLS_NAME})}})
      return client
    } catch (error) {
      client.close()
      const temporary = !error.code || ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN'].includes(error.code)
      if (attempt === 4 || !temporary) throw error
      console.log('No answer from the FTP server, trying again.')
      await wait(attempt * 3000)
    }
  }
}

async function upload(files) {
  failure = 'Check FTP_HOST, FTP_PORT, FTP_USER, FTP_PASSWORD and FTP_DIR.'
  if (!host || !user || !password || !target || !Number.isInteger(+port) || +port < 1 || +port > 65535) throw new Error()
  failure = 'FTPS connection, certificate verification or login failed.'
  const client = await connect()
  try {
    await transfer(client, files)
  } finally {
    client.close()
  }
}

async function transfer(client, files) {
  await client.send('PROT P')
  failure = 'Cannot open or list FTP_DIR.'
  await client.cd(target)
  const root = await client.pwd()
  const entries = await client.list()
  if (entries.some(entry => wordpress.test(entry.name))) {
    failure = 'Refusing deployment: WordPress files found in FTP_DIR.'
    throw new Error()
  }

  if (checkOnly) return console.log('Connection, login and folder are fine. Nothing was changed.')
  await confirmTarget(client, entries)

  const directories = new Map([['.', entries]])
  let current = '.'
  let count = 0
  let bytes = 0
  for (const {path, local, size} of files) {
    const dir = dirname(path)
    const name = basename(path)
    failure = 'Cannot prepare remote directory for file ' + (count + 1)
    if (dir !== current) {
      await client.cd(root)
      if (directories.has(dir)) {
        if (dir !== '.') await client.cd(dir)
      } else {
        await client.ensureDir(dir)
        directories.set(dir, await client.list())
      }
      current = dir
    }
    const existing = directories.get(dir).find(entry => entry.name === name)
    if (existing && !existing.isFile) {
      failure = 'Refusing to overwrite a remote directory or link.'
      throw new Error()
    }
    // Hashed names never change their content. Rules such as .htaccess can.
    if (path.startsWith('assets/') && !name.startsWith('.') && existing?.size === size) continue
    const temp = '.deploy-' + randomUUID()
    try {
      failure = 'FTPS upload failed after ' + count + ' files.'
      await client.uploadFrom(local, temp)
      failure = 'FTPS rename failed after ' + count + ' files. Check rename-over-existing support.'
      await client.rename(temp, name)
    } catch (error) {
      await client.remove(temp).catch(() => {})
      throw error
    }
    count++
    bytes += size
  }
  console.log(`Uploaded ${count} files, ${bytes} bytes. Skipped ${files.length - count} unchanged assets.`)
  if (launch && entries.some(entry => entry.name === 'default.php' && entry.isFile)) {
    failure = 'Could not remove default.php.'
    await client.remove('default.php')
  }
}

// One small file shows whether the site really serves this folder.
async function confirmTarget(client, entries) {
  const name = 'deploy-' + randomUUID() + '.txt'
  const text = randomUUID()
  failure = 'Cannot write to FTP_DIR.'
  try {
    await client.uploadFrom(Readable.from([text]), name)
    if (!await check('/' + name, 200, text)) return
    if (!launch && !await check('/' + name, 401)) {
      console.log('The site asks for a password, so FTP_DIR could not be confirmed.')
      return
    }
  } finally {
    await client.remove(name).catch(() => {})
  }
  failure = 'FTP_DIR is not the folder this site is served from. No site files were uploaded.'
  if (entries.some(entry => entry.name === 'public_html' && entry.isDirectory)) failure += ' It holds public_html: try that folder.'
  throw new Error()
}

async function check(path, status, content) {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await wait(2000)
    try {
      const url = new URL(path, SITE_URL || origin)
      url.searchParams.set('deploy', randomUUID())
      const response = await fetch(url, {redirect:'manual', signal:AbortSignal.timeout(10000)})
      const body = await response.text()
      if (response.status === status && (!content || body.includes(content))) return
    } catch {
      // Retry transient network errors.
    }
  }
  return path + ' expected ' + status + (content ? ' with ' + content : '')
}

try {
  if (!folder || folder.startsWith('--') || (flag !== undefined && !launch && !checkOnly) || extra !== undefined) throw new Error()
  const files = await inventory()
  await upload(files)
  if (launch) {
    const results = await Promise.all([
      check('/', 200, pkg.version), check('/effects/flow/', 200),
      check('/missing-' + randomUUID() + '/', 404, 'Page not found'), check('/llms.txt', 200)
    ])
    const failed = results.filter(Boolean)
    if (failed.length) {
      failure = 'Launch checks failed:\n' + failed.join('\n')
      throw new Error()
    }
    console.log('All launch checks passed.')
  }
} catch (error) {
  // The code only: full messages may hold the account name.
  console.error(failure + (error.code ? ` (${error.code})` : ''))
  process.exitCode = 1
}
