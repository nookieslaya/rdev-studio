import {test, expect, go} from './helpers.js'
import {properties} from '../site/props.js'
import {insides} from '../site/example.js'

const names = ['roll','shine','press-button','burst','hold','submit','segment','morph','trace']
const markup = name => `<rdev-${name}>${insides(name)}</rdev-${name}>`
async function open(page, name) {
  await go(page, '/effects/' + name + '/')
  const host = page.locator('.stage rdev-' + name)
  await expect(host).toHaveCount(1)
  await host.evaluate(el => customElements.whenDefined(el.localName).then(() => true))
  return host
}

for (const name of names) {
  test(name + ' fits, focuses and reconnects cleanly', async ({page}) => {
    await page.setViewportSize({width:360,height:640})
    const host = await open(page, name)
    const button = host.locator('button').first()
    for (const [key] of properties[name]) {
      if (key === 'look') continue // It goes on the whole scene, see flap.spec.js.
      const field = page.locator('.settings [name="' + key + '"]')
      const expected = await field.evaluate(input => {
        if (input.type === 'color') input.value = '#356789'
        else if (input.type === 'range') input.stepUp()
        else input.selectedIndex = (input.selectedIndex + 1) % input.options.length
        input.dispatchEvent(new Event('input',{bubbles:true}))
        return input.value
      })
      expect(await host.evaluate((el,k) => k.startsWith('--') ?
        el.style.getPropertyValue(k) : el.getAttribute(k), key)).toBe(expected)
    }
    await page.keyboard.press('Tab')
    await button.focus()
    await expect(button).toHaveCSS('outline-style','solid')
    const box = await button.boundingBox()
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    await button.hover()
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect.poll(() => host.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const results = await page.evaluate(html => {
      const holder = document.createElement('div')
      holder.innerHTML = html
      const el = holder.firstChild
      const before = el.innerHTML
      return [1,2].map(() => {
        document.body.append(el)
        el.querySelector('button').click()
        el.remove()
        return el.innerHTML === before
      })
    }, markup(name))
    expect(results).toEqual([true,true])
  })
}

test('invalid settings use the defaults', async ({page}) => {
  await open(page,'hold')
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', ['','invalid'].map(value =>
      `<div class="fallback"><rdev-hold duration="${value}"><button>Hold</button></rdev-hold>
      <rdev-burst shape="${value}"><button>Save</button></rdev-burst>
      <rdev-morph icon="${value}"><button>Menu</button></rdev-morph></div>`).join(''))
  })
  await expect(page.locator('.fallback .morph-menu')).toHaveCount(2)
  await expect(page.locator('.fallback output')).toHaveText([/1\.3 seconds/,/1\.3 seconds/])
  await expect(page.locator('.fallback .burst-bit path').first()).toHaveAttribute('d',/^M11 1/)
  await expect(page.locator('.fallback .burst-bit path').last()).toHaveAttribute('d',/^M11 1/)
})

for (const key of ['Enter','Space']) {
  test('Hold confirms only a sustained ' + key, async ({page}) => {
    const host = await open(page,'hold')
    await page.locator('.settings [name=duration]').fill('400')
    await expect(host.getByRole('status')).toContainText('0.4 seconds')
    await host.evaluate(el => {
      window.confirms = 0
      el.parentElement.addEventListener('confirm', () => window.confirms++)
    })
    const button = host.locator('button')
    await button.click()
    await expect(host.locator('.hold-check')).toBeHidden()
    await button.focus()
    await page.keyboard.down(key)
    await expect(host.getByRole('status')).toHaveText('Confirmed.')
    await page.keyboard.up(key)
    expect(await page.evaluate(() => window.confirms)).toBe(1)
  })
}

test('early release cancels even after the deadline', async ({page}) => {
  await page.clock.install()
  const host = await open(page,'hold')
  await host.evaluate(el => el.addEventListener('confirm', () => el.title = 'unexpected'))
  await host.locator('button').click()
  await page.clock.fastForward(1400)
  await expect(host).not.toHaveAttribute('title','unexpected')
})

