import {mkdir, writeFile} from 'node:fs/promises'
import {chromium} from '@playwright/test'
import {effects} from '../site/catalog.js'
import {mountEffect} from '../site/mount.js'
import {homeUrl, galleryUrl} from '../site/routes.js'

// Names after the address limit the work to those pictures.
const [, , address, ...only] = process.argv
const wanted = name => !only.length || only.includes(name)
const base = new URL(address)
const output = new URL('../public/og/', import.meta.url)
await mkdir(output, {recursive:true})
const browser = await chromium.launch()
try {
  let page = await browser.newPage({viewport:{width:1200, height:630}, reducedMotion:'no-preference'})
  async function open(path) {
    await page.goto(new URL(path, base).href)
    await page.waitForSelector('main:not([hidden])')
    await page.addStyleTag({content:`
      body { background:#fff6fb; margin:0 }
      .dial { display:none !important }
      .opening { height:520px !important; min-height:0 !important }
      body > header { display:none !important }
      #caption { position:fixed; inset:auto 0 0; z-index:9999; display:flex; align-items:center;
        justify-content:space-between; padding:24px 54px; background:#2b1036; color:white;
        font:650 52px/1.2 Onest }
      #caption span { font-size:34px; color:#ff8fb8 }
    `})
    await page.evaluate(() => {
      const caption = document.createElement('div')
      caption.id = 'caption'
      caption.innerHTML = '<strong></strong><span>rdev/studio</span>'
      document.body.append(caption)
    })
  }

  async function save(name, title, effect) {
    if (!wanted(name)) return
    await page.evaluate(async ({title, effect}) => {
      document.querySelector('#caption strong').textContent = title
      if (effect) {
        const stage = document.querySelector('.tile-stage')
        window.mountEffect(stage, effect)
        // The ground of the effect fills the whole picture.
        document.documentElement.style.background = document.body.style.background = getComputedStyle(stage).backgroundColor
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await document.fonts.ready
      await Promise.all([...document.images].filter(img => img.getClientRects().length).map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
    }, {title, effect})
    await page.waitForTimeout(700)
    let jpg
    for (let quality = 82; quality >= 2; quality -= 5) {
      jpg = await page.screenshot({type:'jpeg', quality})
      if (jpg.length < 120000) break
    }
    if (jpg.length >= 120000) throw new Error(`${name} exceeds the JPEG size limit`)
    await writeFile(new URL(name + '.jpg', output), jpg)
  }

  await open(homeUrl())
  await save('home', 'Interactive HTML effects')
  await open(galleryUrl())
  await page.waitForSelector('.tile-stage > *')
  await save('gallery', 'Effect gallery')

  await page.close()
  page = await browser.newPage({viewport:{width:600, height:315}, deviceScaleFactor:2, reducedMotion:'no-preference'})
  await open(galleryUrl())
  await page.waitForSelector('.tile-stage > *')
  await page.addStyleTag({content:`
    #caption { padding:12px 27px; font-size:26px }
    #caption span { font-size:17px }
  `})

  // Use the same tile renderer even against a production build.
  await page.addScriptTag({content:mountEffect.toString()})
  await page.evaluate(() => {
    const tile = document.createElement('article')
    tile.className = 'tile'
    tile.style.cssText = 'width:320px;margin:12px auto 0'
    tile.innerHTML = '<div class="tile-stage"></div>'
    document.body.replaceChildren(tile, document.querySelector('#caption'))
  })
  for (const effect of effects) await save(effect.slug, effect.title, effect)
} finally {
  await browser.close()
}
