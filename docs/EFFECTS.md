# Effects

Dialog uses `--dialog-paper` and `--dialog-ink`, Switch uses `--switch-thumb`,
Check Trace uses `--check-trace-size` and Toast uses `--toast-hover`.
Roll, Shine, Press Button, Hold, Submit, Segment and Trace accept
`--rdev-button-height` and `--rdev-button-width` for minimum sizes. See [theme defaults](THEMES.md#hooks).

Check Trace uses `--check-trace-fill` (transparent) for the checked background and `--rdev-accent` for the mark. Fold uses `--fold-shadow` (#041614) for the gradient.

How to add and tune every effect. The [gallery](https://effects.rdev.website/gallery/) has a live preview, code and a settings table for each one.

[Photos](#photos) · [Card effects](#card-effects) · [Basics](#basics) · [Page parts](#page-parts) · [Button effects](#button-effects) · [Backgrounds](#backgrounds) · [Text](#text) · [Navigation](#navigation) · [Interface](#interface) · [Forms](#forms) · [Customization](#customization) · [React and TypeScript](#react-and-typescript)

Import all effects with `import '@rdev-studio/styles'`, in code that runs in the browser. With shadcn, use any [registry name](https://effects.rdev.website/r/registry.json).

Import each effect by its lowercase name, for example `@rdev-studio/styles/dots`. Import the matching component from `@rdev-studio/styles/react`. Dots and Aurora use `from` and `to` for background colors. Cipher uses `color`. Assemble, Cipher and Counter expose `::part(text)` and `ref.current.play()` after registration.

## Customization

The listed settings and parts are stable. Other inner classes can change between releases.

1. Adjust a setting, for example `<Magnet strength={0.4}>` in React.
2. Style a named part in page CSS, for example `rdev-holo::part(glare) { display: none; }`.
3. Copy the source for deeper changes, such as changing the pivot in `effects/card-fan/card-fan.css`.

Your own class (`className` in React) is enough to give one card its own look:

```css
.my-card { width: 320px; border-radius: 24px; --holo-strength: .5; }
.my-card img { filter: sepia(.4); }
.my-card::part(glare) { opacity: .3; }
```

A class cannot reach the other inner layers, because the shadow DOM keeps them apart from page CSS. Form effects have no shadow DOM, so plain CSS works on all of their parts.

## Photos

### Expand

Wrap an image or video in a div. Add an optional two-span heading and an article or data-copy block on top. Set a poster on videos.

```html
<rdev-expand><div><h2><span>Rise</span> <span>early</span></h2><img src="/photos/balloons.webp" alt="Balloons"><article>Cappadocia</article></div></rdev-expand>
```

- `radius` (32) — Starting corner radius in pixels. Range 0–200.

### Split

Add two images or figures of the same size. The second one shows after the line. Drag it or use the arrow keys. The `change` event carries `detail.value`.

```html
<rdev-split><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"><img src="/photos/ice-cave.webp" alt="Ice cave lit from inside"></rdev-split>
```

- `value` (50): position of the line from 0 to 100.
- `bend` (1): how much the line bends while it moves, from 0 to 1.
- `label` (Compare): accessible name of the control.
- `--split-line` (#ffffff): color of the line and the handle.
- `--split-ink` (#10211f): color of the arrows on the handle.

### Drift

Wrap one photo and set the size of the frame in CSS. Inside a link or a button it reacts to the whole link, also on keyboard focus.

```html
<rdev-drift><img src="/photos/cabin-2x.webp" alt="Cabin under the northern lights"></rdev-drift>
```

- `--drift-zoom` (0.08): how much the photo grows: 0.08 is 8%.

### Hologram

```html
<rdev-holo pattern="cosmos" tilt="14" style="width: 20rem; border-radius: 14px; --holo-strength: .8">
  <img src="/card.webp" alt="Trading card">
</rdev-holo>
```

Import `@rdev-studio/styles/holo` and wrap an image or a whole HTML card. The `pattern` attribute picks the foil: `cosmos` (default), `rainbow` or `cracked`. `tilt` sets the tilt from 0 to 30 degrees. The `--holo-strength` property (0–1) controls the strength of the foil and `--holo-area` the area it covers as distances from the edges, e.g. `12% 6% 31% 6%` for the artwork only. The effect works with a mouse, touch and the arrow keys. With reduced motion, the card does not tilt. In React, use `Holo` with the `pattern`, `tilt`, `strength` and `area` props.

Style the tilting surface with `::part(card)`, the pattern layer with `::part(foil)` and the reflection with `::part(glare)`. Use `--holo-image` (React prop `image`) to replace the pattern with any CSS image, including a gradient or `url(/foil.png)`. Transparent areas let the card show through.

```css
rdev-holo { --holo-image: linear-gradient(gold, violet); }
```

### Fragment

```html
<rdev-fragment gap="24" rotation="12" speed="650">
  <img src="/lake.jpg" alt="Mountain lake">
</rdev-fragment>
```

Set `--fragment-color` (React prop `color`) to tint the glow and lightning. Wrap one photo. The component reads its proportions, its alt text and the variant the browser picked from `srcset`. Set the width in CSS on `rdev-fragment`. The numeric attributes are the gap in pixels, the rotation in degrees and the joining time in milliseconds. The boolean attributes `no-glow`, `no-lightning` and `paused` turn off the glow, the lightning and the continuous motion.

### Prism

```html
<rdev-prism band="100" angle="22" depth="18">
  <img src="/architecture.webp" alt="Geometric building">
</rdev-prism>
```

Import the whole package or `@rdev-studio/styles/prism`. Wrap one photo. The `band` and `depth` attributes set the width of the band and the shift of the image in pixels. The `angle` attribute sets the angle of the line in degrees from 0 to 360 (0° is vertical, 90° is horizontal). Without it, the slant follows the height of the pointer. Add `no-spectrum` for the effect without the color tint. Move the prism with the pointer, touch or the arrow keys once the card has focus.

### Slats

Import `@rdev-studio/styles/slats` or the whole package. Set `orientation="vertical"` or `orientation="horizontal"`. The `count` attribute sets the number of strips from 3 to 24 (9 by default).

```html
<rdev-slats orientation="vertical" count="9">
  <img src="/balloons.webp" alt="Hot air balloons at sunset">
</rdev-slats>
```

Enter from any edge. A tap toggles the state, and so do Enter and Space after you move to the photo with Tab.

### Diorama

Import `@rdev-studio/styles/diorama` and wrap a photo in `<rdev-diorama tilt="14" depth="24">`. The `tilt` attribute sets the maximum tilt in degrees, and `depth` the strength of the relief in pixels, calculated from the brightness of the photo. Turn the card with the pointer, a finger or the arrow keys once it has focus. In React, use the `Diorama` component with the same props.

### Raster

Import `@rdev-studio/styles/raster` and wrap a photo in `<rdev-raster cell="12" radius="68">`. In React, use the `Raster` component. The attributes set the pixel size and the radius of the trail in pixels. The effect works with a pointer, touch and the arrow keys. With reduced motion, only the local pixelation remains.

### Bevel, Press and Halftone

| Effect | HTML import | React component | Content and settings |
| --- | --- | --- | --- |
| Bevel | `@rdev-studio/styles/bevel` | `Bevel` | A photo in `<rdev-bevel>`. `--bevel-width` sets the width of the cut, and `border-radius` sets its shape. Use `--bevel-color` (React prop `color`) for the edge light. |
| Press | `@rdev-studio/styles/press` | `Press` | A photo in `<rdev-press>`. `--press-radius` sets the radius of the dent in pixels. Hold a finger, the mouse, Space or Enter. |
| Halftone | `@rdev-studio/styles/halftone` | `Halftone` | A photo or text in `<rdev-halftone>`. `--halftone-pitch` sets the distance between the dots. The effect turns on when hovered, held or focused with the keyboard. |

### Card Fan

```html
<rdev-card-fan track="page" style="--fan-step: 12deg; --fan-card: 200px">
  <rdev-holo pattern="cosmos"><img src="/forest.webp" alt="Forest"></rdev-holo>
  <rdev-holo pattern="rainbow"><img src="/lake.webp" alt="Mountain lake"></rdev-holo>
  <rdev-holo pattern="cosmos"><img src="/city.webp" alt="City at night"></rdev-holo>
</rdev-card-fan>
```

Import `@rdev-studio/styles/card-fan`, and `@rdev-studio/styles/holo` for the foil. Every direct child is one card: a photo, a link or any other element. The fan opens like a hand, and one light moves over all `<rdev-holo>` cards inside. `track="page"` lets the light follow the pointer across the whole page. Set the angle with `--fan-step`, the card width with `--fan-card` and the light on the background with `--fan-glow`. On touch screens, scrolling moves the light. In React, use `CardFan`.

Cards keep their width, so the outer ones are cut off when the fan has too little room. Add `fit` to `<rdev-card-fan>` (React: `<CardFan fit>`) to shrink them instead. `--fan-card`, or `min(38vw, 200px)` without it, is then the largest width. The calculation assumes 5:7 cards. Style the light with `rdev-card-fan::part(glow)`.

A complete opening section built from these two elements is the Card fan layout of Heroes: `<rdev-heroes layout="fan">`, on the **Card Fan Hero** page of the site.

### Arc

Place photos or links inside `<rdev-arc>`. Drag or use arrow keys to center an item. Use `{index}` and `{total}` in the status message. Set `bend` from −1 to 1 and `gap` in pixels. Set `autoplay` in seconds or leave it at zero for manual control. Customize the announcement with `status`. Import `Arc` from `@rdev-studio/styles/react`.

### Seam

Import `@rdev-studio/styles/seam` and wrap neighboring photos or cards in `<rdev-seam>`. In React, use `Seam` from `@rdev-studio/styles/react`. Each direct child is one card. Control the space with `gap` and the thread color with `--rdev-accent`. The effect also responds to focus moving between cards and to consecutive taps.

`--seam-strength` (0–100, 60 by default) controls the strength. Zero gives the subtle variant. Higher values increase the arc of the thread, the springiness of the edges and the wave at the point of contact.

### Peel

Import `@rdev-studio/styles/peel` and wrap a photo in `<rdev-peel>` (React: `Peel`). An optional second photo with `slot="back"` is a decorative layer under the fold. With a second photo, moving from a corner past the middle reveals the whole picture. Touch toggles the view, and keyboard focus reveals the layer underneath. `--rdev-duration` controls the peel time and `--peel-background` (`#191b19`) the background under the fold when there is a second photo. With a single photo, set the largest fold with `--peel-limit`, the paper color with `--peel-paper` and the corner radius on the wrapper.

### Aperture

Import `@rdev-studio/styles/aperture` and wrap two photos in `<rdev-aperture>` (React: `Aperture`). Give the second one `slot="back"`. Use `--aperture-color` (React prop `color`) to tint the shaded blades and `--aperture-background` (`#171918`) for the background around the second photo. The blades close and open around the fixed center of the photo. The `duration` attribute sets the length of the full cycle of closing and opening in milliseconds (680 by default). Touch or Enter switches the photo, Escape closes the aperture. The button is described by the `alt` texts of both photos; set `aria-label` on `<rdev-aperture>` to use your own description.

### Lenticular

Import `@rdev-studio/styles/lenticular` and put two photos inside `<rdev-lenticular>` (React: `Lenticular`). The second photo needs `slot="back"`. The CSS property `--lenticular-pitch` sets the distance between the lenses (6 px by default). With `orientation="auto"`, entering from the top or bottom selects the vertical axis, and entering from the sides the horizontal one. On touch screens, the edge closest to the finger decides. By default, horizontal movement changes the balance between the two photos. Set `orientation="vertical"` to move from top to bottom or back.

### Peek

Supply two direct layers, front first. Use presentational layers with a label. Enter and Space toggle the inert layer and aria-pressed. Reduced motion also supports tapping.

```html
<rdev-peek label="Switch scene"><div>Day</div><div>Night</div></rdev-peek>
```

`--peek-focus` (white) — Keyboard focus outline color. `label` (empty) — Accessible toggle name. Leave empty for a passive reveal.

### Wake

Give the host a height, tabindex="0" and a same-origin or CORS-enabled image. Enter drops a wave in the middle. Call drop(x, y) on the element or React ref.current with coordinates from 0 to 1 from the top left. Both default to 0.5.

```html
<rdev-wake tabindex="0"><img src="/photos/wave.webp" alt="Ocean"></rdev-wake>
```

`strength` (0.65) — Refraction from 0 to 1. `calm` (0.45) — Wave damping from 0 to 1.

### Roam

Use direct photo links without IDs. Give the wall a height and tabindex="0". Tab centers links. Use arrows or a focused wheel. Tap to explore both axes. Escape, an outside tap or a sibling button with data-roam-exit releases scrolling.

```html
<rdev-roam tabindex="0"><a href="/sea"><img src="/photos/wave.webp" alt="Ocean"></a></rdev-roam>
```

`--roam-focus` (currentColor) — Keyboard focus outline color.

## Cursor

### Pointer

Wrap a section. Add data-pointer="View" to a link for a badge. Headings h1–h3 invert under the disc. Use data-pointer="Drag" on a horizontal strip with overflowing children. Drag, wheel or focus it and use arrow keys.

```html
<rdev-pointer><h2>Films</h2><a href="/film" data-pointer="Play">Trailer</a></rdev-pointer>
```

`--pointer-label-bg` (white) — Fill behind a data-pointer label.

### Tug

Wrap a link or button, optionally inside rdev-spill. Put its contents in a span or SVG. Add data-tug-area to an ancestor to limit tracking.

```html
<rdev-tug><button><span>Contact</span></button></rdev-tug>
```

`strength` (0.35) — Pull from 0 to 1. `reach` (90) — Positive distance beyond the control in pixels. `max-pull` (0) — Maximum displacement in pixels. Zero removes the cap. `--tug-fill` (transparent) — Control background color. `--tug-border` (none) — Control border.

### Glimpse

Place one image in each link. Hover or tab through links to preview photos. Touch and reduced motion keep inline thumbnails.

```html
<rdev-glimpse><a href="/sea">Sea<img src="/photos/wave.webp" alt=""></a></rdev-glimpse>
```

`--glimpse-focus` (currentColor) — Keyboard focus outline color.

### Trail

Place decorative images before the foreground content as direct children. Give the host a height and tabindex="0". Keyboard focus restores the first five photos.

```html
<rdev-trail tabindex="0"><img src="/photos/wave.webp" alt=""><img src="/photos/tiger.webp" alt=""><h2>Festival</h2></rdev-trail>
```

`--trail-focus` (currentColor) — Keyboard focus outline color.

<a id="cards"></a>

## Card effects

### Badge

Place the front in `<rdev-badge>` and add a second child with `slot="back"`. Drag the card or flip it with a click or Enter. Set `length` in pixels. Higher `gravity` speeds up the swing and higher `damping` shortens it. Print `strap-text` in `--badge-ink` on `--badge-strap`. Style `::part(card)`, `::part(clip)` and `::part(strap)` separately. Import `Badge` from `@rdev-studio/styles/react`.

### Glow

Import `@rdev-studio/styles/glow` and put your cards directly inside `<rdev-glow>`. In React, use `Glow` from `@rdev-studio/styles/react`. One light follows the pointer along the card edges and crosses from one card to the next. Each card keeps its own styles.

```html
<rdev-glow style="--glow-size: 280px">
  <article style="--glow-color: #ff7a4d">First card</article>
  <article style="--glow-color: #9cc4ff">Second card</article>
</rdev-glow>
```

Set `--glow-color` on the group or on a single card. `--glow-size`, `--glow-width` and `--glow-fill` control the reach, the width of the lit edge and the light inside the cards. Change the layout with your own `grid-template-columns` and `gap`.

### Orbit

Wrap a card or button in `<rdev-orbit>` and set its border radius. Set `speed` in pixels per second, `length` as a fraction of the outline and `count` from 1 to 3. Use `--orbit-color`, `--orbit-width` and `::part(light)` to style the light. Import `Orbit` from `@rdev-studio/styles/react`.

### Stack

Place images with alt text inside `<rdev-stack>`. Set the stack width and aspect ratio in CSS. The whole stack is one button, so links inside the cards cannot be clicked. Adjust `spread` and `rotation`. Translate `label` and `status` using `{index}`, `{count}` and `{name}`.

## Backgrounds

### Squish

Give the element a height. Mark text or controls with data-squish-avoid to keep them clear. Call press(x, y) with coordinates from 0 to 1 from the top left, including through a React ref.

```html
<rdev-squish><h2 data-squish-avoid="">Go on, squish it.</h2></rdev-squish>
```

- `amount` (0.32) — Fraction covered by drops. Range 0.15–0.6.
- `size` (1) — Relative drop size. Range 0.4–2.
- `thickness` (1) — Resistance to motion. Range 0.3–3.
- `mix` (false) — Blend the colors.
- `still` (false) — Stop idle movement.
- `--squish-oil` (#ffefb5) — Base liquid.
- `--squish-a` (#3445bb) — First dye.
- `--squish-b` (#ed3164) — Second dye.
- `--squish-c` (#3445bb) — Third dye, follows the first unless set.

### Fluid

Wrap a festival heading and buttons in `<rdev-fluid>`. Give the background some height and move or tap to stir the colors. Set `strength`, `swirl` and `fade` from 0 to 1. Adjust `speed` for the flow rate. Mix `--fluid-from` and `--fluid-to` over `--fluid-ground`. Import `Fluid` from `@rdev-studio/styles/react`.

### Beams

Put a product headline inside `<rdev-beams>`. Move across the light to steer it. Choose `top-left`, `top` or `top-right` for `origin`. Adjust `spread` and `length` for the fan, `speed` for drift and `strength` for brightness. Set `--beams-color` and `--beams-accent` for the light. Import `Beams` from `@rdev-studio/styles/react`.

### Contour

Wrap a padded heading or hero in `<rdev-contour>`. Set `density` for the number of lines, `speed` for drift and `strength` for the height of peaks. Color valleys with `--contour-line` and peaks with `--contour-accent`. Import `Contour` from `@rdev-studio/styles/react`.

### Warp

Give `<rdev-warp>` a dark background and some height. Set `direction="down"` for falling stars or use `forward` for flight. Adjust `speed`, star `count` and trail `strength`. Choose `--warp-color` and `--warp-accent` for the stars. Import `Warp` from `@rdev-studio/styles/react`.

### Dots

Wrap content in `<rdev-dots>` and give it padding or height. Set `pattern` and `speed` for the waves, then adjust `spacing`, `size`, `strength`, `--dots-from` and `--dots-to`.

### Aurora

Wrap content in `<rdev-aurora>` and allow space for the sky. The pointer lights up the curtains and a click sends a flare across the sky. Move the lights with `level` to keep text on the dark part. Tune `height`, `speed` and `strength`, then choose `--aurora-from` and `--aurora-to`.

### Flow

Import `@rdev-studio/styles/flow` and put your content inside `<rdev-flow>`. In React, use `Flow`. A glowing ribbon of threads moves behind the content. Give the element a background and enough padding or height.

```html
<rdev-flow twist="1.6" wave="0.45" spread="0.35" angle="-12" speed="0.55"
  style="--flow-from: #ff7a4d; --flow-to: #9cc4ff">
  <h1>Calm seas for busy teams</h1>
</rdev-flow>
```

The ribbon needs WebGL. Without it the element shows a still gradient. With reduced motion the ribbon stands still.

## Text

### Rotor

Inside `<rdev-rotor>`, use one child per word or separate lines. The first word completes the accessible sentence. Call `next()` or `play()` to advance. Choose `roll`, `slide`, `flip` or `blur` for `effect`. Set `interval`, `stagger` and `duration` in milliseconds. Style the word with `--rotor-background` and `--rotor-padding`. Import `Rotor` from `@rdev-studio/styles/react`.

### Swell

Put plain text in `<rdev-swell>` and use a variable font. Call `play()` to repeat the wave. Set `from` and `to` to font weights. The `radius` in pixels controls how many letters respond at once. Import `Swell` from `@rdev-studio/styles/react`.

### Ticker

Wrap short phrases or images in `<rdev-ticker>`. Hover or focus to pause. Set `speed` in pixels per second. Use a negative value to move right or `boost="0"` to ignore scrolling. Set `--ticker-gap` between items and `--ticker-fade` at each edge. Import `Ticker` from `@rdev-studio/styles/react`.

### Assemble

Put plain text inside `<rdev-assemble>` in a heading. Choose an entrance with `from`. Set `duration` and `stagger` in milliseconds. Call `play()` to repeat.

### Cipher

Put plain text in `<rdev-cipher>`. Each letter reserves its final width. Choose a `charset`, set `duration` in milliseconds and tint the scramble with `--cipher-color`. Call `play()` to repeat.

### Counter

Put the formatted fallback inside `<rdev-counter>` and set `value` to the number. Choose `locale`, `decimals`, `prefix` and `suffix` for formatting. Set `duration` in milliseconds and call `play()` to repeat.

### Spotlight

```html
<rdev-spotlight style="--spotlight-color: #187845; --spotlight-ink: #334139">
  <h2>Light and shade</h2>
  <p>Move the pointer over the letters.</p>
</rdev-spotlight>
```

Wrap text or text elements that inherit their color. Set `--spotlight-radius` (100px by default) and `--spotlight-softness` (35%) to change the size and softness of the beam. Every instance has its own settings. The effect works with a mouse, touch and the keyboard.

### Echo

Import `@rdev-studio/styles/echo` and wrap text in `<rdev-echo radius="84" spread="6">`. Both values are in pixels. The radius sets the area under the pointer, and the spread the distance of the reflections from the letters. In React, use the `Echo` component with the same props.

The color of the letters comes from the CSS of the text. Set the left and right reflections separately with the CSS properties `--echo-left` and `--echo-right`, or in React with the `leftColor` and `rightColor` props. The default reflections are `#fd547e` and `#53e7fa`.

### Ripple

Import `@rdev-studio/styles/ripple` and wrap text in `<rdev-ripple radius="120" strength="16">`. The radius and the amount of distortion are in pixels. In React, use the `Ripple` component. The wave lasts as long as the pointer hovers, a finger is held down or the text has keyboard focus. With reduced motion, a static distortion appears instead.

## Navigation

### Transition

Put `<style>@view-transition { navigation: auto; }</style>` early in both same-origin document heads and load the module on both pages. Wrap one figure and one h2 per page; only the first rdev-transition on a page is active. Links and history stay native. Unsupported browsers navigate normally. The preview uses startViewTransition within this page.

```html
<!-- In the head of each document -->
<style>@view-transition { navigation: auto; }</style>
<script type="module" src="./lib/transition.js"></script>
<!-- In the body -->
<rdev-transition><figure><img src="/photos/volcano-morning.webp" alt="Volcano at dawn"></figure><h2>Fire line</h2></rdev-transition>
```

`duration` (300, 0–1000) — Duration in milliseconds. `--transition-rise` (14px, length) — Rise.

### Sidebar

Place a nav or role="navigation" before the page. Put link labels in spans beside icons. Supply a direct button and a menu button or let Sidebar create them. Set aria-current in your app. User folds reflect rail and emit change with detail.rail.

```html
<rdev-sidebar><nav><a href="/shop" aria-current="page">Shop</a></nav><main>Orders</main></rdev-sidebar>
```

- `breakpoint` (800) — Window width in pixels for desktop mode. Range 480–1600.
- `rail` (false) — Start folded.
- `duration` (290) — Menu motion in milliseconds. Range 0–2000.
- `--sidebar-width` (220px) — Menu width. Range 140–400.
- `--sidebar-rail-width` (68px) — Folded width. Range 48–140.
- `--sidebar-paper` (white) — Menu background.
- `--sidebar-highlight` (#dbeafe) — Active row color.
- `--sidebar-highlight-ink` (currentColor) — Text color of the active row. Set it when the highlight is dark.
- `open-label` (Open menu) — Accessible name for the open button.
- `close-label` (Close menu) — Accessible name for the close button.
- `collapse-label` (Collapse menu) — Accessible name for the collapse button.
- `expand-label` (Expand menu) — Accessible name for the expand button.

### Canopy

Wrap a header that holds a logo, a `<nav>` with links and an optional action. Below 800px the links move to a menu that the element builds for you. To use your own, add `data-menu` to the button and `data-panel` to the panel. Escape closes the menu.

```html
<rdev-canopy><header><a href="/">Norda</a><nav><a href="/trips">Trips</a></nav></header></rdev-canopy>
```

- `label` (Menu): accessible name of the menu button.
- `still` (false): keep the bar on screen while scrolling down.
- `scroller` (window): selector of the scrolling ancestor the bar belongs to.
- `--canopy-width` (780px): width of the floating bar.
- `--canopy-background` (#ffffff): background of the floating bar and the open menu.
- `--canopy-ink` (#111111): text color on that background.
- `--canopy-top-ink` (#ffffff): text color at the top of the page, before scrolling.

### Dock

Place links or buttons inside `<rdev-dock style="--dock-item: royalblue">` for one background across all icons. Override one with `<button style="--dock-item: coral">`. Use a color, gradient, image or `none`. Set expanded `size` and wave `reach` in pixels. Add `colorful` for a different background on each icon. Use `--dock-item-size`, `--dock-item-radius`, `--dock-icon`, `--dock-icon-size`, `--dock-gap` and `--dock-bar` for the layout and colors. Style the strip and tooltip with `::part(bar)` and `::part(label)`. Import `Dock` from `@rdev-studio/styles/react`.

### Bubble

Place buttons or links in `<rdev-bubble>`. Use `aria-pressed` or `aria-current` for selection. Arrow keys move focus. The `change` event carries `detail.value` and `detail.item`. Select an item by `value` or label. Set `goo` from 0 to 1 and `duration` in milliseconds. Use `--bubble-color` for the highlight, `--bubble-ink` for its text and `--bubble-background` for the track. In React, read the same event in `onChange`. Import `Bubble` from `@rdev-studio/styles/react`.

## Basics

Seven parts for forms and pages: Button, Field, Choice, Card, Label, Alert and Avatar. They wrap ordinary HTML, so everything stays readable and usable without JavaScript. A block of color slides in when something is chosen, focused, pointed at or wrong.

They share `--rdev-accent`, `--rdev-on-accent`, `--rdev-paper`, `--rdev-ink` and `--rdev-radius` with the elements from [Shared look](#shared-look). Two more belong to them: `--rdev-pop` (#b9e3c9), the block that slides in, and `--rdev-on-pop` (#1c2420), the text on it. `--rdev-duration` (320ms) sets its time. `--rdev-success` (#12684a), `--rdev-warning` (#8a4b00) and `--rdev-error` (#b3203a) color the states.

### Button

```html
<rdev-button size="large"><button type="submit">Book the trip</button></rdev-button>
<rdev-button kind="quiet"><a href="/trips">All trips</a></rdev-button>
```

`kind`: `quiet`, `text` or `danger`. `size`: `small` or `large`. `icon` makes a square button for an icon alone; name it with `aria-label`. `aria-busy="true"` on the button shows a spinner. Block clicks yourself while it is busy.

### Field

```html
<rdev-field>
  <label>Email</label>
  <input type="email" name="email" required>
  <p data-hint>Only for this booking.</p>
  <p data-error>Enter an address like you@example.com.</p>
</rdev-field>
```

Works with an `<input>`, a `<select>` or a `<textarea>`. The error shows after someone leaves the field with a mistake or sends the form. The element connects the label, the hint and the error for assistive technology and sets `aria-invalid`. For an error from your server set `aria-invalid="true"` on the field and remove it when it is fixed. Browsers with styleable selects draw the list in the same look; the others show their own.

### Choice

```html
<rdev-choice card>
  <fieldset>
    <legend>Camera</legend>
    <label><input type="radio" name="camera" value="own" checked><span>I bring my own</span></label>
    <label><input type="radio" name="camera" value="rent"><span>Lend me one</span><small>With a tripod</small></label>
  </fieldset>
</rdev-choice>
```

Checkboxes and radio buttons. `card` makes the whole label the choice. `<small>` adds a note and `<p data-error>` a message, as in Field.

### Card

```html
<rdev-card>
  <img src="aurora.webp" alt="Northern lights">
  <div><h3><a href="/trips/aurora">Northern lights</a></h3><p>Three nights by the fjord.</p><footer>February</footer></div>
</rdev-card>
```

A link in the heading makes the whole card one link. A footer keeps to the bottom. `--card-photo` (4 / 3) sets the proportions of the photo and `--card-space` (22px) the padding.

### Label

```html
<rdev-label tone="good">Paid</rdev-label>
```

`tone`: `accent`, `good`, `warning` or `bad`. `--rdev-success-soft`, `--rdev-warning-soft` and `--rdev-error-soft` replace the mixed backgrounds.

### Alert

```html
<rdev-alert tone="bad"><strong>The payment did not go through</strong><p>Your place is held until midnight.</p></rdev-alert>
```

The tones and colors of Label, each with its own sign. A button or link at the end stands on the right. Keep a message that appears later in an element with `role="status"`.

### Avatar

```html
<rdev-avatar><img src="pip.webp" alt="Pip"><span role="img" aria-label="Ida Moen">IM</span></rdev-avatar>
```

One face or several in a row. `--avatar-size` (46px), `--avatar-radius` (50%), `--avatar-ring` (`--rdev-paper`).

## Page parts

Ten parts that hold a page together: Header, Footer, Grid, Carousel, Table, Chart, Breadcrumbs, Pagination, Skeleton and Empty. They wrap ordinary HTML, measure their own space and follow the same variables as the [Basics](#basics).

### Header

```html
<rdev-header sticky>
  <header>
    <a href="/">Nordlys</a>
    <nav aria-label="Main"><a href="/trips" aria-current="page">Trips</a><a href="/dates">Dates</a></nav>
    <rdev-button size="small"><button type="button">Book</button></rdev-button>
  </header>
</rdev-header>
```

When the links do not fit in the row, they move behind a button. Escape, a click outside or a chosen link closes them. `sticky` keeps the bar at the top; place the element directly in the page, so it has room to stick. `menu-label` (Menu). `--header-height` (72px), `--header-width` (1200px). Without JavaScript the links wrap.

### Footer

```html
<rdev-footer>
  <footer>
    <div><strong>Nordlys</strong><p>Small groups, warm boots.</p></div>
    <nav aria-label="Trips"><h2>Trips</h2><ul><li><a href="/trips/aurora">Northern lights</a></li></ul></nav>
    <small><span>Storgata 12, Tromsø</span><a href="/privacy">Privacy</a></small>
  </footer>
</rdev-footer>
```

The columns wrap when there is no room. `quiet` uses paper instead of the block color. `<p data-word aria-hidden="true">` draws a very large word along the bottom. `--footer-paper` (`--rdev-pop`), `--footer-ink` (`--rdev-on-pop`), `--footer-width` (1200px), `--footer-word` (20cqi).

### Grid

```html
<rdev-grid><article data-wide>…</article><article>…</article><article>…</article></rdev-grid>
```

As many equal columns as fit. `data-wide` takes two columns, `data-tall` two rows, `data-full` the whole row. `--grid-min` (240px), `--grid-gap` (20px).

### Carousel

```html
<rdev-carousel label="Winter trips"><ul><li>…</li><li>…</li><li>…</li></ul></rdev-carousel>
```

A row that scrolls and snaps, with two buttons and a line that shows the place. After the last slide it returns to the first. It never moves on its own. `label` (Slides), `previous-label` (Previous), `next-label` (Next), `slide-label` (Go to slide {index}), `status` ({index} of {count}). `--carousel-size` (300px, at most the whole row), `--carousel-gap` (16px).

### Table

```html
<rdev-table sortable stack>
  <table>
    <caption>Winter trips</caption>
    <thead><tr><th scope="col">Trip</th><th scope="col">Leaves</th><th scope="col" data-number>Price</th></tr></thead>
    <tbody><tr><th scope="row">Northern lights</th><td data-value="2027-02-12">February 12</td><td data-number>€840</td></tr></tbody>
  </table>
</rdev-table>
```

`sortable` adds a button to each column; `data-fixed` on a heading leaves it out. Numbers sort as numbers, with a dot for decimals, and text by the language of the page. `data-value` gives a cell another value to sort by, such as a date. A `sort` event (React `onSort`) carries `detail.column`, `name` and `direction`; cancel it to order the rows yourself. `stack` turns rows into cards when the element is narrower than 560px. Without it the table scrolls sideways and the first `<th scope="row">` stays in view. `label`, `sort-label` (Sort by {name}). `--table-space` (16px).

### Breadcrumbs

```html
<rdev-breadcrumbs><nav aria-label="Breadcrumbs"><ol><li><a href="/">Nordlys</a></li><li><a href="/trips">Trips</a></li><li><a href="/trips/aurora" aria-current="page">Northern lights</a></li></ol></nav></rdev-breadcrumbs>
```

When the path does not fit, the middle steps hide behind a button that shows them all. `more-label` (Show {count} more).

### Pagination

```html
<rdev-pagination page="3" pages="24" href="?page={page}"><a href="?page=4">Next page</a></rdev-pagination>
```

With `href` the numbers are links, without it buttons. A `change` event (React `onChange`) carries `detail.page`; cancel it to stay on the page. Your own children show only without JavaScript. `label` (Pages), `page-label` (Page {page}), `previous-label` (Previous page), `next-label` (Next page).

### Board

```html
<rdev-board index="0">
  <div><img src="/photos/singer.webp" alt="A singer at the microphone"><h2>Night<br>Swim</h2><time>21:00</time></div>
  <div data-tone="3"><img src="/photos/guitar.webp" alt="A guitar player on stage"><h2>Paper<br>Moth</h2><time>20:30</time></div>
</rdev-board>

<p>Photos: <rdev-board tone="4">Yes</rdev-board></p>
```

A board of plates, as at a station. Each child is a slide: words at the top, `<time>` or `[data-end]` in the lower corner, the photo on the plates that are left. `index` turns to another slide. `columns` (12) and `rows` (4) set the plates; below 640 pixels there are half as many columns, and long words add rows. `<br>` starts a row, `&shy;` marks where a word may be cut. `data-tone` (1 to 5, or 0 for light) colors a slide. `play` turns the plate under the pointer to a color and back. With plain text inside, the board writes one word in the line, colored by `tone`.

Assistive technology gets the ordinary text of the current slide. With reduced motion the plates change at once. `--board-1` to `--board-5`, `--board-light`, `--board-blank`, `--board-ink`, `--board-gap` (5px), `--board-radius` (6px), `--board-size` (1.6em, a single word). Inside the Flap look the colors come from there.

### Chart

```html
<rdev-chart><table><caption>Nights sold</caption><thead><tr><th scope="col">Month</th><th scope="col">This winter</th><th scope="col">Last winter</th></tr></thead><tbody><tr><th scope="row">Jan</th><td>163</td><td>127</td></tr><tr><th scope="row">Feb</th><td>187</td><td>139</td></tr></tbody></table></rdev-chart>
```

Draws one or two columns of a table as bars, or as lines with `type="line"`. It reads `1,290`, `1.290,50`, units and minus signs; put anything else in `data-value`. An empty cell leaves a gap. Changes in the table redraw the chart. Pointer, touch and arrow keys show the values, and a button shows the table. `table-label` (Show table), `chart-label` (Show chart), `hint-label` (Use the arrow keys to read the values.). `--chart-height` (260px), `--chart-main`, `--chart-other`.

### Skeleton

```html
<rdev-skeleton loading label="Loading trips"><rdev-card><img alt=""><div><h3></h3><p></p></div></rdev-card></rdev-skeleton>
```

Draws your real content as bars, so nothing jumps when the data comes. Remove `loading` when it is ready. While loading, the content cannot be focused or read. `label` (Loading), `done-label` (none). `--skeleton-lines` (2), `--skeleton-color`, `--skeleton-duration` (900ms).

### Empty

```html
<rdev-empty kind="search"><h2>No trips in July</h2><p>The season starts again in September.</p><rdev-button><button type="button">See September</button></rdev-button></rdev-empty>
```

`kind`: `search` or `error`; without it, a list. Your own `<img>` or `<svg>` placed first replaces the picture. `--empty-space` (40px).

## Interface

Tabs, Menu and Drawer use `--rdev-duration` (240ms, 180ms and 280ms respectively) and `--rdev-ease` (ease). All three honor reduced motion. Provide children before connecting each element. Reconnect after replacing the set of items.

### Drawer

`rdev-drawer` wraps one or more data-open-drawer buttons and a direct, labelled dialog with a data-close button. Native showModal handles focus containment and Escape. Backdrop dismissal requires a press and click outside. Closing returns focus to the opener. `side` accepts left, bottom or right (default and fallback). At 560px or narrower all sides become bottom sheets. CSS defaults are `--drawer-width: 420px`, `--drawer-paper: Canvas`, `--drawer-ink: CanvasText`, `--drawer-veil: #09151188`.

```html
<rdev-drawer>
  <button type="button" data-open-drawer>Details</button>
  <dialog aria-label="Project"><p>Fire line</p><button type="button" data-close>Close</button>
  </dialog>
</rdev-drawer>
```

### Menu

`rdev-menu` takes a trigger button and a final hidden container of actions or links. Use hr for separators, kbd for hints and data-danger for destructive items. `align="start"` aligns left, otherwise end (right). Uses manual Popover with CSS anchors and flip fallbacks where available, fixed coordinates otherwise. Up/Down open or move, Home/End jump, Escape restores trigger focus, Tab exits and outside presses dismiss. CSS defaults are `--menu-paper: Canvas`, `--menu-ink: CanvasText`, `--menu-edge: #8885`, `--menu-danger: #c43c27`.

```html
<rdev-menu>
  <button type="button">Actions</button>
  <div hidden><button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M8 7h9v9"/></svg>View details</button>
  <button type="button"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 4 2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1z"/></svg>Favorite</button>
  <hr><button type="button" data-danger><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/></svg>Archive</button>
  </div>
</rdev-menu>
```

### Command

Put a labelled dialog inside with one `<div>` of sections. Each command is a button or a link, with an optional `<small>` note. `data-words` adds words to search for. A button with `data-page` opens the sections with the same `data-page`. A chosen command sends `run` with `event.detail.value` and `title`. Open the window with a `data-open-command` button, `show(opener)` or `shortcut`.

```html
<rdev-command shortcut="k"><button type="button" data-open-command>Commands</button><dialog aria-label="Commands" closedby="any"><div><section aria-label="Page"><button type="button" value="copy">Copy the link <small>Send it to a friend</small></button></section></div></dialog></rdev-command>
```

`inline` keeps the list open on the page. `shortcut` (none) — a letter used with ⌘ or Ctrl. `placeholder` (Type a command). `empty-label` (No command matches “{text}”.), `back-label` (Back), `move-label` (Move), `run-label` (Run), `close-label` (Close). `--command-veil` (#14061c8c). Shares the variables described in [Shared look](#shared-look).

### Tabs

`rdev-tabs` emits `change` with `detail.selected` (React `onChange`) when selection changes. It takes a named first child with buttons followed by one sibling per panel. Leave panels visible in HTML. The zero-based `selected` attribute sets the initial tab, falling back to the first enabled button. Focus selects automatically. Left/Right wrap, Home/End jump, disabled buttons are skipped. The line follows size changes. CSS defaults are `--tabs-gap: 20px`, `--tabs-edge: #8885` and `--tabs-color: var(--rdev-accent,currentColor)`.

```html
<rdev-tabs>
  <div aria-label="Studio"><button type="button">Projects</button>
  <button type="button">Clients</button>
  <button type="button">Team</button>
  </div><p>Fire line</p><p>Atlas Journal</p><p>Jane Doe</p>
</rdev-tabs>
```

### Toast

Call toast.show("Saved") or toast.show("Saved", "Undo", restore). Press wraps both controls. One polite status region announces additions. Hover, focus and hidden tabs pause dismissal. Swipe over 60px or choose Close. In React, show() exists once the element is defined: await `customElements.whenDefined("rdev-toast")` before calling it from a mount effect.

```html
<rdev-toast><div role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions"></div></rdev-toast>
```

`duration` (6000, 1500–60000) — Duration in milliseconds. `--toast-paper` (#182021, color) — Background. `--toast-ink` (#ffffff, color) — Text.

### Tooltip

Give the hidden tooltip a unique id and reference it with aria-describedby. Touch skips hover. The pointer can move onto the tooltip without closing it. Keep essential information visible. The tooltip is fixed to the viewport, so keep it outside ancestors with transform, filter or contain, which would move or clip it.

```html
<rdev-tooltip><button type="button" aria-describedby="hint">Queue</button><span id="hint" role="tooltip" hidden>Review the saved settings</span></rdev-tooltip>
```

`delay` (360, 0–2000) — Delay in milliseconds. `--tooltip-paper` (#172223, color) — Background. `--tooltip-ink` (#ffffff, color) — Text.

### Dialog

Use a unique dialog id and matching commandfor. Escape, the backdrop, data-close and dismiss() return focus. In React, await `customElements.whenDefined("rdev-dialog")` before calling dismiss() from a mount effect. Native commandfor and closedby support determine script-free behavior.

```html
<rdev-dialog><button type="button" commandfor="info" command="show-modal">Details</button><dialog id="info" aria-label="Export details" closedby="any"><p>24 photos · 86 MB</p><form method="dialog"><button autofocus data-close>Close</button></form></dialog></rdev-dialog>
```

`duration` (310, 0–1200) — Duration in milliseconds. `--dialog-veil` (#11182788, color) — Backdrop.

### Curtain

Place an opaque cover first and the revealed content second. Tall footers scroll through to the end.

```html
<rdev-curtain><main>Work</main><footer>Contact</footer></rdev-curtain>
```

- `offset` (0) — Lift a short footer by this many pixels. Range 0–300.

### Chapters

Give every direct child an image or picture and some text. The sticky copies are decorative.

```html
<rdev-chapters><article><img src="/photos/night-seat.webp" alt="Seat">Vienna</article><article><img src="/photos/night-bunk.webp" alt="Bunk">Venice</article></rdev-chapters>
```

- `wipe` (0.42) — Scroll distance per wipe in viewport heights. Range 0.1–1.

### Bento

Put a button and a sibling details block inside each tile. Tiles without buttons stay plain. Set spans on individual tiles. The open property reflects the index. User changes emit change with detail.index. Escape closes the tile.

```html
<rdev-bento><article><button>Ravi</button><p>Bengal tiger</p></article></rdev-bento>
```

- `duration` (480) — Tile motion in milliseconds. Range 0–2000.
- `open` (-1) — Zero-based tile index. Use -1 to close.
- `--bento-span` (1) — Columns per closed tile. Range 1–2.
- `--bento-open-span` (2) — Columns per expanded tile. Range 1–2.

### Sideways

Give each direct child a width smaller than the viewport. Focus brings its panel into view. Narrow screens and reduced motion use native horizontal scrolling.

```html
<rdev-sideways><img width="560" src="/photos/volcano.webp" alt="The crater"><img width="560" src="/photos/wave.webp" alt="Breakwater"></rdev-sideways>
```

- `breakpoint` (800) — Window width in pixels for desktop mode. Range 480–1600.

### Spill

Wrap one button or link. The color enters where the pointer does and drains where it leaves. On touch it fills while pressed. If the button has a gradient or an image as its background, set it with `--spill-base`.

```html
<rdev-spill><button>Save a place</button></rdev-spill>
```

- `--spill-color` (#111111): color that pours in.
- `--spill-ink` (#ffffff): text color on the poured color.
- `--spill-shift` (5px): how far an SVG icon inside moves.
- `--rdev-duration` (550ms): time to fill and to drain.

### Reveal

Wrap the elements that should arrive one after another. `rise` suits any content, `wipe` suits photos. Content in the first screen is never hidden. Call `play()` to repeat the entrance.

```html
<rdev-reveal><p>First light</p><p>Cabin nights</p></rdev-reveal>
```

- `effect` (rise): how items arrive.
- `duration` (900): entrance time in milliseconds.
- `stagger` (90): delay between items in milliseconds.
- `distance` (56): how far items travel in pixels.

### Pile

Put each card directly inside and give it its own background. Cards stop below the top edge and the next one lands on them. When a card is taller than the window, they stay a plain list.

```html
<rdev-pile><article>Sleep in</article><article>Walk out</article></rdev-pile>
```

- `--pile-top` (92px): distance from the top where cards stop.
- `--pile-step` (14px): how much of each covered card stays visible.
- `scale` (0.045): how much a card shrinks for every card on top of it, from 0 to 1.
- `--pile-shade` (0.22): how much a covered card darkens, from 0 to 1.

### Fold

Put native `<details>` elements inside, each starting with a `<summary>`. One answer is open at a time unless you add `multiple`. In React, keep each answer in one element.

```html
<rdev-fold><details><summary>Can I come alone?</summary>Yes.</details></rdev-fold>
```

- `multiple` (false): let several answers stay open.
- `speed` (1): speed of the motion from 0.5 to 2.

### Toss

Size the host and give each direct link or button rounded ends. Add data-fixed to one stationary central child. Drag horizontally on touch. Resizing resets positions.

```html
<rdev-toss><button>Lemon</button><button>Ginger</button></rdev-toss>
```

`--toss-focus` (black) — Keyboard focus outline color.

## Forms

### Progress

Set progress.value from 0 to 100, or set max and use your own scale. Remove value for stripes. At 100 the fill changes color and shines once. Duration controls fill travel.

```html
<rdev-progress><progress value="35" max="100" aria-label="Export"></progress></rdev-progress>
```

`duration` (320, 0–1500) — Duration in milliseconds. `--progress-fill` (#2257ca, color) — Fill. `--progress-done` (#00835a, color) — Finished.

### Finished look

An element with plain tags inside looks finished without any CSS. The look is only a starting point:

- Your own rule with two tags wins: `rdev-bento article { background: white }`. The order of the files does not matter much, because the look loads first.
- A class on a tag turns the look off for that tag. A class on the element turns it off for the whole element, so put a class for spacing on a box around it.
- A CSS reset such as `button { background: none }` does not remove it. Rules inside a CSS layer (`@layer`) are weaker than the look.
- Fonts come from your page.

### Shared look

Combobox, Calendar, Passcode, Stepper, Tags and Command take their look from the same variables. Set them once on `:root` or on any parent: `--rdev-accent` (#006954), `--rdev-on-accent` (#ffffff), `--rdev-paper` (#ffffff), `--rdev-ink` (#1c2420) and `--rdev-radius` (10px). Every visible word can be replaced with a `-label` attribute, for example in another language.

Menu, Dialog, Drawer, Toast, Tooltip, Tabs and Segment follow these variables too, once you set them. Hold and Submit take `--rdev-success` and `--rdev-error`. Their own variables, such as `--menu-paper`, come first.

### Flap

A dark look for the elements you already use. Every value sits on a plate with a hinge, and the plate turns over when the value changes: a sorted row, the next month, one more person. Import it once and name it on an element or on any parent.

```html
<section look="flap">
  <rdev-label tone="good">On time</rdev-label>
  <rdev-button><button type="button">Book the trip</button></rdev-button>
</section>

<script type="module">
  import '@rdev-studio/styles/label'
  import '@rdev-studio/styles/button'
  import '@rdev-studio/styles/flap'
</script>
```

- `look="flap"` is plum. `look="flap coal"` is gray with amber, `look="flap pine"` is green.
- A parent with the look also gets a dark ground. Your own background wins. An element that wears the look alone needs a dark background around it.
- `look="plain"` inside turns it off for that part.
- Colors: `--flap-plate`, `--flap-ink`, `--flap-hinge`, `--flap-ground`, `--flap-dark` (text on a colored plate) and `--flap-1` to `--flap-5` (the colored plates).
- It dresses the [Basics](#basics), the [Page parts](#page-parts) except Grid, and Combobox, Calendar, Passcode, Stepper, Tags, Command, Range, Color, Switch, Progress, Counter, Menu, Dialog, Drawer, Tooltip, Toast, Tabs, Segment, Submit, Hold, Fold, File Drop and Sidebar. Other effects stay as they are.
- `import '@rdev-studio/styles'` does not include it. With reduced motion the plates change without turning.

### Combobox

Put a labelled select inside. Options and groups become a list that can be searched by name, `data-note` or group, without case or accents. Add `data-image` for a photo. An empty option adds a clear button. The form sends the select, and native input and change events come from it. Options added later appear in the list. After you change the select from code, dispatch `change`.

```html
<rdev-combobox placeholder="Place or country"><select name="place" aria-label="Where to?"><option value=""></option><optgroup label="Mountains"><option value="etna" data-note="Italy" data-image="/photos/eruption.webp">Etna</option></optgroup></select></rdev-combobox>
```

`placeholder`. `clear-label` (Clear). `results-label` ({count} results). `empty-label` (Nothing matches “{text}”.). Shares the variables described in [Shared look](#shared-look).

### Calendar

Put two date inputs inside for a range, or one for a single day. Set `min` and `max` on the inputs or add `no-past`. People click, use the arrow keys, Page Up and Page Down, or type words such as “next weekend”, “12–18 Jan” and “3 nights from Friday”. The words are English, months and weekdays follow `locale`. `pick(text)` chooses dates from the same words and returns whether they fit. `clear()` empties both inputs.

```html
<rdev-calendar no-past><input type="date" name="from" aria-label="From"><input type="date" name="to" aria-label="To"></rdev-calendar>
```

`count` (nights) — `nights` or `days`. `sunday` starts the week on Sunday. `presets` (This weekend, Next weekend, Next week) — empty hides them. `locale` (language of the page). `placeholder`, `field-label` (Dates), `hint-label` (Now choose the last day), `back-label` (Earlier), `next-label` (Later). Shares the variables described in [Shared look](#shared-look).

### Passcode

Put one input with `maxlength` inside. Spaces and dashes in a pasted code are dropped. A full code sends `complete` with `event.detail.code`. Answer with `wait(message)`, `done(message)` or `fail(message)`, and empty it with `reset()`.

```html
<rdev-passcode><input name="code" aria-label="Six digit code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></rdev-passcode>
```

`letters` also accepts letters. `--rdev-success` (#12684a). `--rdev-error` (#b3203a). Shares the variables described in [Shared look](#shared-look).

### Stepper

Put a labelled number input inside with min, max and step. Click, hold, type, drag the number sideways, or use the arrow keys and Page Up and Page Down. `add(amount)` changes the number and returns whether it moved.

```html
<rdev-stepper><input type="number" name="people" aria-label="People" min="1" max="24" value="2"></rdev-stepper>
```

`--stepper-size` (48px). `less-label` (Less). `more-label` (More). Shares the variables described in [Shared look](#shared-look).

### Tags

Put a labelled text input inside. Its value is the list, separated by commas. Enter or a comma adds a tag, a pasted list is split, Backspace removes. A removed tag can be brought back.

```html
<rdev-tags max="7" ideas="Wildlife, Drone, Macro"><input type="text" name="topics" aria-label="Topics" value="Sunrise, Hiking"></rdev-tags>
```

`max`, `ideas`. `placeholder` (Add your own). `ideas-label` (Ideas), `remove-label` (Remove), `removed-label` ({tag} removed.), `undo-label` (Undo), `same-label` ({tag} is already on the list.), `full-label` (That is all {max}. Remove one to add another.). Shares the variables described in [Shared look](#shared-look).

### Color

Label a native color input. Separate six-digit hex swatches with spaces or commas. The # is optional. Invalid entries are skipped and invalid edits revert on blur. The host value is a lowercase hex string including #. Assign it silently or listen for native input and change events.

```html
<rdev-color swatches="#52ffc9 #9652ed #2962dc #ff6163"><input type="color" aria-label="Accent" name="accent" value="#52ffc9"></rdev-color>
```

`--color-edge` (28% currentColor). `--color-ring` (currentColor). `--color-field` (6% currentColor). `--color-ink` (inherit), the text of the field. `--color-popup` (Canvas). Add `popup` to keep the swatches in a small popup. Percentages mix with transparent.

### Range

Label a native range input and set min, max, step and value on it. Add default for a marker and chip for a number field with an optional unit. Invalid edits revert on blur. The host value is a number. An invalid marker falls back to the midpoint. Assign it silently or listen for native input and change events.

```html
<rdev-range chip default="40" unit="%"><input type="range" aria-label="Opacity" name="opacity" min="0" max="100" step="5" value="65"></rdev-range>
```

`--range-fill` (var(--rdev-accent,currentColor)). `--range-track` (22% currentColor). `--range-thumb` (white). `--range-field` (6% currentColor). `--range-ink` (inherit), the text of the number field. Percentages mix with transparent.

### Switch

Label the native checkbox. Use checked for its initial state and listen for change. Duration controls the pulse.

```html
<rdev-switch><input type="checkbox" role="switch" name="gps" aria-label="Include GPS"></rdev-switch>
```

`duration` (330, 0–900) — Duration in milliseconds. `--switch-on` (#006954, color) — On. `--switch-off` (#687374, color) — Off.

### Select Motion

Replaced by [Field](#field). It stays in the package and works as before.

Import `@rdev-studio/styles/select-motion` and put your single `<select>` directly inside `<rdev-select-motion>`. In React, use `<SelectMotion>` and pass `value`, `onChange`, `name` and other properties directly to the field. The form and the label stay plain HTML.

The customizable select centers the selected text or `selectedcontent` and a `0.75em` chevron in one row. The chevron inherits the text color and rotates on open when motion is enabled. Override `gap` on the select (default `0.625em`) or style `select::picker-icon` directly.

Style the field, the options and `select::picker(select)` in your own CSS. The effect sets the animation and `appearance: base-select` in browsers that support it. Set the time and the offset with `--select-duration` and `--select-offset`. Older browsers show the system list. With reduced motion, the transition is immediate.

### Autoplay

Import `@rdev-studio/styles/autoplay` and wrap your range inputs in `<rdev-autoplay>`. In React, use `Autoplay`. Style the pointer with `::part(pointer)` and its name tag with `::part(label)`. A drawn pointer moves the sliders and sends the same `input` events as a person. It stops at once when someone uses a mouse, touch or the keyboard, and never starts with reduced motion.

```html
<rdev-autoplay label="rdev">
  <label>Warmth <input type="range" value="30" data-autoplay="80 25"></label>
</rdev-autoplay>
```

`data-autoplay` lists the values to visit. `--rdev-accent` sets the color of the pointer.

### Forms and shared motion style

Set the tokens on a form or on a single component:

```css
form {
  --rdev-accent: #d1f68a;
  --rdev-duration: 240ms;
  --rdev-ease: cubic-bezier(.22,.75,.3,1);
}
```

- **Signature** (`@rdev-studio/styles/signature`, React: `Signature`) — put one text input or textarea inside `<rdev-signature>`. `--signature-thickness` controls the thickness of the line, and `--signature-inset` its distance from the sides of the field. Match the width of the wrapper to the field.
- **Check Trace**, replaced by [Choice](#choice) (`@rdev-studio/styles/check-trace`, React: `CheckTrace`) — put a native checkbox directly inside `<rdev-check-trace>` and connect it to a label. The effect draws its own mark; you can set the shape, background and border of the checkbox in CSS.
- **Field Note**, replaced by [Field](#field) (`@rdev-studio/styles/field-note`, React: `FieldNote`) — wrap one input, select or textarea in `<rdev-field-note>`. Set rules such as `required` on the field. The `message` attribute replaces the default browser message. Set the color of the bar with `--rdev-error`.
- **Create Preset** (`@rdev-studio/styles/preset`, React: `Preset`) — a ready form for a name, an intensity and a photo, with the look and the saving inside. It keeps presets in this browser. Set `save` on the element to a function that stores them on your server: it gets `{name, intensity, thumbnail}` and may return a promise.
- **Receipt** (`@rdev-studio/styles/receipt`, React: `Receipt`) — put an empty `<rdev-receipt></rdev-receipt>` in the form. After a successful save, set its `textContent`, or in React pass the text as a child. Empty text removes the message. `--rdev-success` controls the color of the mark.
- **File Drop** (`@rdev-studio/styles/file-drop`, React: `FileDrop`) — wrap one labeled `input[type="file"]`. Dropping a file inside the wrapper updates the native field and fires `input` and `change`. With `multiple`, all dropped files are accepted; without it, only the first. Shape the wrapper with `border-radius`.
- **Scale** (`@rdev-studio/styles/scale`, React: `Scale`) — wrap a horizontal `input[type="range"]` in `<rdev-scale>`. Set the distance between the tick marks with `--scale-step`.
- **Magnet** (`@rdev-studio/styles/magnet`, React: `Magnet`) — put labels inside `<rdev-magnet>`, each with a directly nested radio button of the same name. Name the group with a fieldset and a legend. The highlight takes the shape of the label. Set its opacity with `--magnet-strength` (0–1, default 0.2) or the React `strength` prop. Magnet uses light DOM and low-specificity `:where()` rules, so page CSS can style the highlight directly with `rdev-magnet > label:has(> :checked)::before`.

In React, pass the state, the control ref and onChange to the native field. HTML and JSX examples are in the Code section. The reduced motion preference turns the animations off but still marks the active field or the selected value.

## React and TypeScript

In an app with React 18 or 19, import components from `@rdev-studio/styles/react`. Styles and the registration of the matching HTML element are included. The adapter has TypeScript declarations and passes `children`, `ref`, `className` and `style`, including CSS variables such as `--rdev-accent`. Server rendering sends the content, and the browser turns on the interaction after mounting.

```jsx
import { Slats } from '@rdev-studio/styles/react'

export function Photo({horizontal = false}) {
  return (
    <Slats orientation={horizontal ? 'horizontal' : 'vertical'} count={9}>
      <img src="/balloons.jpg" alt="Hot air balloons" />
    </Slats>
  )
}
```

| Component | Content | Effect props |
| --- | --- | --- |
| Fluid | Hero content | strength, swirl, fade, speed, from, to, ground |
| Beams | Hero content | origin, spread, length, speed, strength, color, accent |
| Badge | Front and optional child with slot="back" | length, gravity, damping, strapText, strap, ink |
| Arc | Photos or links | bend, gap, autoplay, status |
| Rotor | Words | effect, interval, stagger, duration, background, padding |
| Bubble | Buttons or links | value, goo, duration, color, ink, background, onChange |
| CardFan | Any number of cards | track, fit |
| FragmentCard | One photo | gap, rotation, speed, glow, lightning, paused, color |
| Spotlight | Text or headings | radius (px), softness (%), color, ink |
| Button | One button or link | kind, size, icon |
| Choice | Labels with checkboxes or radio buttons | card |
| Label, Alert | Text | tone |
| SelectMotion | A native select with options | duration (ms), offset (px) |
| Raster | One photo | cell (px), radius (px) |
| Diorama | One photo | tilt (degrees), depth (px) |
| Prism | One photo | angle, band, depth, spectrum, preview |
| Ripple | Text or headings | radius (px), strength (px) |
| Echo | Text or headings | radius (px), spread (px), leftColor, rightColor |
| Slats | One photo | orientation, count |

React is an optional dependency. In HTML apps, keep importing `@rdev-studio/styles` or a single effect.

<a id="buttons"></a>

## Button effects

Wrap a native button or link in light DOM. Use buttons for form actions and groups. Settings are read on connection. Keep the accessible name on the control. Press uses `rdev-press-button` and React `PressButton` to coexist with the photo effect.

### Roll

`<rdev-roll><button type="button">Browse prints</button></rdev-roll>`

Use direct text beside an optional decorative SVG. The original label supplies the accessible name.

`--roll-focus` (Highlight) — Focus color.

### Shine

`<rdev-shine><button type="button">Gift card</button></rdev-shine>`

Move the pointer to tilt the surface. Keyboard focus sweeps the highlight.

`--shine` (#fff4) — Shine color.

### Press

`<rdev-press-button><button type="button">Skip 15 s</button></rdev-press-button>`

Press with a pointer, Enter or Space. Release, blur or cancel to spring back.

`--ring` (currentColor) — Ring color.

### Burst

`<rdev-burst><button type="button" aria-pressed="false">Save</button></rdev-burst>`

Include aria-pressed to toggle and fill a decorative SVG. Omit it to burst on every click. Read the updated state on wrapper click.

`shape` (spark) — Choose the shape. spark, star, dot. `--burst` (currentColor) — Burst color. `--spark` (currentColor) — Spark color.

### Hold

`<rdev-hold><button type="button">Hold to delete</button></rdev-hold>`

Bind the action only to the bubbling confirm event (React onConfirm). Early release cancels. Click defaults are prevented. Instructions and confirmation are announced politely.

`duration` (1300) — Hold time in milliseconds. 400–10000. `--fill` (currentColor) — Fill color. `--confirmed` (#155843) — Confirmed color.

### Submit

`<rdev-submit><button type="submit">Subscribe</button></rdev-submit>`

Set action(signal) to return a promise. Removal aborts the signal. Without action call done() or fail() after click via the element or React ref. Submit checks validity and prevents native submission. A polite status announces progress and the button resets 1.6 seconds after feedback.

`--mark` (white) — Mark color. `--error` (#a51e39) — Error color.

### Segment

`<rdev-segment role="group" aria-label="Billing"><button type="button" aria-pressed="true" value="month">Monthly</button><button type="button" value="year" aria-pressed="false">Yearly</button></rdev-segment>`

Label the group. The first enabled pressed button wins, otherwise the first enabled button. Click or use arrows. The bubbling change event (React onChange) exposes detail.value from the button value or trimmed text.

`--track` (#ddd) — Track color. `--pill` (#222) — Pill color. `--selected` (white) — Selected color.

### Morph

`<rdev-morph><button type="button" aria-label="Playback" aria-pressed="false" aria-expanded="false"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M5 3L21 12L5 21Z" fill="currentColor"/></svg></button></rdev-morph>`

Supply a direct decorative SVG fallback and a stable aria-label. Menu uses aria-expanded. Play and plus use aria-pressed. If both are present both update on click.

`icon` (menu) — Choose the icon. menu, play, plus. `--morph-focus` (Highlight) — Focus color.

### Trace

`<rdev-trace><button type="button">Share</button></rdev-trace>`

Use a uniform corner radius. Pointer entry sets the origin. Keyboard focus draws the outline.

`--trace` (currentColor) — Trace color.

## Ready sections

Whole parts of a page, built from the elements above. Each kind is an element of its own: import it, put the content inside and choose a `layout`. The code to copy is on the site and in `examples/sections`.

```html
<script type="module">import '@rdev-studio/styles/sections/call-to-action'</script>

<rdev-call-to-action layout="shout">
  <h2>The next clear night is in February</h2>
  <rdev-button size="large"><a href="#">Hold a place</a></rdev-button>
</rdev-call-to-action>
```

In React: `import { CallToAction, Button } from '@rdev-studio/styles/react'`.

| Section | Layouts |
| --- | --- |
| [Heroes](https://effects.rdev.website/effects/heroes/) | Peak, Yellow wall, Growing photo, Pick a night, Board, Card fan |
| [Features](https://effects.rdev.website/effects/features/) | Mosaic, Night by the hour, Ledger, Programme |
| [Pricing](https://effects.rdev.website/effects/pricing/) | Joined columns, Build your trip, Compare |
| [Testimonials](https://effects.rdev.website/effects/testimonials/) | One big voice, Postcards, Guest book |
| [Galleries](https://effects.rdev.website/effects/galleries/) | Even rows, Sideways walk, Pile of prints |
| [FAQ](https://effects.rdev.website/effects/faq/) | Side by side, By topic, All open, Short answers |
| [Contact](https://effects.rdev.website/effects/contact/) | Photo and form, Big address |
| [Call to Action](https://effects.rdev.website/effects/call-to-action/) | Shout, Under the lights, One line, Board |

Every section reads the same variables, set on it or anywhere above it: `--rdev-accent`, `--rdev-on-accent`, `--rdev-paper`, `--rdev-ink`, `--rdev-pop`, `--rdev-on-pop` and `--rdev-radius`. Contact and Call to Action also read `--rdev-error` and `--rdev-error-soft`. Set them once on `:root` and all sections match. Fonts come from your page; `--rdev-font-title` sets another one for headings. Ordinary rules such as `rdev-heroes h1 { … }` change the rest; where the library uses a longer selector, repeat it.

Sections also wear the [Flap look](#flap): import `@rdev-studio/styles/flap` and set `look="flap"`, `flap coal` or `flap pine` on the section or on any parent.

The forms check themselves in the browser. Sending and checking on the server is your part.

## Ready pages

Four whole sites built from the same elements: `rdev-club`, `rdev-company`, `rdev-shop` and `rdev-desk` (the App Panel), each from `@rdev-studio/styles/sections/…`. Copy the code page by page from the site or from `examples/pages`. The product page of the shop takes its things from the `goods` property.

| Site | Pages |
| --- | --- |
| [Music Club](https://effects.rdev.website/effects/club/) | Home |
| [Company Site](https://effects.rdev.website/effects/company/) | Home, Northern lights, Cabin weekend, Long winter, Contact |
| [Shop](https://effects.rdev.website/effects/shop/) | All things, One thing |
| [App Panel](https://effects.rdev.website/effects/app/) | Tonight, Bookings, Settings |

The pages link to each other as `index.html`, `lights.html`, `product.html` and so on. Save them under these names or change the links to your own addresses. Music Club wears Flap from the start and brings it along; `--club-title` names the font of its headings, Sofia Sans Extra Condensed by default, which you load yourself. The others read the variables of the sections; the app panel also reads `--rdev-success`, `--rdev-warning` and their `-soft` colors. Prices, the bag and changes in the panel live in the browser only: saving and checking them on the server is your part.
