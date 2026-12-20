# Contributing

## Run locally

Run `npm install` and `npm run dev`. Open the local address Vite prints.

## Add an effect

Follow [Adding an effect to the gallery](README.md#adding-an-effect-to-the-gallery).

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

## Report a bug

Include your browser and version, device, and the smallest example that
shows the problem. Explain what you expected and what happened.

## Pull requests

- Keep the package free of runtime dependencies.
- Check Chrome, Safari and Firefox.
- Test keyboard and touch interaction.
- Respect reduced motion preferences.
- Include tests for changed behavior.
