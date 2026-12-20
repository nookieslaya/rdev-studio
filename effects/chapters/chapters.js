import { layout, clamp } from '../layout.js'

export function connectChapters(host) {
  return layout(host, ['wipe'], ({ set, num, top, height }) => {
    const parts = [...host.children]
    const images = parts.map((p) => p.querySelector('picture,img'))
    if (!parts.length || images.some((img) => !img)) return
    const stage = document.createElement('div')
    stage.setAttribute('aria-hidden', 'true')
    stage.dataset.chapterStage = ''
    images.forEach((img) => {
      const copy = img.cloneNode(true)
      copy.removeAttribute('id')
      copy.querySelector('img')?.removeAttribute('id')
      stage.append(copy)
    })
    host.prepend(stage)
    set(host, 'data-chapters', '')
    set(host, '$--end', parts.length + 1)
    return {
      clean: () => stage.remove(),
      size: () => set(host, '$--chapter-height', height() + 'px'),
      draw() {
        const line = height() * (innerWidth <= 760 ? 0.73 : 0.5)
        parts.slice(1).forEach((p, i) => {
          const amount = clamp(0.5 + (top(p) - line) / (num('wipe', 0.42, 0.1, 1) * height()))
          stage.children[i + 1].style.maskImage =
            'linear-gradient(transparent ' + (amount * 120 - 20) + '%,black ' + amount * 120 + '%)'
        })
      },
    }
  })
}
