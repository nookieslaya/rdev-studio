import { test, expect, go } from './helpers.js'
import {properties} from '../site/props.js'

async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name)
  await page.evaluate(tag => customElements.whenDefined(tag).then(() => true),'rdev-' + name)
  await expect(host).toBeVisible()
  return host
}

const names = ['canopy','spill','reveal','pile','split','fold','drift']
for (const name of names) test(name + ' settings and reconnection', async ({page}) => {
  await page.setViewportSize({width:390,height:840})
  const host = await open(page,name)
  for (const [key,,type,fallback] of properties[name]) {
    if (key === 'look') continue // It goes on the whole scene, see flap.spec.js.
    if (key === 'scroller') {
      await expect(host).toHaveAttribute(key,'.norda-scroll')
      continue
    }
    const input = page.locator('.settings [name="'+key+'"]')
    if (type === 'attribute present') await expect(input).not.toBeChecked()
    else if (name !== 'spill' || type !== 'color') await expect(input).toHaveValue(fallback.replace(/(px|ms)$/,''))
    const expected = await input.evaluate(control => {
      if (control.type === 'checkbox') control.checked = true
      else if (control.type === 'range') control.value = control.value === control.max ? control.min : control.max
      else if (control.type === 'color') control.value = '#8790ee'
      else control.value = control.tagName === 'SELECT' ? 'wipe' : 'Explore'
      control.dispatchEvent(new Event('input',{bubbles:true}))
      return control.type === 'checkbox' ? '' : control.value
    })
    if (key.startsWith('--')) {
      const unit = fallback.match(/(px|ms)$/)?.[0] ?? ''
      expect(await host.evaluate((el,k) => el.style.getPropertyValue(k),key)).toBe(expected + unit)
    } else await expect(host).toHaveAttribute(key,expected)
  }
  expect(await host.evaluate(el => {
    const count = el.querySelectorAll('*').length
    const parent = el.parentNode, next = el.nextSibling
    el.remove()
    parent.insertBefore(el,next)
    return el.querySelectorAll('*').length === count && document.documentElement.scrollWidth <= innerWidth
  })).toBe(true)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => host.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0)
})

test('Canopy creates an inert mobile menu and restores focus',async ({page}) => {
  await page.setViewportSize({width:390,height:820})
  const host = await open(page,'canopy')
  const menu = host.getByRole('button',{name:'Menu'})
  await expect(host.locator('[data-panel] a')).toHaveCount(4)
  await menu.click()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(host.locator('[data-panel]')).toHaveJSProperty('inert',true)
  await host.evaluate(el => { el.setAttribute('still',''); el.parentElement.scrollTop = 400 })
  await expect(host).toHaveAttribute('compact','')
  await expect(host).not.toHaveAttribute('away','')
})

test('Spill drains on release and ignores disabled controls',async ({page}) => {
  const button = (await open(page,'spill')).locator('button')
  const press = () => button.dispatchEvent('pointerdown',{pointerType:'touch'})
  await press()
  await expect(button).toHaveAttribute('data-spilled','')
  await button.dispatchEvent('pointerup',{pointerType:'touch'})
  await expect(button).not.toHaveAttribute('data-spilled','')
  await button.evaluate(b => b.disabled = true)
  await press()
  await expect(button).not.toHaveAttribute('data-spilled','')
})

test('Spill fills a button that sets its own background and transition', async ({page}) => {
  const button = (await open(page,'spill')).locator('button')
  await page.addStyleTag({content:'.stage .norda button.solid { background:teal; transition:opacity 1s; color:black }'})
  await button.hover()
  await expect.poll(() => button.evaluate(b => {
    const style = getComputedStyle(b)
    return style.backgroundImage.includes('radial-gradient') && parseFloat(style.getPropertyValue('--spill-r')) > b.offsetWidth / 2
  })).toBe(true)
  await expect(button).toHaveCSS('color','rgb(4, 22, 20)')
  await page.mouse.move(2,2)
  await expect.poll(() => button.evaluate(b => parseFloat(getComputedStyle(b).getPropertyValue('--spill-r')))).toBe(0)
})

test('Canopy hides on the way down and returns on the way up', async ({page}) => {
  const host = await open(page,'canopy')
  const scroll = by => host.evaluate((el,by) => { el.parentElement.scrollTop += by }, by)
  await scroll(410)
  await expect(host).toHaveAttribute('away','')
  await expect(host).toHaveAttribute('compact','')
  await scroll(-40)
  await expect(host).not.toHaveAttribute('away','')
})

