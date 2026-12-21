# Style families

A family pairs CSS tokens and plain HTML primitives with a palette for motion elements.
[Riftroom](https://effects.rdev.website/themes/riftroom/) is the first family.
Load its sheet once and put the attribute on any container, including `html`.
Sibling containers can use independent palettes. Nested Riftroom roots reset the
mode to light unless specified and inherit the accent pair.

## Install

```sh
npm install @rdev-studio/styles
```

```js
import '@rdev-studio/styles/themes/riftroom.css'
import '@rdev-studio/styles/spill'
```

Only import the elements you use. The primitives work without JavaScript.
To copy the CSS with shadcn, run
`npx shadcn@latest add https://effects.rdev.website/r/riftroom.json`
and link or import the resulting `themes/riftroom.css`.

```html
<section data-rdev-theme="riftroom" data-rdev-mode="dark" data-accent="Indigo">
  <label class="rdev-field">Email
    <input class="rdev-control" type="email" aria-describedby="hint">
    <span class="rdev-hint" id="hint">Use your work address.</span>
  </label>
  <rdev-spill><button type="button" class="rdev-button" data-kind="secondary">Invite</button></rdev-spill>
</section>
```

In React use plain classes inside any themed container, for example
`<section data-rdev-theme="riftroom"><button className="rdev-button" data-kind="primary">Save</button></section>`.
Existing motion adapters work unchanged.

## Primitives

| Class | Usage |
| --- | --- |
| `.rdev-button` | Button or link. Choose `data-kind` of `primary` (42px), `secondary`, `ghost` (default) or `danger`. Use `data-size="md"` or omit for regular size, `sm` for 32px. Add `data-icon` and an accessible name for a square icon. |
| `.rdev-field` | Grid label containing a control and supporting text. |
| `.rdev-control` | Text input, textarea or select. |
| `.rdev-choice` | Native radio or checkbox with a label. |
| `.rdev-hint`, `.rdev-error` | Connect help and validation messages via `aria-describedby`. |
| `.rdev-card` | Padded surface for related content. |
| `.rdev-badge`, `.rdev-alert` | Short status or block message. Set `data-tone` to `neutral` (default), `info`, `success`, `warning` or `danger`. Use live region semantics when needed. |
| `.rdev-separator` | Horizontal rule. |
| `.rdev-avatar` | Circular image or initials. |
| `.rdev-skeleton` | Still placeholder line. Mark the loading region `aria-busy="true"`. |

Use `select.rdev-control` for a native menu with a single CSS chevron. Wrap it in `<rdev-select-motion>` and load the effect for a rotating chevron in browsers with customizable selects. Both arrows follow the field text color. The custom menu sits 4px from the field, with rounded rows, a soft hover background and a checked row using the accent and its contrasting text color. Other browsers keep the system menu.

Keyboard focus shows an offset outline. Native disabled controls dim.
Controls show a danger border for `:user-invalid` or `aria-invalid="true"`.
Buttons show an inset edge on hover. Toast actions have no underline or hover
ring and use a soft background. Segment and Toast buttons opt in automatically.

## Tokens

Light and Pine are the defaults. Set `data-rdev-mode="dark"` on the theme root.
Set `data-accent` there to `Pine`, `Indigo` (#404e95 / #b6c3ff) or
`Clay` (#923e27 / #ffb194). Riftroom is designed with Funnel Sans, which the package does not include. Load it from Google Fonts or self-host it; without it the theme falls back to the system font:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Sans:wght@400..700&family=JetBrains+Mono:wght@400&display=swap">
```

The "Get code" dialog on the Riftroom page has a complete page for CDN use, imports for bundlers and a React example.

| Token | Purpose | Light | Dark |
| --- | --- | --- | --- |
| `--rr-bg` | Canvas | #f4f3ec | #171e1b |
| `--rr-surface` | Cards and controls | #fffef7 | #222c27 |
| `--rr-ink` | Text | #20251f | #faf8ed |
| `--rr-muted` | Hints | #53594f | #bec8bf |
| `--rr-border` | Dividers | #cccfc4 | #414e47 |
| `--rr-edge` | Control outlines | #787e73 | #929f96 |
| `--rr-accent` | Primary actions | #234f42 | #9bdfbe |
| `--rr-accent-ink` | Text on accent | white | #15201b |
| `--rr-thumb` | Checked switch | white | #15201b |
| `--rr-highlight` | Burst | #fb6537 | #fb6537 |
| `--rr-danger` | Errors | #aa3824 | #ff9985 |
| `--rr-success` | Completion | #216444 | #94ddb4 |
| `--rr-warning` | Warnings | #86400c | #ffb875 |
| `--rr-focus` | Keyboard outline | 3px solid #2966cd | 3px solid #90bdff |
| `--rr-shadow` | Elevation | 0 6px 20px #20251f09 | 0 6px 20px #0002 |
| `--rr-small` | Control radius | 9px | 9px |
| `--rr-large` | Card radius | 22px | 22px |
| `--rr-pill` | Button radius | 99px | 99px |
| `--rr-font` | Type family | "Funnel Sans", system-ui, sans-serif | "Funnel Sans", system-ui, sans-serif |
| `--rr-height` | Regular minimum height | 38px | 38px |
| `--rr-space` | Spacing unit | 8px | 8px |
| `--rr-duration` | Shared timing, 0ms with reduced motion | 240ms | 240ms |
| `--rr-ease` | Shared easing | cubic-bezier(.22,.75,.3,1) | cubic-bezier(.22,.75,.3,1) |

## Hooks

The root passes the accent to `--rdev-accent`, `--switch-on`, `--progress-fill`,
`--spill-color` and `--pill`. Progress finishes in the success color.
Toast and Tooltip invert ink and canvas. Shared duration and easing reach
elements using `--rdev-duration` and `--rdev-ease`. Dedicated timings stay intact.

| New property | Default outside Riftroom | Inside Riftroom |
| --- | --- | --- |
| `--dialog-paper` | #fffef7 | Surface |
| `--dialog-ink` | inherit | Ink |
| `--switch-thumb` | white | Checked thumb token |
| `--check-trace-size` | 1.15em | 24px |
| `--toast-hover` | color-mix(in srgb, currentColor 14%, transparent) | Same soft hover |
| `--rdev-button-height` | 44px | Minimum set by button height |
| `--rdev-button-width` | 44px | Minimum 32px |

The size hooks apply to Roll, Shine, Press Button, Trace, Hold, Submit and Segment.
Override tokens on each root so inherited effect properties resolve there.
Declare your layer after Riftroom, or establish the order before importing.

```css
@layer riftroom, brand;
@layer brand {
  [data-rdev-theme="riftroom"] { --rr-accent: #573499; --rr-small: 4px; }
  [data-rdev-theme="riftroom"][data-rdev-mode="dark"] { --rr-accent: #ccbaff; }
}
```

## Riftroom navigation and choices

Tabs uses `--tabs-color` (accent), `--tabs-edge` (border) and `--tabs-gap` (20px). Menu maps `--menu-paper`, `--menu-ink`, `--menu-edge` and `--menu-danger` to surface, ink, border and danger. Drawer uses `--drawer-paper` (surface), `--drawer-ink` (ink), `--drawer-veil` (dialog veil) and `--drawer-width` (420px). All three inherit `--rdev-duration` and `--rdev-ease`.

Canopy uses `--canopy-background` (surface), `--canopy-ink` and `--canopy-top-ink` (ink). Fold uses border, accent, muted and ink. Choices use the soft hover outline. Checked marks use accent ink over accent.

Check Trace uses `--check-trace-fill` (transparent) for the checked background and `--rdev-accent` for the mark. Fold uses `--fold-shadow` (#041614) for the gradient.
