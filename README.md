<div align="center">
  <br>
  <a href="https://effects.rdev.website">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nookieslaya/rdev-studio/main/docs/readme/logo-dark.png">
      <img src="https://raw.githubusercontent.com/nookieslaya/rdev-studio/main/docs/readme/logo-light.png" alt="rdev/studio" height="56">
    </picture>
  </a>
  <h3>Effects you want to touch.</h3>
  <p>108 interactive effects as native HTML elements.<br>For plain HTML, React, Vue and Svelte.</p>
  <p>
    <a href="https://www.npmjs.com/package/@rdev-studio/styles"><img alt="npm version" src="https://img.shields.io/npm/v/%40rdev-studio%2Fstyles?style=flat&label=npm&color=27272a&labelColor=18181b"></a>
    <a href="https://github.com/nookieslaya/rdev-studio/blob/main/LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-27272a?style=flat&labelColor=18181b"></a>
  </p>
  <p>
    <a href="https://effects.rdev.website/gallery/"><strong>Gallery</strong></a> ·
    <a href="#installation"><strong>Installation</strong></a> ·
    <a href="https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md"><strong>Documentation</strong></a> ·
    <a href="https://github.com/nookieslaya/rdev-studio/blob/main/CHANGELOG.md"><strong>Changelog</strong></a>
  </p>
  <br>
</div>

<a href="https://effects.rdev.website/gallery/">
  <img src="https://raw.githubusercontent.com/nookieslaya/rdev-studio/main/docs/readme/effects.webp" alt="Six effects from the library: Fluid, Badge, Arc, Beams, Card Fan and Contour" width="100%">
</a>

## What's inside

Every effect has a live preview with controls, ready code and a guide. Open any of them in StackBlitz with your own settings.

| Category | Count | Effects |
| --- | ---: | --- |
| [Photos](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#photos) | 21 | Peek, Wake, Roam, Expand, hologram foil, card fans, curved galleries, peeling corners |
| [Text](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#text) | 9 | Rotating words, scrambled letters, counters, tickers |
| [Forms](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#forms) | 15 | Combobox, Calendar, Passcode, Stepper, Tags, Range, Color, Switch, Progress, sliders, file fields, messages |
| [Backgrounds](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#backgrounds) | 8 | Squish, fluid color, light beams, northern lights, terrain lines |
| [Card effects](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#card-effects) | 4 | Hanging badges, glowing edges, swipeable stacks |
| [Navigation](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#navigation) | 5 | Transition, Sidebar, Canopy, Dock and Bubble |
| [Cursor](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#cursor) | 4 | Pointer, Tug, Glimpse and Trail |
| [Basics](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#basics) | 7 | Button, Field, Choice, Card, Label, Alert and Avatar |
| [Page parts](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#page-parts) | 10 | Header, Footer, Grid, Carousel, Table, Chart, Breadcrumbs, Pagination, Skeleton and Empty |
| [Button effects](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#button-effects) | 9 | Roll, Shine, Press, Burst, Hold, Submit, Segment, Morph and Trace |
| [Interface](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#interface) | 16 | Command, Tabs, Menu, Drawer, Dialog, Tooltip, Toast, Toss, Sideways, Bento, Chapters, Curtain, Spill, Reveal, Pile and Fold |
| [Ready sections](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#ready-sections) | 24 layouts | Heroes, features, pricing, testimonials, galleries, questions, contact and calls to action |
| [Ready pages](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#ready-pages) | 10 pages | A company site, a shop and an app panel |

Set `look="flap"` on a parent and the basics, page parts and form elements inside turn into the dark plates of a departure board. [How Flap works](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md#flap).

- **No runtime dependencies.** Import one effect or all of them.
- **Made for every visitor.** Mouse, touch and keyboard work, and reduced motion is respected.
- **Light on the page.** Animation stops off screen and in hidden tabs.

## Installation

```sh
npm install @rdev-studio/styles
```

Or copy the source of one effect into a React project with [shadcn](https://ui.shadcn.com):

```sh
npx shadcn@latest add https://effects.rdev.website/r/holo.json
```

## Usage

**HTML, Vue and Svelte**

```html
<script type="module">
  import '@rdev-studio/styles/holo'
</script>

<rdev-holo pattern="cosmos" tilt="14">
  <img src="/card.webp" alt="Trading card">
</rdev-holo>
```

In Vue, [mark `rdev-*` tags as custom elements](https://vuejs.org/guide/extras/web-components.html#using-custom-elements-in-vue).

**React 18 and 19**, with TypeScript types

```jsx
import { Holo } from '@rdev-studio/styles/react'

<Holo pattern="cosmos" tilt={14}>
  <img src="/card.webp" alt="Trading card" />
</Holo>
```

**Without a build step**

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@rdev-studio/styles@0.46.0/lib/holo.js"></script>
```

## Make it yours

Use attributes for behavior, CSS variables for looks and `::part()` for the layers inside.

```css
.my-card { width: 320px; border-radius: 24px; --holo-strength: .5; }
.my-card::part(glare) { opacity: .3; }
```

[Themes and CSS primitives](docs/THEMES.md)

All settings are in the [documentation](https://github.com/nookieslaya/rdev-studio/blob/main/docs/EFFECTS.md) and on the page of each effect.

## Contributing

Bug reports and ideas are welcome in [issues](https://github.com/nookieslaya/rdev-studio/issues). To work on the code, read the [contributing guide](https://github.com/nookieslaya/rdev-studio/blob/main/CONTRIBUTING.md).

## Licence

Code is [MIT](https://github.com/nookieslaya/rdev-studio/blob/main/LICENSE), photos are [CC0](https://github.com/nookieslaya/rdev-studio/blob/main/public/photos/CREDITS.md) and fonts use the [SIL Open Font License](https://github.com/nookieslaya/rdev-studio/tree/main/public/fonts).
