import {mkdir, writeFile} from 'node:fs/promises'
import {chromium} from '@playwright/test'
import {effects} from '../site/catalog.js'
import {mountEffect} from '../site/mount.js'
import {homeUrl, galleryUrl} from '../site/routes.js'

const base = new URL(process.argv[2])
const output = new URL('../public/og/', import.meta.url)
await mkdir(output, {recursive:true})
const browser = await chromium.launch()
try {
  let page = await browser.newPage({viewport:{width:1200, height:630}, reducedMotion:'no-preference'})
  async function open(path) {
    await page.goto(new URL(path, base).href)
    await page.waitForSelector('main:not([hidden])')
    await page.addStyleTag({content:`
      body { background:#0b1220; margin:0 }
      header { display:none !important }
      #caption { position:fixed; inset:auto 0 0; z-index:9999; display:flex; align-items:center;
        justify-content:space-between; padding:24px 54px; background:#0b1220; color:white;
        font:600 52px/1.2 "Funnel Display" }
      #caption span { font-size:34px; color:#b3c9ff }
    `})
    await page.evaluate(() => {
      const caption = document.createElement('div')
      caption.id = 'caption'
      caption.innerHTML = '<strong></strong><span>rdev/studio</span>'
      document.body.append(caption)
    })
  }

  async function save(name, title, effect) {
    await page.evaluate(async ({title, effect}) => {
      document.querySelector('#caption strong').textContent = title
      if (effect) window.mountEffect(document.querySelector('.tile-stage'), effect)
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
