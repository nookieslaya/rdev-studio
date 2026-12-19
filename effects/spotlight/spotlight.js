export function createSpotlight(element) {
	const listeners = new AbortController()
	const options = { signal: listeners.signal }
	element.classList.add("spotlight-text")

	function illuminate({ clientX, clientY }) {
		const { left, top } = element.getBoundingClientRect()
		element.style.setProperty("--spotlight-x", `${clientX - left}px`)
		element.style.setProperty("--spotlight-y", `${clientY - top}px`)
		element.setAttribute("data-lit", "")
	}

	function clear() {
		element.removeAttribute("data-lit")
	}

	for (const type of ["pointerenter", "pointermove", "pointerdown"]) {
		element.addEventListener(type, illuminate, options)
	}
	element.addEventListener("pointerleave", clear, options)
	element.addEventListener("pointercancel", clear, options)
	element.addEventListener(
		"pointerup",
		event => {
			if (event.pointerType !== "mouse") clear()
		},
		options,
	)
	element.addEventListener(
		"focus",
		() => {
			if (!element.matches(":focus-visible")) return
			element.style.removeProperty("--spotlight-x")
			element.style.removeProperty("--spotlight-y")
			element.setAttribute("data-lit", "")
		},
		options,
	)
	element.addEventListener("blur", clear, options)
	return () => {
		listeners.abort()
		clear()
		element.style.removeProperty("--spotlight-x")
		element.style.removeProperty("--spotlight-y")
		element.classList.remove("spotlight-text")
	}
}