test('Submit disables through success and rejection, then recovers', async ({page}) => {
  const host = await open(page,'submit')
  const button = host.locator('button')
  for (const result of ['success','success','error']) {
    await button.click()
    await expect(host).toHaveAttribute('data-state','busy')
    await expect(button).toBeDisabled()
    await expect(host).toHaveAttribute('data-state',result)
    await expect(button).toBeDisabled()
    await expect(button).toBeEnabled()
  }
  await host.evaluate(el => delete el.action)
  for (const method of ['done','fail']) {
    await button.click()
    await host.evaluate((el,key) => el[key](), method)
    await expect(host).toHaveAttribute('data-state',method === 'done' ? 'success' : 'error')
    await expect(button).toBeEnabled()
  }
})

test('Segment follows arrows and emits the selected value', async ({page}) => {
  const host = await open(page,'segment')
  await host.evaluate(el => el.addEventListener('change', e => el.title = e.detail.value))
  const items = host.locator('button')
  await items.first().press('ArrowRight')
  await expect(items.last()).toBeFocused()
  await expect(items.last()).toHaveAttribute('aria-pressed','true')
  await expect(host).toHaveAttribute('title','year')
  await items.last().press('ArrowRight')
  await expect(items.first()).toBeFocused()
})

test('Roll retains one accessible name and native submission', async ({page}) => {
  const host = await open(page,'roll')
  await expect(host.getByRole('button',{name:'Browse prints',exact:true})).toBeVisible()
  await page.evaluate(() => {
    const form = document.createElement('form')
    form.innerHTML = '<rdev-roll><button>Send</button></rdev-roll>'
    form.onsubmit = e => { e.preventDefault(); form.title = e.submitter.textContent.slice(0,4) }
    document.body.append(form)
  })
  await page.getByRole('button',{name:'Send',exact:true}).press('Enter')
  await expect(page.locator('form[title=Send]')).toHaveCount(1)
})

test.describe('touch', () => {
  test.use({hasTouch:true,viewport:{width:360,height:640}})
  for (const name of ['burst','morph']) test(name + ' toggles on tap', async ({page}) => {
    const host = await open(page,name)
    const button = host.locator('button')
    for (const value of ['true','false']) {
      await button.tap()
      await expect(button).toHaveAttribute('aria-pressed',value)
      if (name === 'morph') await expect(button).toHaveAttribute('aria-expanded',value)
    }
  })
})

test('authored buttons remain available without scripts', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false})
  await page.setContent(names.map(markup).join(''))
  for (const name of names) await expect(page.locator('rdev-' + name + ' button').first()).toBeVisible()
  await page.close()
})

test('Shine resets its tilt when motion changes', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'})
  const host = await open(page,'shine')
  const button = host.locator('button')
  await button.hover({position:{x:10,y:15}})
  await expect(host.locator('.shine-light')).toHaveCSS('opacity','1')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(button).toHaveCSS('transform','none')
  await expect(host.locator('.shine-light')).toHaveCSS('opacity','0')
})

test('Press releases on pointer up and keyboard blur', async ({page}) => {
  const button = (await open(page,'press-button')).locator('button')
  await button.hover()
  await page.mouse.down()
  await expect(button).toHaveClass(/pressed/)
  await page.mouse.up()
  await expect(button).not.toHaveClass(/pressed/)
  await button.focus()
  await page.keyboard.down('Space')
  await expect(button).toHaveClass(/pressed/)
  await button.blur()
  await expect(button).not.toHaveClass(/pressed/)
  await page.keyboard.up('Space')
})

test('Trace draws from pointer entry', async ({page}) => {
  const host = await open(page,'trace')
  await host.locator('button').hover()
  await expect.poll(() => host.locator('rect').evaluate(el => el.style.strokeDasharray)).toMatch(/^1/)
})

test('Submit aborts pending work on removal', async ({page}) => {
  const host = await open(page,'submit')
  await host.evaluate(el => {
    el.action = signal => new Promise(resolve => {
      signal.addEventListener('abort', () => {
        el.title = 'aborted'
        resolve()
      })
    })
  })
  await host.locator('button').click()
  await host.evaluate(el => el.parentNode.append(el))
  await expect(host).toHaveAttribute('title','aborted')
  await expect(host.locator('button')).toBeEnabled()
  await expect(host).not.toHaveAttribute('data-state',/.+/)
})