test('Reveal replays and leaves authored styles intact',async ({page}) => {
  const host = await open(page,'reveal')
  for (const effect of ['rise','wipe','deal','focus']) {
    await host.evaluate((el,effect) => {
      el.setAttribute('effect',effect)
      el.play()
    },effect)
    await expect(host.locator('a').first()).not.toHaveAttribute('style',/.+/)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(host.locator('a').last()).toHaveCSS('opacity','1')
})

test('Pile falls back in a short scroll box',async ({page}) => {
  const host = await open(page,'pile')
  await host.evaluate(el => el.parentElement.style.height = '100px')
  await expect(host).toHaveAttribute('flat','')
})

test('Split reports keyboard changes and preserves vertical scrolling',async ({page}) => {
  const host = await open(page,'split')
  await expect(host).toHaveCSS('touch-action','pan-y')
  await host.evaluate(el => el.addEventListener('change',e => el.dataset.change = e.detail.value))
  await host.locator('input').press('ArrowRight')
  await expect(host).toHaveAttribute('data-change','51')
})

test('Fold closes within four pixels of its final height',async ({page}) => {
  const host = await open(page,'fold')
  const jump = await host.locator('details').first().evaluate(async el => {
    el.querySelector('summary').click()
    let last
    while (el.open) {
      last = el.offsetHeight
      await new Promise(requestAnimationFrame)
    }
    return Math.abs(el.offsetHeight-last)
  })
  expect(jump).toBeLessThanOrEqual(4)
})

test('Drift follows keyboard focus',async ({page}) => {
  const host = await open(page,'drift')
  await page.keyboard.press('Tab')
  await host.locator('..').focus()
  await expect(host).toHaveAttribute('active','')
})

test('Fold tracks programmatic and named details',async ({page}) => {
  const host = await open(page,'fold')
  const rows = host.locator('details')
  await rows.evaluateAll(items => {
    items.forEach(el => el.name = 'faq')
    items[1].open = true
  })
  await expect(rows.first()).not.toHaveAttribute('data-open','')
  await expect(rows.nth(1)).toHaveAttribute('data-open','')
  await rows.nth(1).locator('summary').press('Enter')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(rows.nth(1)).not.toHaveAttribute('open','')
})

test('Reveal shows focused and newly appended children immediately',async ({page}) => {
  const host = await open(page,'reveal')
  await host.evaluate(el => {
    el.lastElementChild.focus({preventScroll:true})
    el.append(document.createElement('p'))
  })
  await expect(host.locator('a').last()).toHaveCSS('opacity','1')
  await expect(host.locator('p')).toHaveCSS('opacity','1')
})

test('Split falls back on invalid values and mirrors the divider',async ({page}) => {
  const host = await open(page,'split')
  await host.evaluate(el => {
    el.dir = 'rtl'
    el.setAttribute('value','120')
  })
  await expect(host.locator('input')).toHaveValue('50')
  await host.locator('input').press('ArrowLeft')
  await expect(host.locator('input')).toHaveValue('51')
})

test('links, answers and cards added later join in', async ({page}) => {
  const canopy = await open(page,'canopy')
  await canopy.locator('nav').evaluate(nav => nav.insertAdjacentHTML('beforeend','<a href="#new">New</a>'))
  await expect(canopy.locator('[data-panel] a')).toHaveText(['Trips','How it works','Questions','New','Plan a trip'])
  const fold = await open(page,'fold')
  await fold.evaluate(el => {
    el.lastElementChild.remove()
    el.insertAdjacentHTML('beforeend','<details><summary>Later</summary>Added.</details>')
  })
  await fold.getByText('Later').click()
  await expect(fold.locator('details').last()).toHaveAttribute('data-open','')
  await expect(fold.locator('details[open]')).toHaveCount(1)
  const pile = await open(page,'pile')
  await pile.evaluate(el => { el.firstElementChild.remove(); el.append(el.firstElementChild.cloneNode(true)) })
  await expect.poll(() => pile.evaluate(el => [...el.children].map(card => card.style.getPropertyValue('--pile-index')).join())).toBe('0,1,2,3')
})

test('authored content remains visible without JavaScript',async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false})
  await page.setContent(`
    <rdev-canopy><header><nav><a href="/">Trips</a></nav></header></rdev-canopy>
    <rdev-spill><button>Save</button></rdev-spill>
    <rdev-reveal><p>Cabin nights</p></rdev-reveal>
    <rdev-pile><article>Sleep in</article></rdev-pile>
    <rdev-split><figure>Before</figure><figure>After</figure></rdev-split>
    <rdev-fold><details><summary>Question</summary>Answer</details></rdev-fold>
    <rdev-drift><figure>Glacier</figure></rdev-drift>`)
  await page.locator('summary').click()
  for (const name of names) await expect(page.locator('rdev-'+name+' > *').first()).toBeVisible()
  await expect(page.getByText('After')).toBeVisible()
  await expect(page.getByText('Answer')).toBeVisible()
  await page.close()
})
