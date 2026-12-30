# Changelog

## Unreleased

- The home page lists Sections and Pages too, each with a live preview, so it matches the menu.

## 0.49.1

- Two or more components copied with shadcn build together in a TypeScript project. Each file repeated a type that TypeScript allows only once. Board and Create Preset no longer arrive with a syntax error.

## 0.49.0

- Music Club, a whole page in the Flap look: tonight's act on a wall of plates, the programme, tickets, house rules and a goodbye that turns under your hand. Import `@rdev-studio/styles/sections/club`, or take `Club` in React.

- Board, a new element: words and photos on plates that turn over, as at a station. `<rdev-board tone="4">Yes</rdev-board>` writes a single word in a line of text.

- Card Fan Hero and Create Preset have short code too: `<rdev-heroes layout="fan">` and the new element `<rdev-preset>`, with nothing but an import and your content. Set `save` on the form to store presets on your server.

- Five new layouts: Board and Card fan in Heroes, Programme in Features, Short answers in FAQ and Board in Call to Action.

- The ready sections wear the Flap look. Pick it under Look on the page of a section, or set `look="flap"`, `flap coal` or `flap pine` on the section or on any parent.

- In the Flap look a plate that leaves no longer shows a line above itself, and the words of a question stay readable until it is gone.

- Chart and Sidebar no longer report a ResizeObserver error in Safari.

## 0.48.1

- Version 0.48.0 was not published. Its changes arrive with this one.

- The large address in Contact, the filters in Shop and the price row of a trip fit a narrow phone also with a wide font.

## 0.48.0

- The code to copy is short now: an import and your content, for all 108 elements. There are no classes and no CSS to clean up; the finished look comes with the element. A setting appears in the code when it differs from the library.

