import {installCommand} from '../command.js'
import js from "../../effects/ripple/ripple.js?raw"
import css from "../../effects/ripple/ripple.css?raw"

export function initRipple() {
	document.title = "Ripple · rdev/studio"
	document.querySelector(".crumb strong").textContent = "Ripple"
	document.querySelector("h1").textContent = "Ripple"
	document.querySelector(".component-tag").textContent = "<rdev-ripple>"
	document.querySelector(".intro p").textContent =
		"While the pointer is over the text, rings travel through the letters as if across water."
	document.querySelector(".hint span").textContent =
		"Move the pointer or a finger over the letters"
	document.querySelector(".stage").classList.add("ripple-stage")
	const sample = document.createElement("rdev-ripple")
	sample.className = "ripple-sample"
	sample.textContent = "High tide."
	document.querySelector("#art").replaceWith(sample)
	const settings = document.querySelector(".settings")
	const reset = settings.querySelector("#reset")
	settings.innerHTML = `
    <div class="group">Rings</div>
    <label class="range"><span>Radius <output></output></span><input name="radius" type="range" min="32" max="170" value="120"></label>
    <label class="range"><span>Wave strength <output></output></span><input name="strength" type="range" min="0" max="32" value="16"></label>
    <div class="divider"></div>
    <div class="group">Colors</div>
    <div class="echo-colors">
      <label class="light-color">Text<input name="ink" type="color" value="#cde8e8"></label>
    </div>
    <div class="divider"></div>`
	settings.append(reset)
	const controls = [...settings.querySelectorAll("input")]
	const { ink, radius, strength } = Object.fromEntries(
		controls.map(input => [input.name, input]),
	)
	function update() {
		sample.style.color = ink.value
		for (const input of [radius, strength]) {
			sample.setAttribute(input.name, input.value)
			input.closest("label").querySelector("output").value =
				`${input.value} px`
			input.style.setProperty(
				"--fill",
				`${(100 * (input.value - input.min)) / (input.max - input.min)}%`,
			)
		}
	}
	settings.addEventListener("input", update)
	reset.onclick = () => {
		controls.forEach(input => {
			input.value = input.defaultValue
		})
		update()
	}
	update()
	return {
		"ripple.js": js,
		"ripple.css": css,
		get Usage() {
			return `<!-- ${installCommand} -->
<script type="module">
  import '@rdev-studio/styles/ripple'
</script>

<rdev-ripple radius="${radius.value}" strength="${strength.value}"
  style="color: ${ink.value}">
  <h2>High tide.</h2>
</rdev-ripple>`
		},
		get React() {
			return `import { Ripple } from '@rdev-studio/styles/react'

export default function Example() {
  return (
    <Ripple radius={${radius.value}} strength={${strength.value}}
      style={{ color: '${ink.value}' }}>
      <h2>High tide.</h2>
    </Ripple>
  )
}`
		},
	}
}
