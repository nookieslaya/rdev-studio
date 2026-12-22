# Instructions for coding agents

A library of visual effects as native custom elements, with a React adapter and a site that shows them. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, above all "Settings and parts". How to add an effect is described in [Add an effect](CONTRIBUTING.md#add-an-effect).

## Where things are

- `effects/`: the CSS and JavaScript of each effect. `elements/`: the custom elements. `react/`: the adapter and its types.
- `site/`: the gallery. Settings are listed in `site/props.js`, instructions in `site/effect-guide.js`, previews in `site/demos/`.
- `tests/`: Playwright tests. `examples/`: complete sections to copy.

## Every effect

- Plain JavaScript and CSS, no runtime dependencies, no TypeScript sources.
- Works in current Chrome, Safari and Firefox, with mouse, touch and keyboard. Touch must not block vertical scrolling.
- With `prefers-reduced-motion` it shows a finished, still state, also when the preference changes while the page is open.
- Animation stops off screen, in a hidden tab and when nothing moves.
- Resizing, removing and inserting the element again leaves no listeners or frames behind. Invalid values fall back to the default.
- Content stays readable without JavaScript. Assistive technology gets animated text once, as one string.
- Original code and looks. Do not copy other component libraries.

## Changes

- An element that uses no new setting must look exactly as before.
- Before writing HTML, CSS or browser JavaScript, look up the pattern in Google's Modern Web Guidance and follow it: `npx -y modern-web-guidance@latest search "<2-5 words>"`, then `retrieve "<id>"`. This also covers the examples on effect pages. The rules in this file win over a guide.
- Keep the code small and the comments short. Code, comments and site text are in English.
- A new setting also belongs in `site/props.js`, `site/effect-guide.js`, `react/index.d.ts`, `docs/EFFECTS.md` and `CHANGELOG.md` ("Unreleased").
- Tests wait for states, never for fixed times.
- Do not commit, push, publish, deploy, change the version or add dependencies unless the task says so.
- Run `node --check` on changed JavaScript files and `npm run build`. End with the list of changed files and anything you could not check.
