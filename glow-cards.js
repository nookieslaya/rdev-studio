import {icon} from './icons.js'

// Sample cards shared by the gallery tile and the effect page. [icon, title, text, color]
export const glowCards = [
  ['code', 'Native HTML', 'One tag around your own cards. They stay plain elements that you style yourself.', '#ff7a4d'],
  ['sliders', 'Tuned with CSS', 'Set the size, width and color of the light.', '#9cc4ff'],
  ['mouse', 'Near the edge', 'Borders light up before the pointer reaches them.', '#7fe0b8'],
  ['sun', 'A color for each card', 'The light changes its color as it crosses from one card to the next.', '#ffd166']
]
export const glowCard = ([name, title, text, color], colored = true) => `<article class="glow-card"${colored ? ` style="--glow-color: ${color}"` : ''}>${icon(name)}<h3>${title}</h3><p>${text}</p></article>`
