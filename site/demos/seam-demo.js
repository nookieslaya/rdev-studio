import {installCommand} from '../command.js'
import css from '../../effects/seam/seam.css?raw'
import js from '../../effects/seam/seam.js?raw'

export function initSeam() {
  const find = selector => document.querySelector(selector)
  document.title = 'Seam · rdev/studio'
  find('h1').textContent = find('.crumb strong').textContent = 'Seam'
  find('.component-tag').textContent = '<rdev-seam>'
  find('.intro p').textContent = 'A thread joins the edges of two photos where the pointer crosses. A slow move leaves a loose arc, a fast one tightens the stitch and sends a wave into the next photo.'
  find('.hint span').textContent = 'Cross the gap between the photos, or tap two photos in turn.'
  find('.stage').classList.add('seam-stage')
  const photos = [['aurora','Aurora over a forest'], ['ice-cave','Ice cave lit from inside'], ['volcano','Volcano at dawn']]
  const gallery = document.createElement('rdev-seam')
  gallery.innerHTML = photos.map(([file, alt]) => `<img src="/photos/${file}.webp" alt="${alt}" tabindex="0">`).join('\n')
  find('#art').replaceWith(gallery)
  const reset = find('#reset')
  find('.settings').innerHTML = '<label class="range"><span>Stitch strength <output></output></span><input type="range" min="0" max="100" value="60"></label><label class="light-color">Thread color<input type="color" value="#ff7a4d"></label>'
  find('.settings').append(reset)
  const color = find('.settings input[type=color]')
  const strength = find('.settings input[type=range]')
  const update = () => {
    gallery.style.setProperty('--rdev-accent', color.value)
    gallery.style.setProperty('--seam-strength', strength.value)
    strength.style.setProperty('--fill', strength.value + '%')
    find('.settings output').value = strength.value + '%'
  }
  strength.addEventListener('input', update)
  color.addEventListener('input', update)
  reset.onclick = () => { color.value = color.defaultValue; strength.value = strength.defaultValue; update() }
  update()
  const photoTags = react => photos.map(([file,alt]) => `  <img src="${location.origin}/photos/${file}.webp" alt="${alt}" ${react ? 'tabIndex={0} />' : 'tabindex="0">'}`).join('\n')
  return {
    'seam.css': css, 'seam.js': js,
    get Usage() { return `<!-- ${installCommand} -->\n<script type="module">import '@rdev-studio/styles/seam'</script>\n<rdev-seam style="--rdev-accent: ${color.value}; --seam-strength: ${strength.value}">\n${photoTags(false)}\n</rdev-seam>` },
    get React() { return `import { Seam } from '@rdev-studio/styles/react'\n\nexport default function Gallery() {\n  return (<Seam style={{'--rdev-accent':'${color.value}', '--seam-strength':${strength.value}}}>\n${photoTags(true)}\n  </Seam>)\n}` }
  }
}
