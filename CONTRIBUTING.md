# Contributing

## Run locally

Run `npm install` and `npm run dev`. Open the local address Vite prints.

## Folders

- `elements/`, `effects/` and `react/`: the library, published to npm.
- `site/`: the website. The preview of every effect is in `site/demos/`.
- `examples/`: ready sections and pages built from the library's elements.
- `public/`: photos, fonts and other files served as they are.
- `tests/` and `scripts/`: browser tests, share images and deployment.

## Add an effect

1. Add an entry at the top of the list in `site/catalog.js`: name, category, interaction, description and tile content. The order of the list defines the “Newest” sorting. The `slug` is the element name without the `rdev-` prefix.
2. Add the preview to `site/demos/scenes.js` and an entry in `site/demos/panels.js` for automatic registration. Use Aurora as an example. Each control needs the exact `name` from `site/props.js`, a label and a type (`range`, `choice`, `color`, `toggle` or `text`). Supply min, max, step and unit for ranges, and an options map for choices. Optional `shuffle: [low, high]` bounds must align with the step. Use groups only when each has at least two controls. Defaults come from the reference table. Settings that change the preview scene rather than the element, such as words or photos, go in `site/demos/content.js` with `content: true`, their own default and an `edit(values, root)` that runs on the live stage and on the exported copy. Focus colors and labels for assistive technology are folded under Accessibility automatically.
   Each preset has a name, one or two hex colors in `tint`, and `values` keyed by control name. Use numbers without units for sliders. The first preset opens with the page. Set `replay: true` for entrance effects with a play method. Element presets need code in all four formats. Complete sections from `examples/` go in `site/demos/templates.js`.
3. Describe how to add and customize the effect in `site/effect-guide.js`, under the same name. The interaction hint comes from the preview; a longer page description and hint go in `details` in `site/demos/variants.js`.
4. List its attributes and CSS variables in `site/props.js`.
5. Write its short example in `site/examples.js`. The code card and Open in StackBlitz both use it, so it is written once and comes out as HTML, React, Vue and Svelte.
   - Pasted into an empty page, it looks like a small version of the preview: two to four items and nothing but content. No classes and no `<style>`: put the look in `effects/<name>/look.css` and pass it to the element. Write it for tags without a class, with the strength of two tags (`:where()` for the rest). One size, such as a width, may stand in `style`.
   - Every Customize setting changes the code, including content and colors. `get(name)` returns the current value; pass typed text through `escapeField`.
   - A button inside an effect is the library's own `rdev-button`.
   - Explain unusual attributes in a short comment. If the element does nothing on its own, add a `script` that calls its method or handles its event.
   - Copy the closest pattern: Toss (styles), Toast (JavaScript), Pile (scrolling) or Contour (background). Add a line for the effect to `look` in `tests/package.spec.js`.

   Older effects still use `content` and `sceneStyles` in `site/example.js` and export their preview. Move them to `site/examples.js` when you change them.

Page sections are built from the library's own elements: first the component, then the section made from it. The content of a ready section goes to `examples/sections/<kind>/<layout>.html`: `<rdev-<kind> layout="<layout>">` with plain tags, no classes and no `<style>`. Its look is in `effects/sections/<kind>.css`, its script in `effects/sections/<kind>.js`, the element in `elements/sections/<kind>.js`. Add the layout to `site/sections.js`; a new kind also to `vite.library.js`, `package.json`, `react/index.js`, `react/index.d.ts` and the list in `elements/look.js`. Whole sites work the same way in `examples/pages/<kind>/<page>`. The page writes the code for React, Vue and Svelte from these files, so keep one tag on a line. What all sections share is in `colors.css` and `section.css` beside it.

All photos are CC0. Their authors and sources are listed in [CREDITS.md](public/photos/CREDITS.md).

Describe the effect and its settings in [docs/EFFECTS.md](docs/EFFECTS.md) and update the counts in the README.

## Settings and parts

An effect should look good without any settings. Start with settings, style named parts for finer control, or copy the source for deeper changes.
Add a setting when it changes the character of the effect or helps match a brand. Usually three to six suffice. One can be enough.

Use attributes for behavior and values JavaScript needs. Use `--<effect>-<setting>` for looks and shared `--rdev-*` variables for accent, duration and easing.
Keep `strength` between 0 and 1, measure `duration` in milliseconds and use `speed` for a rate.

Expose parts only for visible layers worth styling. Never expose wrappers, generated pieces or canvas. Form effects have no shadow root and are styled directly.
Settings and parts are a stable promise. Add names without renaming existing ones. Write tests that prove defaults stayed the same.

## Tests

Run `npx playwright install` once, then `npm test` to run the browser tests.
Run `npm run compare` to check that existing effects still look like the published version, or `npm run check` for both.

Before a release also run `npm run test:react`. It installs the packed library with React, TypeScript and Vite in a temporary folder, builds the React code every effect page offers (plain and with every setting) plus the Riftroom example, type-checks it and opens it in Chromium, WebKit and Firefox.

Run `npm run og -- <base url>` to make social cards from a running site.

## Report a bug

Include your browser and version, device, and the smallest example that
shows the problem. Explain what you expected and what happened.

## Pull requests

- Keep the package free of runtime dependencies.
- Check Chrome, Safari and Firefox.
- Test keyboard and touch interaction.
- Respect reduced motion preferences.
- Include tests for changed behavior.
