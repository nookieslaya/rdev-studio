import { check, test, expect, go } from './helpers.js'
test('nested controls, labels, reconnect and image crops', async ({ page: p }) => {
  await p.setViewportSize({ width: 1000, height: 1500 })
  await go(p, '/gallery/')
  await p.evaluate(async () => {
    const c = document.createElement('canvas')
    c.width = 400
    c.height = 200
    const x = c.getContext('2d')
    x.fillStyle = '#f00'
    x.fillRect(0, 0, 200, 200)
    x.fillStyle = '#00f'
    x.fillRect(200, 0, 200, 200)
    const u = c.toDataURL()
    const im = (a = '') => `<img alt="" src="${u}" style="width:100px;height:200px;${a}">`
    document.body.innerHTML =
      `<div style="padding:20px"><rdev-press id=press style="width:300px"><input id=i><button id=go type=button>go</button></rdev-press>
<rdev-aperture id=ap style="width:200px"><img alt="Volcano" src="${u}"><img slot=back alt="Jellyfish" src="${u}"></rdev-aperture><rdev-aperture id=ap2 aria-label="Switch photo" style="width:200px"><img alt="Volcano" src="${u}"><img slot=back alt="Jellyfish" src="${u}"></rdev-aperture>
<rdev-bevel id=bev style="width:200px"><img alt="" src="${u}"></rdev-bevel>` +
      ['raster', 'prism']
        .map((e) =>
          [
            ['l', 'object-fit:cover;object-position:0% 50%'],
            ['r', 'object-fit:cover;object-position:100% 50%'],
            ['px', 'object-fit:cover;object-position:-300px 0px'],
            ['calc', 'object-fit:cover;object-position:right 5px top 0'],
            ['fill', ''],
          ]
            .map(
              ([k, s]) =>
                `<rdev-${e} id="${e}-${k}" cell=10 depth=0 band=300 angle=0 no-spectrum style="display:block;width:100px">${im(s)}</rdev-${e}>`,
            )
            .join(''),
        )
        .join('') +
      '</div>'
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  await p.click('#i')
  await p.keyboard.type('a b')
  check('Press: space in a nested field', (await p.inputValue('#i')) === 'a b')
  await p.evaluate(() => {
    window.n = 0
    document.querySelector('#go').onclick = () => n++
  })
  await p.focus('#go')
  await p.keyboard.press('Enter')
  await p.keyboard.press('Space')
  check('Press: nested button by keyboard', (await p.evaluate(() => n)) === 2, await p.evaluate(() => n))
  await p.click('#go')
  check('Press: nested button by mouse', (await p.evaluate(() => n)) === 3, await p.evaluate(() => n))
  await p.focus('#press')
  await p.keyboard.down('Space')
  await p.waitForFunction(() =>
    document.querySelector('#press').shadowRoot.querySelector('.surface').hasAttribute('data-deformed'),
  )
  await p.keyboard.up('Space')
  const lab = (s) =>
    p.evaluate(
      (s) => document.querySelector(s).shadowRoot.querySelector('button').getAttribute('aria-label'),
      s,
    )
  check(
    'Aperture: names both photos',
    (await lab('#ap')) === 'Volcano. Show the second photo: Jellyfish',
    await lab('#ap'),
  )
  check('Aperture: own label', (await lab('#ap2')) === 'Switch photo')
  await p.evaluate(() => document.querySelector('#ap2').setAttribute('aria-label', 'Changed'))
  check('Aperture: changed label', (await lab('#ap2')) === 'Changed')
  check(
    'Aperture: found by role',
    (await p.getByRole('button', { name: 'Volcano. Show the second photo: Jellyfish' }).count()) === 1,
  )
  await p.click('#ap')
  const pr = () =>
    p.evaluate(() =>
      document.querySelector('#ap').shadowRoot.querySelector('button').getAttribute('aria-pressed'),
    )
  const one = await pr()
  await p.mouse.move(990, 5)
  await p.evaluate(() => {
    const e = document.querySelector('#ap')
    e.parentNode.append(e)
  })
  check('Aperture: state after moving', one === 'true' && (await pr()) === 'false', [one, await pr()])
  await p.click('#ap')
  check('Aperture: works after moving', (await pr()) === 'true')
  await p.locator('#bev').scrollIntoViewIfNeeded()
  const r = await p.locator('#bev').boundingBox()
  const sh = () =>
    p.evaluate(
      () =>
        +document
          .querySelector('#bev')
          .shadowRoot.querySelector('.surface')
          .style.getPropertyValue('--shine'),
    )
  await p.mouse.move(r.x + 40, r.y + 5)
  const lit = await sh()
  await p.evaluate(() => {
    window.k = document.querySelector('#bev')
    k.remove()
  })
  await p.mouse.move(990, 5)
  await p.evaluate(() => document.body.append(k))
  check('Bevel: dark after moving', lit > 0.5 && (await sh()) === 0, [lit, await sh()])
  const want = { l: 'red', r: 'blue', px: 'blue', calc: 'blue', fill: 'both' }
  for (const e of ['raster', 'prism'])
    for (const k of Object.keys(want)) {
      const id = `#${e}-${k}`
      await p.locator(id).scrollIntoViewIfNeeded()
      const q = await p.locator(id).boundingBox()
      for (const f of [0.3, 0.5, 0.7]) await p.mouse.move(q.x + q.width * f, q.y + q.height * 0.5)
      const get = () =>
        p.evaluate((id) => {
          const c = document.querySelector(id).shadowRoot.querySelector('canvas')
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
          let r = 0,
            b = 0
          for (let i = 0; i < d.length; i += 4)
            if (d[i + 3] > 200) {
              if (d[i] > 200 && d[i + 2] < 60) r++
              if (d[i + 2] > 200 && d[i] < 60) b++
            }
          return r && b ? 'both' : r ? 'red' : b ? 'blue' : 'none'
        }, id)
      await expect.poll(get, { message: id }).toBe(want[k])
      await p.mouse.move(990, 5)
    }
})