- The look is yours to change: a rule with two tags such as `rdev-bento article { … }` wins, and a class on a tag turns the look off there. See [Finished look](docs/EFFECTS.md#finished-look).

- The ready sections and the three whole sites are elements now, so their code is an import and the content, half as long as before. Import `@rdev-studio/styles/sections/heroes`, `features`, `pricing`, `testimonials`, `galleries`, `faq`, `contact`, `call-to-action`, `company`, `shop` or `desk`, or take `Heroes`, `Features` and so on in React. Colors come from the `--rdev-` variables, fonts from your page. Sections you copied earlier work as before.

- A link clicked in the preview of a whole site before its photos are loaded also turns the switch and the code.

- Roll, Shine, Press, Burst, Hold, Submit, Morph, Trace and Spill take a Button inside: `<rdev-shine><rdev-button><button>…</button></rdev-button></rdev-shine>`.

- Dock has `colorful`: a different background for each icon. Toss takes `--pill-1` to `--pill-4` for its plain buttons.

- Color and Range take `--color-ink` and `--range-ink` for the text on a dark field.

- Swell keeps its letters still: they no longer tremble while the weight changes.

- **Changed look:** elements with plain tags inside, without a class and without CSS of your own, used to look bare and now look finished. This concerns the effects that arrange your content, the backgrounds with a heading inside, Menu, Fold, Segment, Magnet and File Drop. The ready sections and sites stay as they were. To keep an element bare, give it a class.

## 0.47.0

- Flap, a dark look for 39 elements. Add `import '@rdev-studio/styles/flap'` and `look="flap"` on an element or on any parent: values sit on plates that turn over when they change. Two more color sets, `flap coal` and `flap pine`, and variables for your own. Pick it under Look on the page of an element.

- Table sorts also when you click the arrow next to a column name.

- Sidebar takes `--sidebar-paper` for the background of the menu.

## 0.46.0

- Three whole sites in a new gallery category, Pages: Company Site, Shop and App Panel, ten pages together. Click through them in the preview, pick colors and copy each page for HTML, React, Vue or Svelte.

- Chart draws bars or lines from an ordinary table, with one or two series, negative values and gaps. Arrow keys read the values, and a button shows the table.

- Counter shows its `prefix` in Vue too.

- Sidebar no longer changes a Dialog or a Drawer placed inside its page.

- The Features and FAQ sections now promise the same thing for a night without lights.

## 0.45.0

- Twenty-four ready sections: Heroes, Features, Pricing, Testimonials, Galleries, FAQ, Contact and Call to Action, each with two to four layouts. They are built from the elements of the library. Pick a layout and colors on the page, then copy the whole section for HTML, React, Vue or Svelte.

- The gallery section Templates is now called Sections. Its address stays the same.

## 0.44.1

- Version 0.44.0 was not published. Its changes arrive with this one.

- In Safari, the effects menu no longer jumps to the category under a resting mouse while you use the keyboard.

## 0.44.0

- Nine page parts: Header, Footer, Grid, Carousel, Table, Breadcrumbs, Pagination, Skeleton and Empty. They wrap ordinary HTML, adapt to the space they get and share the look of the basics.

- Menu, Dialog, Drawer, Toast, Tooltip and Segment follow `--rdev-accent`, `--rdev-paper`, `--rdev-ink` and `--rdev-radius` when you set them. Hold and Submit follow `--rdev-success` and `--rdev-error`. Without these variables they look as before.

## 0.43.1

- Version 0.43.0 was not published. Its changes arrive with this one.

## 0.43.0

- Seven basics for forms and pages: Button, Field, Choice, Card, Label, Alert and Avatar. They wrap ordinary HTML and share the look of Combobox and Calendar. Two new variables, `--rdev-pop` and `--rdev-on-pop`, color the block that slides in.

- Field replaces Field Note and Select Motion, and Choice replaces Check Trace. The three older elements stay in the package and work as before. Their pages lead to the new ones.

- Copying Combobox, Calendar, Command, Passcode, Stepper or Tags with shadcn works again. The React file lacked two helpers, and `onRun` and `onComplete` were not connected.

- The gallery sections Buttons and Cards are now called Button effects and Card effects. Their addresses stay the same.

## 0.42.1

- Version 0.42.0 was not published. Its changes arrive with this one.

- Long effect names fit beside the star also where the system draws letters a little wider.

## 0.42.0

- Six new elements. Combobox makes a select searchable, with photos and notes. Calendar picks a range of days by clicks, keys or words such as “next weekend”. Passcode takes a code and shows waiting, success and failure. Stepper changes a number by click, hold, typing or dragging. Tags edits a list separated by commas. Command finds and runs any command from the keyboard.

- The six share one look: `--rdev-accent`, `--rdev-on-accent`, `--rdev-paper`, `--rdev-ink` and `--rdev-radius`. Set them once and all follow.

- Long effect names no longer break inside a word on effect pages.

- The number beside Range and the hex field in Color now follow a clicked reset button.

- The site has three looks: Block, the current one, Soft with pale colors and round corners, and Night. The switch is in the header, in the phone menu and in the search, and the browser remembers the choice. Previews keep their own colors; in Soft and Night the gallery shows them calmer until you point at them.

- Links to the Riftroom theme are hidden for now. The theme stays in the package and at its address.

## 0.41.2

- The home page opens with Trail, which stays smooth on computers without a graphics card. Fluid comes second.

- Versions 0.41.0 and 0.41.1 were not published. Their changes arrive with this one.

## 0.41.0

- The home page is new. Its opening switches between Fluid, Squish, Peek, Aurora and Trail, one photo shows five effects side by side, and every category has a live preview. Tune it by eye gives complete code for HTML, React, Vue and Svelte that looks exactly like the preview. The page for missing addresses has the same look.

- All site pages have a new look with one color for each job: lilac to find, rose to name, mint to change and plum for code. A side menu lists every category and its effects. Preview, Customize and code are visible together, and Show more gives the code most of the screen.

- The eleven interface tiles in the gallery, from Range to Transition, have their own background colors and play by themselves while on screen. The older form tiles have their own colors too.

- The bars of the logo in the header and footer slide in a short wave and change color on hover and keyboard focus.

- Photo effects stand on the color of their preset, in the preview and in the copied code. The background switch still offers dark and light.

- Every effect page has its own picture for shared links.

- Color and Range keep their text readable on the dark Night preset, in the preview and in the copied code.

## 0.40.0

- Every effect page now has Customize with presets, undo and redo, Shuffle locks, shareable settings, comparison and live code. Edit headlines, captions and words in Expand, Assemble, Cipher, Swell, Ticker, Rotor, Flow, Echo, Ripple, Card Fan Hero, Aurora, Dots, Fluid, Beams, Contour and Warp. Primary site buttons now use a light background.

- Card Fan Hero and Create Preset open in StackBlitz as complete projects. Exported projects keep the text size of the preview.

- Every effect has a short example that looks like its preview, with the styles, photos and script it needs. Open in StackBlitz opens the same code in HTML, React, Vue or Svelte. Copied HTML imports the effect from the npm package, like the other formats.

- How to use is rewritten in plain language on every effect page.

- Previews show the button colors made for them again, such as the red Hold and the white text on the chosen Segment.

- Effect pages show code in one place: the Code tab, next to Customize, with HTML, React, Vue, Svelte and the source files. How to use and Settings share one section below, which also lists the child attributes and CSS that shape the effect. On phones a small preview stays above Customize. Contour has a background color in Customize.

- Copied examples include the labels, form logic and styles they need. Autoplay examples update the photo in HTML, React, Vue and Svelte.

- Customize covers every setting of its effect except Canopy `scroller` and Bubble `value`. The code follows edited content.

- Customize can edit the preview content: words, headline, shapes and pill colors in Toss, and photos and text in Peek, Roll, Press Button, Pointer, Glimpse, Trail and Roam. Open in StackBlitz exports those edits.

- Sidebar has `--sidebar-highlight-ink` (currentColor) for the text of the active row, so a dark highlight stays readable.

- Added Range with a default marker, optional number chip and unit, and Color with hex editing and suggested swatches, which `popup` keeps in a small popup (`--color-popup`). Both include React wrappers and Riftroom colors.

## 0.39.0

- React types accept `commandFor` and `command` on buttons, so the Dialog example type-checks.
- Contour reads its sample pixel without a Chrome performance warning.
- New `npm run test:react` checks the copied React code of every effect in a blank React project.
- Added Tabs (`selected`), Menu (`align`) and Drawer (`side`) with React adapters, gallery demos and Riftroom studio examples.
- Check Trace uses `--check-trace-fill` (transparent) for the checked background and `--rdev-accent` for the mark. Fold uses `--fold-shadow` (#041614) for the gradient.
- Riftroom’s Get code dialog includes the full sheet for npm and CDN use, plus a React example.
- The Riftroom page uses the same site header as the gallery, with a theme toolbar below it.

## 0.38.0

- Centered Select Motion labels and chevrons, matched the arrow to the text color and styled Riftroom menu spacing, hover and selection in both modes.
- Added the optional Riftroom theme with light and dark palettes, three accents and CSS primitives for buttons, fields, status and layout.
- New Riftroom page with the component sheet, a settings example and a code dialog, linked as Themes in the site header and footer.
- Added `--dialog-paper`, `--dialog-ink`, `--switch-thumb`, `--check-trace-size`, `--toast-hover`, `--rdev-button-height` and `--rdev-button-width` for theming.
- Toast buttons are no longer underlined and show a soft background on hover.

## 0.37.0

- Added Dialog with `duration`, `--dialog-veil`.
- Added Tooltip with `delay`, `--tooltip-paper`, `--tooltip-ink`.
- Added Toast with `duration`, `--toast-paper`, `--toast-ink`.
- Added Switch with `duration`, `--switch-on`, `--switch-off`.
- Added Progress with `duration`, `--progress-fill`, `--progress-done`.
- Added Transition with `duration`, `--transition-rise`.

## 0.36.0

- Added Roll, Shine, Press (PressButton), Burst, Hold, Submit, Segment, Morph and Trace with color controls, shape, duration and icon settings, React adapters, previews and registry entries.
- Added Pointer, Tug, Glimpse, Trail, Peek, Wake, Toss and Roam with React components, gallery previews and registry entries.
- New Cursor and Buttons categories in the Effects menu.
- StackBlitz projects load the photos of Chapters again.

## 0.35.0

- Added Sideways, Sidebar, Bento, Chapters, Expand, Curtain and Squish with React adapters, live examples and registry components.

## 0.34.0

- Added Canopy, Spill, Reveal, Pile, Split, Fold and Drift custom elements and React components.

## 0.33.0

- Added Fluid, Beams, Badge, Arc, Rotor and Bubble custom elements and React components.

## 0.32.0

- Added Contour, Warp, Swell, Ticker, Dock and Orbit with React components and gallery variants.
- Fixed `<Counter prefix>` in React 19, where it stopped the whole component tree.
- Fixed the Counter prefix and suffix leaving the line of the digits with a larger line height.
- Open gallery examples with the selected settings in StackBlitz for HTML and React.
- Copy standalone React components and bundled custom elements with shadcn from each effect’s Guide tab.

## 0.31.0

- Added Dots, Aurora, Assemble, Cipher, Counter and Stack with React adapters and live gallery variants.
- Text effects play again when you point at their gallery tile.
- Hologram accepts a CSS image in `--holo-image` (React prop `image`) to replace the pattern.
- Added `--bevel-color`, `--fragment-color` and `--aperture-color` with React prop `color` and live preview controls.
- Exposed Autoplay’s `::part(pointer)` and `::part(label)`.
- Added Magnet highlight strength and CSS parts for Hologram and Card Fan.
- Added the `fit` attribute to Card Fan. It accounts for wide angles and never enlarges cards beyond `--fan-card` or the default `min(38vw, 200px)`.

## 0.30.0

- Renamed the npm package to `@rdev-studio/styles` and added copyable npm and plain HTML examples.
- Added page addresses, browser tests and the MIT licence.
- Added a custom 404 page, sitemap, search engine files and hosting rules.
- Added contributor and release guides and manual FTPS deployment with launch checks.

## 0.28.0

- Tightened the type and element scale.
- Fixed previews that were cut off.

## 0.27.0

- Added Flow and Autoplay.
- Added a live code section and restyled code panels.

## 0.26.0

- Added Glow.
- Fixed cropped photos in Slats.

## 0.25.1

- Fixed nested controls, cropped photos and state after reconnecting.

Earlier versions through 0.25.0 introduced the live gallery, Hologram, Card Fan and a hero template.
