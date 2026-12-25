import {artArea} from '../holo-card.js'
import {addContent} from './content.js'
import {properties} from '../props.js'
import {flapped} from '../../effects/flap/flap.js'
import {sections, siteColors, firstLayout} from '../sections.js'

export const panels = {
  "tabs": {
    controls: [
      {name: "selected", label: "Selected", type: "range", min: 0, max: 2, step: 1, unit: "", group: "Behavior"},
      {name: "--tabs-gap", label: "Gap", type: "range", min: 0, max: 60, step: 1, unit: "px", group: "Behavior"},
      {name: "--tabs-edge", label: "Edge", type: "color", alpha: "55", group: "Color"},
      {name: "--tabs-color", label: "Color", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Tabs", tint: ["#888888", "#234f42"], values: {selected: 0, "--tabs-gap": 20, "--tabs-edge": "#888888", "--tabs-color": "#234f42"}},
      {name: "Indigo", tint: ["#4a45c4", "#c7c9e8"], values: {"selected": 1, "--tabs-gap": 28, "--tabs-edge": "#c7c9e8", "--tabs-color": "#4a45c4"}},
      {name: "Clay", tint: ["#b4532a", "#d9c7b8"], values: {"selected": 2, "--tabs-gap": 16, "--tabs-edge": "#d9c7b8", "--tabs-color": "#b4532a"}},
    ],
  },
  "menu": {
    controls: [
      {name: "align", label: "Align", type: "choice", options: {start: "Start", end: "End"}},
      {name: "--menu-paper", label: "Paper", type: "color"},
      {name: "--menu-ink", label: "Ink", type: "color"},
      {name: "--menu-edge", label: "Edge", type: "color", alpha: "55"},
      {name: "--menu-danger", label: "Danger", type: "color"},
    ],
    presets: [
      {name: "Menu", tint: ["#ffffff", "#000000"], values: {align: "end", "--menu-paper": "#ffffff", "--menu-ink": "#000000", "--menu-edge": "#888888", "--menu-danger": "#c43c27"}},
      {name: "Night", tint: ["#1b2230", "#9cc4ff"], values: {"align": "end", "--menu-paper": "#1b2230", "--menu-ink": "#eef3fb", "--menu-edge": "#3a465c", "--menu-danger": "#ff8a7a"}},
      {name: "Sand", tint: ["#fbf5ea", "#b3402a"], values: {"align": "start", "--menu-paper": "#fbf5ea", "--menu-ink": "#3b2f22", "--menu-edge": "#e1d3bd", "--menu-danger": "#b3402a"}},
    ],
  },
  "drawer": {
    controls: [
      {name: "side", label: "Side", type: "choice", options: {left: "Left", right: "Right", bottom: "Bottom"}, group: "Behavior"},
      {name: "--drawer-width", label: "Width", type: "range", min: 200, max: 800, step: 10, unit: "px", group: "Behavior"},
      {name: "--drawer-paper", label: "Paper", type: "color", group: "Color"},
      {name: "--drawer-ink", label: "Ink", type: "color", group: "Color"},
      {name: "--drawer-veil", label: "Veil", type: "color", alpha: "88", group: "Color"},
    ],
    presets: [
      {name: "Drawer", tint: ["#ffffff", "#000000"], values: {side: "right", "--drawer-width": 420, "--drawer-paper": "#ffffff", "--drawer-ink": "#000000", "--drawer-veil": "#091511"}},
      {name: "Night", tint: ["#161d2b", "#9cc4ff"], values: {"side": "right", "--drawer-width": 380, "--drawer-paper": "#161d2b", "--drawer-ink": "#eef3fb", "--drawer-veil": "#05080f"}},
      {name: "Sheet", tint: ["#fffaf0", "#c08a3e"], values: {"side": "bottom", "--drawer-width": 420, "--drawer-paper": "#fffaf0", "--drawer-ink": "#2c2418", "--drawer-veil": "#2c2418"}},
    ],
  },
  "dialog": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 0, max: 1200, step: 10, unit: "ms"},
      {name: "--dialog-veil", label: "Backdrop", type: "color", alpha: "88"},
      {name: "--dialog-paper", label: "Panel", type: "color"},
      {name: "--dialog-ink", label: "Panel text", type: "color"},
    ],
    presets: [
      {name: "Dialog", tint: ["#111827"], values: {duration: 310, "--dialog-veil": "#111827"}},
      {name: "Quick", tint: ["#0b1220", "#9cc4ff"], values: {"duration": 160, "--dialog-veil": "#0b1220"}},
      {name: "Slow", tint: ["#2a1f3d", "#c4a8ff"], values: {"duration": 700, "--dialog-veil": "#2a1f3d"}},
    ],
  },
  "tooltip": {
    controls: [
      {name: "delay", label: "Delay", type: "range", min: 0, max: 2000, step: 10, unit: "ms"},
      {name: "--tooltip-paper", label: "Background", type: "color"},
      {name: "--tooltip-ink", label: "Text", type: "color"},
    ],
    presets: [
      {name: "Tooltip", tint: ["#172223", "#ffffff"], values: {delay: 360, "--tooltip-paper": "#172223", "--tooltip-ink": "#ffffff"}},
      {name: "Light", tint: ["#ffffff", "#1b2230"], values: {"delay": 200, "--tooltip-paper": "#ffffff", "--tooltip-ink": "#1b2230"}},
      {name: "Indigo", tint: ["#4a45c4", "#ffffff"], values: {"delay": 500, "--tooltip-paper": "#4a45c4", "--tooltip-ink": "#ffffff"}},
    ],
  },
  "toast": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 1500, max: 60000, step: 10, unit: "ms"},
      {name: "--toast-paper", label: "Background", type: "color"},
      {name: "--toast-ink", label: "Text", type: "color"},
      {name: "--toast-hover", label: "Button hover", type: "color"},
    ],
    presets: [
      {name: "Toast", tint: ["#182021", "#ffffff"], values: {duration: 6000, "--toast-paper": "#182021", "--toast-ink": "#ffffff"}},
      {name: "Light", tint: ["#ffffff", "#1b2230"], values: {"duration": 4000, "--toast-paper": "#ffffff", "--toast-ink": "#1b2230"}},
      {name: "Pine", tint: ["#234f42", "#f3fbf7"], values: {"duration": 8000, "--toast-paper": "#234f42", "--toast-ink": "#f3fbf7"}},
    ],
  },
  "color": {
    controls: [
      {name: "swatches", label: "Swatches", type: "text", swatches: true},
      {name: "popup", label: "Popup", type: "toggle"},
      {name: "--color-edge", label: "Edge", type: "color"},
      {name: "--color-ring", label: "Ring", type: "color"},
      {name: "--color-field", label: "Field", type: "color"},
      {name: "--color-popup", label: "Popup fill", type: "color"},
    ],
    presets: [
      {name: "Pine", tint: ["#787e73", "#234f42"], values: {swatches: "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#787e73", "--color-ring": "#234f42", "--color-field": "#fffef7"}},
      {name: "Night", tint: ["#3a465c", "#9cc4ff"], values: {"swatches": "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#3a465c", "--color-ring": "#9cc4ff", "--color-field": "#101827"}},
      {name: "Clay", tint: ["#c9b7a6", "#b4532a"], values: {"swatches": "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#c9b7a6", "--color-ring": "#b4532a", "--color-field": "#fff8f1"}},
    ],
  },
  "combobox": {
    controls: [
      {name: "placeholder", label: "Placeholder", type: "text", max: 40},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"placeholder": "Place or country", "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"placeholder": "Place or country", "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"placeholder": "Place or country", "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "calendar": {
    controls: [
      {name: "count", label: "Count", type: "choice", options: {nights: "Nights", days: "Days"}, group: "Behavior"},
      {name: "sunday", label: "Start on Sunday", type: "toggle", group: "Behavior"},
      {name: "no-past", label: "Block past days", type: "toggle", group: "Behavior"},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"count": "nights", "sunday": false, "no-past": true, "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"count": "nights", "sunday": false, "no-past": true, "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"count": "nights", "sunday": false, "no-past": true, "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "command": {
    controls: [
      {name: "inline", label: "Always open", type: "toggle", group: "Behavior"},
      {name: "placeholder", label: "Placeholder", type: "text", max: 40, group: "Behavior"},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"inline": true, "placeholder": "What do you want to do?", "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"inline": true, "placeholder": "What do you want to do?", "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"inline": true, "placeholder": "What do you want to do?", "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "passcode": {
    controls: [
      {name: "letters", label: "Letters", type: "toggle"},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-success", label: "Accepted", type: "color", group: "Colors"},
      {name: "--rdev-error", label: "Wrong", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"letters": false, "--rdev-success": "#12684a", "--rdev-error": "#b3203a", "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"letters": false, "--rdev-success": "#12684a", "--rdev-error": "#b3203a", "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"letters": false, "--rdev-success": "#8ff0cf", "--rdev-error": "#ff8d9c", "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "stepper": {
    controls: [
      {name: "--stepper-size", label: "Size", type: "range", min: 24, max: 96, step: 2, unit: "px"},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"--stepper-size": 64, "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"--stepper-size": 64, "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"--stepper-size": 64, "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "tags": {
    controls: [
      {name: "max", label: "Limit", type: "range", min: 2, max: 12, step: 1, unit: "", group: "Behavior"},
      {name: "ideas", label: "Ideas", type: "text", max: 120, group: "Behavior"},
      {name: "--rdev-accent", label: "Accent", type: "color", group: "Colors"},
      {name: "--rdev-on-accent", label: "Text on accent", type: "color", group: "Colors"},
      {name: "--rdev-paper", label: "Paper", type: "color", group: "Colors"},
      {name: "--rdev-ink", label: "Ink", type: "color", group: "Colors"},
      {name: "--rdev-radius", label: "Corners", type: "range", min: 0, max: 26, step: 1, unit: "px", group: "Colors"},
    ],
    presets: [
      {name: "Block", tint: ["#2b1036", "#ffffff"], values: {"max": 7, "ideas": "Wildlife, Long exposure, Drone, Street, Portraits, Macro", "--rdev-accent": "#2b1036", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#ffffff", "--rdev-ink": "#2b1036", "--rdev-radius": 0}},
      {name: "Soft", tint: ["#14614d", "#e9f0ea"], values: {"max": 7, "ideas": "Wildlife, Long exposure, Drone, Street, Portraits, Macro", "--rdev-accent": "#14614d", "--rdev-on-accent": "#ffffff", "--rdev-paper": "#fafaf7", "--rdev-ink": "#17231f", "--rdev-radius": 14}},
      {name: "Night", tint: ["#8ff0cf", "#1d2130"], values: {"max": 7, "ideas": "Wildlife, Long exposure, Drone, Street, Portraits, Macro", "--rdev-accent": "#8ff0cf", "--rdev-on-accent": "#0b1a17", "--rdev-paper": "#1d2130", "--rdev-ink": "#f1f3fb", "--rdev-radius": 6}},
    ],
  },
  "range": {
    controls: [
      {name: "default", label: "Marker", type: "range", min: 0, max: 100, step: 5, unit: "", group: "Behavior"},
      {name: "chip", label: "Number field", type: "toggle", group: "Behavior"},
      {name: "unit", label: "Unit", type: "text", group: "Behavior"},
      {name: "--range-fill", label: "Fill", type: "color", group: "Color"},
      {name: "--range-track", label: "Track", type: "color", group: "Color"},
      {name: "--range-thumb", label: "Thumb", type: "color", group: "Color"},
      {name: "--range-field", label: "Field", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Pine", tint: ["#234f42", "#cccfc4"], values: {default: 40, chip: true, unit: "%", "--range-fill": "#234f42", "--range-track": "#cccfc4", "--range-thumb": "#ffffff", "--range-field": "#fffef7"}},
      {name: "Night", tint: ["#9cc4ff", "#3a465c"], values: {"default": 40, "chip": true, "unit": "%", "--range-fill": "#9cc4ff", "--range-track": "#3a465c", "--range-thumb": "#ffffff", "--range-field": "#101827"}},
      {name: "Clay", tint: ["#b4532a", "#e6d6c6"], values: {"default": 40, "chip": true, "unit": "%", "--range-fill": "#b4532a", "--range-track": "#e6d6c6", "--range-thumb": "#ffffff", "--range-field": "#fff8f1"}},
    ],
  },
  "switch": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 0, max: 900, step: 10, unit: "ms", shuffle: [160,520]},
      {name: "--switch-on", label: "On", type: "color"},
      {name: "--switch-off", label: "Off", type: "color"},
      {name: "--switch-thumb", label: "Thumb", type: "color"},
    ],
    presets: [
      {name: "Switch", tint: ["#234f42", "#687374"], values: {duration: 330, "--switch-on": "#234f42", "--switch-off": "#687374"}},
      {name: "Ocean", tint: ["#2962dc", "#8a94a6"], values: {"duration": 260, "--switch-on": "#2962dc", "--switch-off": "#8a94a6"}},
      {name: "Iris", tint: ["#8b5cf6", "#6b6880"], values: {"duration": 420, "--switch-on": "#8b5cf6", "--switch-off": "#6b6880"}},
    ],
  },
  "progress": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 0, max: 1500, step: 10, unit: "ms"},
      {name: "--progress-fill", label: "Fill", type: "color"},
      {name: "--progress-done", label: "Finished", type: "color"},
    ],
    presets: [
      {name: "Progress", tint: ["#de5228", "#00835a"], values: {duration: 320, "--progress-fill": "#de5228", "--progress-done": "#00835a"}},
      {name: "Ocean", tint: ["#2962dc", "#0f9d8a"], values: {"duration": 260, "--progress-fill": "#2962dc", "--progress-done": "#0f9d8a"}},
      {name: "Mono", tint: ["#1b2230", "#6b7280"], values: {"duration": 500, "--progress-fill": "#1b2230", "--progress-done": "#4b5563"}},
    ],
  },
  "transition": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 0, max: 1000, step: 10, unit: "ms"},
      {name: "--transition-rise", label: "Rise", type: "range", min: 0, max: 60, step: 1, unit: "px"},
    ],
    presets: [
      {name: "Transition", tint: ["#234f42", "#e5e5dc"], values: {duration: 300, "--transition-rise": 14}},
      {name: "Quick", tint: ["#2962dc", "#dbe7ff"], values: {"duration": 160, "--transition-rise": 6}},
      {name: "Float", tint: ["#8b5cf6", "#ede4ff"], values: {"duration": 700, "--transition-rise": 40}},
    ],
  },
  "roll": {
    controls: [
      {name: "--roll-focus", label: "Focus", type: "color"},
    ],
    presets: [
      {name: "Roll", tint: ["#ffbd66"], values: {"--roll-focus": "#ffbd66"}},
    ],
  },
  "shine": {
    controls: [
      {name: "--shine", label: "Shine", type: "color"},
    ],
    presets: [
      {name: "Shine", tint: ["#ffeab5"], values: {"--shine": "#ffeab5"}},
    ],
  },
  "press-button": {
    controls: [
      {name: "--ring", label: "Ring", type: "color"},
    ],
    presets: [
      {name: "Press", tint: ["#8054de"], values: {"--ring": "#8054de"}},
    ],
  },
  "burst": {
    controls: [
      {name: "shape", label: "Shape", type: "choice", options: {spark: "Spark", star: "Star", dot: "Dot"}},
      {name: "--burst", label: "Burst", type: "color"},
      {name: "--spark", label: "Spark", type: "color"},
    ],
    presets: [
      {name: "Burst", tint: ["#e94254", "#f6ad21"], values: {shape: "star", "--burst": "#e94254", "--spark": "#f6ad21"}},
      {name: "Confetti", tint: ["#3b82f6", "#22c55e"], values: {"shape": "spark", "--burst": "#3b82f6", "--spark": "#22c55e"}},
      {name: "Dots", tint: ["#a855f7", "#f472b6"], values: {"shape": "dot", "--burst": "#a855f7", "--spark": "#f472b6"}},
    ],
  },
  "hold": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 400, max: 10000, step: 100, unit: "ms"},
      {name: "--fill", label: "Fill", type: "color"},
      {name: "--confirmed", label: "Confirmed", type: "color"},
    ],
    presets: [
      {name: "Hold", tint: ["#ffffff", "#155843"], values: {duration: 1300, "--fill": "#ffffff", "--confirmed": "#155843"}},
      {name: "Danger", tint: ["#b42318", "#ffd9d2"], values: {"duration": 2000, "--fill": "#ffd9d2", "--confirmed": "#b42318"}},
      {name: "Quick", tint: ["#2962dc", "#e0ecff"], values: {"duration": 700, "--fill": "#e0ecff", "--confirmed": "#2962dc"}},
    ],
  },
  "submit": {
    controls: [
      {name: "--mark", label: "Mark", type: "color"},
      {name: "--error", label: "Error", type: "color"},
    ],
    presets: [
      {name: "Submit", tint: ["#ffffff", "#b42140"], values: {"--mark": "#ffffff", "--error": "#b42140"}},
      {name: "Night", tint: ["#9cc4ff", "#ff8a7a"], values: {"--mark": "#9cc4ff", "--error": "#ff8a7a"}},
      {name: "Gold", tint: ["#ffd36b", "#d9480f"], values: {"--mark": "#ffd36b", "--error": "#d9480f"}},
    ],
  },
  "segment": {
    controls: [
      {name: "--track", label: "Track", type: "color"},
      {name: "--pill", label: "Pill", type: "color"},
      {name: "--selected", label: "Selected", type: "color"},
    ],
    presets: [
      {name: "Segment", tint: ["#e4e6f4", "#5045cb"], values: {"--track": "#e4e6f4", "--pill": "#5045cb", "--selected": "#ffffff"}},
      {name: "Pine", tint: ["#234f42", "#e3ebe6"], values: {"--track": "#e3ebe6", "--pill": "#234f42", "--selected": "#ffffff"}},
      {name: "Night", tint: ["#1b2230", "#9cc4ff"], values: {"--track": "#1b2230", "--pill": "#9cc4ff", "--selected": "#0b1220"}},
    ],
  },
  "morph": {
    controls: [
      {name: "icon", label: "Icon", type: "choice", options: {menu: "Menu", play: "Play", plus: "Plus"}},
      {name: "--morph-focus", label: "Focus", type: "color"},
    ],
    presets: [
      {name: "Morph", tint: ["#c4a8ff"], values: {icon: "play", "--morph-focus": "#c4a8ff"}},
    ],
  },
  "trace": {
    controls: [
      {name: "--trace", label: "Trace", type: "color"},
    ],
    presets: [
      {name: "Trace", tint: ["#aa70ff"], values: {"--trace": "#aa70ff"}},
    ],
  },
  "pointer": {
    controls: [
      {name: "--pointer-label-bg", label: "Label background", type: "color"},
    ],
    presets: [
      {name: "Pointer", tint: ["#ff6036"], values: {"--pointer-label-bg": "#ff6036"}},
    ],
  },
  "tug": {
    controls: [
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.01, unit: ""},
      {name: "reach", label: "Reach", type: "range", min: 1, max: 300, step: 1, unit: ""},
      {name: "max-pull", label: "Max pull", type: "range", min: 0, max: 100, step: 1, unit: ""},
      {name: "--tug-fill", label: "Fill", type: "text"},
      {name: "--tug-border", label: "Border", type: "text"},
    ],
    presets: [
      {name: "Tug", tint: ["#275749", "#f4e3b2"], values: {strength: 0.35, reach: 90, "max-pull": 7, "--tug-fill": "transparent", "--tug-border": "1px solid"}},
      {name: "Soft", tint: ["#6aa892", "#f4efdc"], values: {"strength": 0.2, "reach": 140, "max-pull": 4, "--tug-fill": "transparent", "--tug-border": "1px solid"}},
      {name: "Strong", tint: ["#123b30", "#e9c46a"], values: {"strength": 0.7, "reach": 70, "max-pull": 14, "--tug-fill": "transparent", "--tug-border": "1px solid"}},
    ],
  },
  "glimpse": {
    controls: [
      {name: "--glimpse-focus", label: "Focus outline", type: "color"},
    ],
    presets: [
      {name: "Glimpse", tint: ["#943619"], values: {"--glimpse-focus": "#943619"}},
    ],
  },
  "trail": {
    controls: [
      {name: "--trail-focus", label: "Focus outline", type: "color"},
    ],
    presets: [
      {name: "Trail", tint: ["#181307"], values: {"--trail-focus": "#181307"}},
    ],
  },
  "peek": {
    controls: [
      {name: "--peek-focus", label: "Focus outline", type: "color"},
      {name: "label", label: "Label", type: "text"},
    ],
    presets: [
      {name: "Peek", tint: ["#ffffff"], values: {"--peek-focus": "#ffffff", label: "Switch between day and night"}},
    ],
  },
  "wake": {
    controls: [
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.01, unit: ""},
      {name: "calm", label: "Calm", type: "range", min: 0, max: 1, step: 0.01, unit: ""},
    ],
    presets: [
      {name: "Wake", tint: ["#268979", "#dff4ef"], values: {strength: 0.65, calm: 0.45}},
      {name: "Calm", tint: ["#5fb3a3", "#eef8f5"], values: {"strength": 0.35, "calm": 0.8}},
      {name: "Wild", tint: ["#0d5f56", "#9fe3d6"], values: {"strength": 0.95, "calm": 0.15}},
    ],
  },
  "toss": {
    // Content settings change the preview scene, not the element.
    controls: [
      {name: "words", label: "Words", type: "text", content: true, max: 320, default: "Lemon, Ginger, Sea salt, Lime, Pink grapefruit, Mint, Yuzu, Blood orange, Basil, Passion fruit, Sour cherry, Peach, Honey, Coconut, Kiwi, Fig, Melon, Pear", group: "Content"},
      {name: "headline", label: "Headline", type: "text", content: true, max: 16, default: "Pulp!", group: "Content"},
      {name: "shape", label: "Shapes", type: "choice", content: true, default: "citrus", options: {citrus: "Citrus", berry: "Berries", leaf: "Leaves", none: "None"}, group: "Content"},
      {name: "--pill-1", label: "Main pills", type: "color", content: true, default: "#fb583b", group: "Color"},
      {name: "--pill-2", label: "Second pills", type: "color", content: true, default: "#cdff56", group: "Color"},
      {name: "--pill-3", label: "Third pills", type: "color", content: true, default: "#ffdf39", group: "Color"},
      {name: "--pill-4", label: "Fourth pills", type: "color", content: true, default: "#5831cc", group: "Color"},
      {name: "--toss-field", label: "Field", type: "color", content: true, default: "#ffbcdd", group: "Color"},
      {name: "--toss-focus", label: "Focus outline", type: "color"},
    ],
    presets: [
      {name: "Pulp", tint: ["#fb583b", "#cdff56", "#ffdf39", "#5831cc"], values: {words: "Lemon, Ginger, Sea salt, Lime, Pink grapefruit, Mint, Yuzu, Blood orange, Basil, Passion fruit, Sour cherry, Peach, Honey, Coconut, Kiwi, Fig, Melon, Pear", headline: "Pulp!", shape: "citrus", "--pill-1": "#fb583b", "--pill-2": "#cdff56", "--pill-3": "#ffdf39", "--pill-4": "#5831cc", "--toss-field": "#ffbcdd", "--toss-focus": "#000000"}},
      {name: "Citrus", tint: ["#ffd23f", "#ff8a00", "#9be15d"], values: {words: "Lemon, Lime, Yuzu, Orange, Grapefruit, Mandarin, Bergamot, Kumquat, Pomelo, Clementine, Calamansi, Citron", headline: "Zest!", shape: "citrus", "--pill-1": "#ffd23f", "--pill-2": "#9be15d", "--pill-3": "#ff8a00", "--pill-4": "#2f8f46", "--toss-field": "#fff3c4", "--toss-focus": "#000000"}},
      {name: "Berry", tint: ["#e0457b", "#7b2cbf", "#ffb3c7"], values: {words: "Raspberry, Blueberry, Blackcurrant, Cranberry, Strawberry, Elderberry, Gooseberry, Mulberry, Boysenberry, Lingonberry", headline: "Berry!", shape: "berry", "--pill-1": "#ff7aa2", "--pill-2": "#ffb3c7", "--pill-3": "#f3d1ff", "--pill-4": "#7b2cbf", "--toss-field": "#2b1035", "--toss-focus": "#000000"}},
      {name: "Garden", tint: ["#3f8f5a", "#b7e4a1", "#f1f7d8"], values: {words: "Basil, Mint, Thyme, Sage, Rosemary, Lemon balm, Dill, Tarragon, Lavender, Shiso, Coriander, Oregano", headline: "Fresh", shape: "leaf", "--pill-1": "#b7e4a1", "--pill-2": "#f1f7d8", "--pill-3": "#e2c36b", "--pill-4": "#2f6b45", "--toss-field": "#dcefd5", "--toss-focus": "#000000"}},
    ],
  },
  "roam": {
    controls: [
      {name: "--roam-focus", label: "Focus outline", type: "color"},
    ],
    presets: [
      {name: "Roam", tint: ["#ffffff"], values: {"--roam-focus": "#ffffff"}},
    ],
  },
  "sideways": {
    controls: [
      {name: "breakpoint", label: "Breakpoint", type: "range", min: 480, max: 1600, step: 10, unit: "px"},
    ],
    presets: [
      {name: "Sideways", tint: ["#bf733d", "#f5f2e9"], values: {breakpoint: 800}},
    ],
  },
  "sidebar": {
    controls: [
      {name: "breakpoint", label: "Breakpoint", type: "range", min: 480, max: 1600, step: 10, unit: "px"},
      {name: "rail", label: "Rail", type: "toggle"},
      {name: "duration", label: "Duration", type: "range", min: 0, max: 2000, step: 10, unit: "ms"},
      {name: "--sidebar-width", label: "Width", type: "range", min: 140, max: 400, step: 1, unit: "px"},
      {name: "--sidebar-rail-width", label: "Rail width", type: "range", min: 48, max: 140, step: 1, unit: "px"},
      {name: "--sidebar-paper", label: "Paper", type: "color"},
      {name: "--sidebar-highlight", label: "Highlight", type: "color"},
      {name: "--sidebar-highlight-ink", label: "Highlight text", type: "color"},
      {name: "open-label", label: "Open label", type: "text"},
      {name: "close-label", label: "Close label", type: "text"},
      {name: "collapse-label", label: "Collapse label", type: "text"},
      {name: "expand-label", label: "Expand label", type: "text"},
    ],
    presets: [
      {name: "Sidebar", tint: ["#dbeafe"], values: {breakpoint: 800, rail: false, duration: 290, "--sidebar-width": 220, "--sidebar-rail-width": 68, "--sidebar-highlight": "#dbeafe", "--sidebar-highlight-ink": "#202e45", "open-label": "Open menu", "close-label": "Close menu", "collapse-label": "Collapse menu", "expand-label": "Expand menu"}},
      {name: "Rail", tint: ["#e0e7ff", "#4a45c4"], values: {"breakpoint": 800, "rail": true, "duration": 290, "--sidebar-width": 220, "--sidebar-rail-width": 68, "--sidebar-highlight": "#e0e7ff", "--sidebar-highlight-ink": "#202e45", "open-label": "Open menu", "close-label": "Close menu", "collapse-label": "Collapse menu", "expand-label": "Expand menu"}},
      {name: "Wide", tint: ["#dcfce7", "#15803d"], values: {"breakpoint": 800, "rail": false, "duration": 400, "--sidebar-width": 300, "--sidebar-rail-width": 68, "--sidebar-highlight": "#dcfce7", "--sidebar-highlight-ink": "#202e45", "open-label": "Open menu", "close-label": "Close menu", "collapse-label": "Collapse menu", "expand-label": "Expand menu"}},
      {name: "Night", tint: ["#1e3a8a", "#ffffff"], values: {"breakpoint": 800, "rail": false, "duration": 290, "--sidebar-width": 220, "--sidebar-rail-width": 68, "--sidebar-highlight": "#1e3a8a", "--sidebar-highlight-ink": "#ffffff", "open-label": "Open menu", "close-label": "Close menu", "collapse-label": "Collapse menu", "expand-label": "Expand menu"}},
    ],
  },
  "bento": {
    controls: [
      {name: "duration", label: "Duration", type: "range", min: 0, max: 2000, step: 10, unit: "ms"},
      {name: "open", label: "Open", type: "range", min: -1, max: 4, step: 1, unit: ""},
      {name: "--bento-span", label: "Span", type: "range", min: 1, max: 2, step: 1, unit: ""},
      {name: "--bento-open-span", label: "Open span", type: "range", min: 1, max: 2, step: 1, unit: ""},
    ],
    presets: [
      {name: "Bento", tint: ["#54682b", "#dbeaa7"], values: {duration: 480, open: -1, "--bento-span": 1, "--bento-open-span": 2}},
      {name: "Wide", tint: ["#2f5d8a", "#cfe3f6"], values: {"duration": 600, "open": -1, "--bento-span": 2, "--bento-open-span": 2}},
      {name: "Quick", tint: ["#8a4b2f", "#f3d9c8"], values: {"duration": 240, "open": -1, "--bento-span": 1, "--bento-open-span": 2}},
    ],
  },
  "chapters": {
    controls: [
      {name: "wipe", label: "Wipe", type: "range", min: 0.1, max: 1, step: 0.01, unit: ""},
    ],
    presets: [
      {name: "Chapters", tint: ["#758db9", "#fff4db"], values: {wipe: 0.42}},
    ],
  },
  "expand": {
    controls: [
      {name: "radius", label: "Radius", type: "range", min: 0, max: 200, step: 1, unit: ""},
    ],
    presets: [
      {name: "Expand", tint: ["#d3723a", "#fce5cc"], values: {radius: 32}},
    ],
  },
  "curtain": {
    controls: [
      {name: "offset", label: "Offset", type: "range", min: 0, max: 300, step: 1, unit: ""},
    ],
    presets: [
      {name: "Curtain", tint: ["#a36962", "#edd6ca"], values: {offset: 0}},
    ],
  },
  "squish": {
    controls: [
      {name: "amount", label: "Amount", type: "range", min: 0.15, max: 0.6, step: 0.01, unit: "", group: "Behavior"},
      {name: "size", label: "Size", type: "range", min: 0.4, max: 2, step: 0.05, unit: "", group: "Behavior"},
      {name: "thickness", label: "Thickness", type: "range", min: 0.3, max: 3, step: 0.1, unit: "", group: "Behavior"},
      {name: "mix", label: "Mix", type: "toggle", group: "Behavior"},
      {name: "still", label: "Still", type: "toggle", group: "Behavior"},
      {name: "--squish-oil", label: "Oil", type: "color", group: "Color"},
      {name: "--squish-a", label: "Color 1", type: "color", group: "Color"},
      {name: "--squish-b", label: "Color 2", type: "color", group: "Color"},
      {name: "--squish-c", label: "Color 3", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Squish", tint: ["#ffefb5", "#3445bb"], values: {amount: 0.32, size: 1, thickness: 1, mix: false, still: false, "--squish-oil": "#ffefb5", "--squish-a": "#3445bb", "--squish-b": "#ed3164", "--squish-c": "#3445bb"}},
      {name: "Sunset", tint: ["#ff6b3d", "#ffc23d"], values: {"amount": 0.4, "size": 1, "thickness": 1, "mix": false, "still": false, "--squish-oil": "#fff1d6", "--squish-a": "#ff6b3d", "--squish-b": "#ffc23d", "--squish-c": "#c2185b"}},
      {name: "Lagoon", tint: ["#0f9d8a", "#22d3ee"], values: {"amount": 0.32, "size": 1.4, "thickness": 1, "mix": false, "still": false, "--squish-oil": "#e6fff8", "--squish-a": "#0f9d8a", "--squish-b": "#2962dc", "--squish-c": "#22d3ee"}},
    ],
  },
  "canopy": {
    controls: [
      {name: "label", label: "Label", type: "text", group: "Behavior"},
      {name: "still", label: "Still", type: "toggle", group: "Behavior"},
      {name: "--canopy-width", label: "Width", type: "range", min: 320, max: 1200, step: 10, unit: "px", group: "Behavior"},
      {name: "--canopy-background", label: "Background", type: "color", group: "Color"},
      {name: "--canopy-ink", label: "Ink", type: "color", group: "Color"},
      {name: "--canopy-top-ink", label: "Top ink", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Norda", tint: ["#ffffff", "#111111"], values: {label: "Menu", still: false, "--canopy-width": 780, "--canopy-background": "#ffffff", "--canopy-ink": "#111111", "--canopy-top-ink": "#ffffff"}},
      {name: "Night", tint: ["#111827", "#f3f4f6"], values: {"label": "Menu", "still": false, "--canopy-width": 680, "--canopy-background": "#111827", "--canopy-ink": "#f3f4f6", "--canopy-top-ink": "#ffffff"}},
      {name: "Sand", tint: ["#fbf5ea", "#3b2f22"], values: {"label": "Menu", "still": false, "--canopy-width": 900, "--canopy-background": "#fbf5ea", "--canopy-ink": "#3b2f22", "--canopy-top-ink": "#ffffff"}},
    ],
  },
  "spill": {
    controls: [
      {name: "--spill-color", label: "Color", type: "color", group: "Color"},
      {name: "--spill-ink", label: "Ink", type: "color", group: "Color"},
      {name: "--spill-shift", label: "Shift", type: "range", min: 0, max: 30, step: 1, unit: "px", group: "Behavior"},
      {name: "--rdev-duration", label: "Duration", type: "range", min: 100, max: 2000, step: 50, unit: "ms", group: "Behavior"},
    ],
    presets: [
      {name: "Norda", tint: ["#ffffff", "#041614"], values: {"--spill-color": "#ffffff", "--spill-ink": "#041614", "--spill-shift": 5, "--rdev-duration": 550}},
      {name: "Night", tint: ["#0b1220", "#9cc4ff"], values: {"--spill-color": "#0b1220", "--spill-ink": "#ffffff", "--spill-shift": 8, "--rdev-duration": 700}},
      {name: "Coral", tint: ["#ff6b5f", "#ffffff"], values: {"--spill-color": "#ff6b5f", "--spill-ink": "#ffffff", "--spill-shift": 3, "--rdev-duration": 450}},
    ],
  },
  "reveal": {
    replay: true,
    controls: [
      {name: "effect", label: "Effect", type: "choice", options: {rise: "Rise", wipe: "Wipe", focus: "Focus", deal: "Deal"}},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 3000, step: 50, unit: "ms", shuffle: [500,1350]},
      {name: "stagger", label: "Stagger", type: "range", min: 0, max: 500, step: 10, unit: "ms", shuffle: [50,190]},
      {name: "distance", label: "Distance", type: "range", min: 0, max: 160, step: 1, unit: "px", shuffle: [22,78]},
    ],
    presets: [
      {name: "Rise", tint: ["#72f1b1", "#f5ffe7"], values: {effect: "rise", duration: 900, stagger: 90, distance: 56}},
      {name: "Wipe", tint: ["#f5ffe7", "#b1dbff"], values: {effect: "wipe", duration: 900, stagger: 90, distance: 56}},
      {name: "Focus", tint: ["#b1dbff", "#fddda5"], values: {effect: "focus", duration: 900, stagger: 90, distance: 56}},
      {name: "Deal", tint: ["#fddda5", "#72f1b1"], values: {effect: "deal", duration: 900, stagger: 90, distance: 56}},
    ],
  },
  "pile": {
    controls: [
      {name: "--pile-top", label: "Top", type: "range", min: 0, max: 160, step: 1, unit: "px"},
      {name: "--pile-step", label: "Step", type: "range", min: 0, max: 40, step: 1, unit: "px"},
      {name: "scale", label: "Scale", type: "range", min: 0, max: 1, step: 0.005, unit: ""},
      {name: "--pile-shade", label: "Shade", type: "range", min: 0, max: 1, step: 0.005, unit: ""},
    ],
    presets: [
      {name: "Norda", tint: ["#74deae", "#fcdfab"], values: {"--pile-top": 92, "--pile-step": 14, scale: 0.045, "--pile-shade": 0.22}},
      {name: "Tight", tint: ["#5ab394", "#f8ecd0"], values: {"--pile-top": 60, "--pile-step": 8, "scale": 0.03, "--pile-shade": 0.15}},
      {name: "Deep", tint: ["#2f7a5f", "#f2c97d"], values: {"--pile-top": 120, "--pile-step": 24, "scale": 0.07, "--pile-shade": 0.35}},
    ],
  },
  "split": {
    controls: [
      {name: "value", label: "Value", type: "range", min: 0, max: 100, step: 1, unit: "", group: "Behavior"},
      {name: "bend", label: "Bend", type: "range", min: 0, max: 1, step: 0.005, unit: "", group: "Behavior"},
      {name: "label", label: "Label", type: "text", group: "Behavior"},
      {name: "--split-line", label: "Line", type: "color", group: "Color"},
      {name: "--split-ink", label: "Ink", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Norda", tint: ["#ffffff", "#10211f"], values: {value: 50, bend: 1, label: "Compare", "--split-line": "#ffffff", "--split-ink": "#10211f"}},
      {name: "Dark", tint: ["#0b1220", "#9cc4ff"], values: {"value": 50, "bend": 0.4, "label": "Compare", "--split-line": "#0b1220", "--split-ink": "#ffffff"}},
      {name: "Gold", tint: ["#ffd36b", "#2b1d00"], values: {"value": 50, "bend": 1, "label": "Compare", "--split-line": "#ffd36b", "--split-ink": "#2b1d00"}},
    ],
  },
  "fold": {
    controls: [
      {name: "multiple", label: "Multiple", type: "toggle"},
      {name: "speed", label: "Speed", type: "range", min: 0.5, max: 2, step: 0.1, unit: ""},
    ],
    presets: [
      {name: "Norda", tint: ["#f8f3d9", "#82cab8"], values: {multiple: false, speed: 1}},
      {name: "Multiple", tint: ["#f3e8c2", "#4f9e8a"], values: {"multiple": true, "speed": 1}},
      {name: "Slow", tint: ["#e7f2ee", "#2f6f63"], values: {"multiple": false, "speed": 0.6}},
    ],
  },
  "drift": {
    controls: [
      {name: "--drift-zoom", label: "Zoom", type: "range", min: 0, max: 1, step: 0.005, unit: ""},
    ],
    presets: [
      {name: "Norda", tint: ["#8fc9af", "#f1e4b7"], values: {"--drift-zoom": 0.08}},
    ],
  },
  "fluid": {
    controls: [
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "swirl", label: "Swirl", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "fade", label: "Fade", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", group: "Behavior"},
      {name: "--fluid-from", label: "First color", type: "color", group: "Color"},
      {name: "--fluid-to", label: "Second color", type: "color", group: "Color"},
      {name: "--fluid-ground", label: "Background", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Ink", tint: ["#5141ea", "#ee308f"], values: {strength: 0.85, swirl: 0.7, fade: 0.65, speed: 1, "--fluid-from": "#5141ea", "--fluid-to": "#ee308f", "--fluid-ground": "#100a32"}},
      {name: "Neon", tint: ["#00a697", "#ac29ff"], values: {strength: 1, swirl: 1, fade: 0.8, speed: 1.5, "--fluid-from": "#00a697", "--fluid-to": "#ac29ff", "--fluid-ground": "#080825"}},
      {name: "Mist", tint: ["#547189", "#9974af"], values: {strength: 0.5, swirl: 0.3, fade: 0.35, speed: 0.5, "--fluid-from": "#547189", "--fluid-to": "#9974af", "--fluid-ground": "#1b2944"}},
    ],
  },
  "beams": {
    controls: [
      {name: "origin", label: "Origin", type: "choice", options: {top: "Top", "top-left": "Top left", "top-right": "Top right"}, group: "Behavior"},
      {name: "spread", label: "Spread", type: "range", min: 0.1, max: 2, step: 0.05, unit: "", group: "Behavior"},
      {name: "length", label: "Reach", type: "range", min: 0.1, max: 3, step: 0.1, unit: "", group: "Behavior"},
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", group: "Behavior"},
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "--beams-color", label: "Color", type: "color", group: "Color"},
      {name: "--beams-accent", label: "Accent", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Forest", tint: ["#afffd1", "#ffe4a3"], values: {origin: "top-left", spread: 0.85, length: 1, speed: 1, strength: 0.8, "--beams-color": "#afffd1", "--beams-accent": "#ffe4a3"}},
      {name: "Stage", tint: ["#bd80ff", "#479cff"], values: {origin: "top", spread: 0.65, length: 1.5, speed: 1.5, strength: 1, "--beams-color": "#bd80ff", "--beams-accent": "#479cff"}},
      {name: "Depth", tint: ["#008aff", "#75ffe1"], values: {origin: "top-right", spread: 1.25, length: 1.2, speed: 0.6, strength: 0.75, "--beams-color": "#008aff", "--beams-accent": "#75ffe1"}},
    ],
  },
  "badge": {
    controls: [
      {name: "length", label: "Length", type: "range", min: 60, max: 210, step: 5, unit: "px", group: "Behavior"},
      {name: "gravity", label: "Gravity", type: "range", min: 400, max: 4000, step: 100, unit: "", group: "Behavior"},
      {name: "damping", label: "Damping", type: "range", min: 0.005, max: 0.05, step: 0.001, unit: "", group: "Behavior"},
      {name: "--badge-strap", label: "Strap", type: "color", group: "Color"},
      {name: "--badge-ink", label: "Print", type: "color", group: "Color"},
      {name: "strap-text", label: "Strap text", type: "text", group: "Behavior"},
    ],
    presets: [
      {name: "Conference", tint: ["#4433dd", "#ffffff"], values: {"strap-text": "FORMA 27", length: 145, gravity: 1800, damping: 0.015, "--badge-strap": "#4433dd", "--badge-ink": "#ffffff"}},
      {name: "Light", tint: ["#b0ff64", "#142920"], values: {"strap-text": "FORMA 27", length: 185, gravity: 700, damping: 0.009, "--badge-strap": "#b0ff64", "--badge-ink": "#142920"}},
      {name: "Heavy", tint: ["#181821", "#ff875b"], values: {"strap-text": "FORMA 27", length: 100, gravity: 3500, damping: 0.03, "--badge-strap": "#181821", "--badge-ink": "#ff875b"}},
    ],
  },
  "arc": {
    controls: [
      {name: "bend", label: "Bend", type: "range", min: -1, max: 1, step: 0.05, unit: ""},
      {name: "gap", label: "Gap", type: "range", min: 0, max: 70, step: 1, unit: "px"},
      {name: "autoplay", label: "Autoplay", type: "range", min: 0, max: 10, step: 0.5, unit: "s"},
      {name: "status", label: "Status", type: "text"},
    ],
    presets: [
      {name: "Arch", tint: ["#92dabc", "#e9c389"], values: {bend: 0.55, gap: 16, autoplay: 0}},
      {name: "Valley", tint: ["#e9c389", "#acebdd"], values: {bend: -0.6, gap: 22, autoplay: 3}},
      {name: "Straight", tint: ["#acebdd", "#92dabc"], values: {bend: 0, gap: 10, autoplay: 0}},
    ],
  },
  "rotor": {
    replay: true,
    controls: [
      {name: "effect", label: "Motion", type: "choice", options: {roll: "Roll", slide: "Slide", flip: "Flip", blur: "Blur"}},
      {name: "interval", label: "Interval", type: "range", min: 500, max: 5000, step: 100, unit: "ms"},
      {name: "stagger", label: "Letter delay", type: "range", min: 0, max: 100, step: 1, unit: "ms"},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 1500, step: 10, unit: "ms"},
      {name: "--rotor-background", label: "Word background", type: "color"},
      {name: "--rotor-padding", label: "Word padding", type: "range", min: 0, max: 24, step: 1, unit: "px"},
    ],
    presets: [
      {name: "Roll", tint: ["#d7ff70"], values: {effect: "roll", interval: 2400, stagger: 26, duration: 550, "--rotor-background": "#d7ff70"}},
      {name: "Slide", tint: ["#a9d8ff"], values: {effect: "slide", interval: 2000, stagger: 18, duration: 420, "--rotor-background": "#a9d8ff"}},
      {name: "Flip", tint: ["#ffb297"], values: {effect: "flip", interval: 2200, stagger: 35, duration: 600, "--rotor-background": "#ffb297"}},
      {name: "Blur", tint: ["#ddbaff"], values: {effect: "blur", interval: 1800, stagger: 20, duration: 800, "--rotor-background": "#ddbaff"}},
    ],
  },
  "bubble": {
    controls: [
      {name: "goo", label: "Goo", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 1500, step: 10, unit: "ms", group: "Behavior"},
      {name: "--bubble-color", label: "Color", type: "color", group: "Color"},
      {name: "--bubble-ink", label: "Text", type: "color", group: "Color"},
      {name: "--bubble-background", label: "Background", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Drop", tint: ["#a5c1ff", "#111237"], values: {goo: 0.75, duration: 550, "--bubble-color": "#a5c1ff", "--bubble-ink": "#111237", "--bubble-background": "#eef2ff"}},
      {name: "Spring", tint: ["#fea77e", "#341610"], values: {goo: 1, duration: 700, "--bubble-color": "#fea77e", "--bubble-ink": "#341610", "--bubble-background": "#fff1e8"}},
      {name: "Calm", tint: ["#8beac6", "#103224"], values: {goo: 0.3, duration: 920, "--bubble-color": "#8beac6", "--bubble-ink": "#103224", "--bubble-background": "#e5faf3"}},
    ],
  },
  "contour": {
    controls: [
      {name: "density", label: "Density", type: "range", min: 2, max: 14, step: 1, unit: "", group: "Behavior"},
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", group: "Behavior"},
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "--ground", label: "Background", type: "color", content: true, default: "#efebd7", group: "Color"},
      {name: "--contour-line", label: "Lines", type: "color", group: "Color"},
      {name: "--contour-accent", label: "Accent", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Map", tint: ["#577965", "#cf672d"], values: {density: 7, speed: 1, strength: 0.85, "--ground": "#efebd7", "--contour-line": "#577965", "--contour-accent": "#cf672d"}},
      {name: "Night", tint: ["#426e98", "#72eed9"], values: {density: 9, speed: 0.6, strength: 1, "--ground": "#08172e", "--contour-line": "#426e98", "--contour-accent": "#72eed9"}},
      {name: "Chalk", tint: ["#c7cbbb", "#fff3b7"], values: {density: 5, speed: 0.4, strength: 0.7, "--ground": "#303c34", "--contour-line": "#c7cbbb", "--contour-accent": "#fff3b7"}},
    ],
  },
  "warp": {
    controls: [
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", group: "Behavior"},
      {name: "count", label: "Stars", type: "range", min: 100, max: 1800, step: 50, unit: "", group: "Behavior"},
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "direction", label: "Direction", type: "choice", options: {forward: "Forward", down: "Down"}, group: "Behavior"},
      {name: "--warp-color", label: "Color", type: "color", group: "Color"},
      {name: "--warp-accent", label: "Accent", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Drift", tint: ["#d7ecff", "#9184ff"], values: {speed: 0.7, count: 750, strength: 0.55, direction: "forward", "--warp-color": "#d7ecff", "--warp-accent": "#9184ff"}},
      {name: "Journey", tint: ["#7acfff", "#ff865e"], values: {speed: 2.5, count: 1200, strength: 1, direction: "forward", "--warp-color": "#7acfff", "--warp-accent": "#ff865e"}},
      {name: "Snow", tint: ["#ffffff", "#badaff"], values: {speed: 0.5, count: 500, strength: 0.15, direction: "down", "--warp-color": "#ffffff", "--warp-accent": "#badaff"}},
    ],
  },
  "swell": {
    replay: true,
    controls: [
      {name: "radius", label: "Radius", type: "range", min: 25, max: 240, step: 5, unit: ""},
      {name: "from", label: "Starting weight", type: "range", min: 300, max: 900, step: 50, unit: ""},
      {name: "to", label: "Ending weight", type: "range", min: 300, max: 900, step: 50, unit: ""},
    ],
    presets: [
      {name: "Gentle", tint: ["#ff7045", "#fff7ce"], values: {radius: 110, from: 350, to: 650}},
      {name: "Bold", tint: ["#fff7ce", "#ee876b"], values: {radius: 170, from: 300, to: 900}},
      {name: "Reverse", tint: ["#ee876b", "#ff7045"], values: {radius: 130, from: 900, to: 300}},
    ],
  },
  "ticker": {
    controls: [
      {name: "speed", label: "Speed", type: "range", min: -200, max: 200, step: 5, unit: "px/s"},
      {name: "boost", label: "Scroll boost", type: "range", min: 0, max: 1, step: 0.05, unit: ""},
      {name: "--ticker-gap", label: "Gap", type: "range", min: 5, max: 90, step: 1, unit: "px"},
      {name: "--ticker-fade", label: "Fade", type: "range", min: 0, max: 30, step: 1, unit: "%"},
    ],
    presets: [
      {name: "Calm", tint: ["#62c29a", "#efb786"], values: {speed: 40, boost: 0.45, "--ticker-gap": 32, "--ticker-fade": 8}},
      {name: "Fast", tint: ["#efb786", "#f7e6bc"], values: {speed: 130, boost: 1, "--ticker-gap": 50, "--ticker-fade": 12}},
      {name: "To the right", tint: ["#f7e6bc", "#62c29a"], values: {speed: -65, boost: 0.7, "--ticker-gap": 24, "--ticker-fade": 4}},
    ],
  },
  "dock": {
    controls: [
      {name: "size", label: "Size", type: "range", min: 48, max: 128, step: 2, unit: "px", group: "Behavior"},
      {name: "reach", label: "Reach", type: "range", min: 40, max: 320, step: 5, unit: "px", group: "Behavior"},
      {name: "--dock-item", label: "Icon background", type: "color", modes: ["colorful", "none"], group: "Color"},
      {name: "--dock-item-radius", label: "Corner radius", type: "range", min: 0, max: 50, step: 1, unit: "%", group: "Behavior"},
      {name: "--dock-bar", label: "Bar background", type: "color", alpha: "38", group: "Color"},
      {name: "--dock-item-size", label: "Resting size", type: "range", min: 32, max: 72, step: 1, unit: "px", group: "Behavior"},
      {name: "--dock-icon-size", label: "Icon size", type: "range", min: 30, max: 90, step: 1, unit: "%", group: "Behavior"},
      {name: "--dock-gap", label: "Gap", type: "range", min: 0, max: 20, step: 1, unit: "px", group: "Behavior"},
      {name: "--dock-icon", label: "Icon color", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Colorful", tint: ["#ff6b5f", "#ffc23d", "#3ccf7a", "#3979ee", "#a46bff"], values: {size: 72, reach: 200, "--dock-item": "colorful", "--dock-item-radius": 26, "--dock-bar": "#ffffff"}},
      {name: "Ocean", tint: ["#3979ee", "#9cc4ff"], values: {size: 72, reach: 200, "--dock-item": "#3979ee", "--dock-item-radius": 26, "--dock-bar": "#ffffff"}},
      {name: "Graphite", tint: ["#2f343d", "#8d96a6"], values: {size: 96, reach: 220, "--dock-item": "#2f343d", "--dock-item-radius": 22, "--dock-bar": "#8d96a6"}},
      {name: "Mint", tint: ["#21b893", "#c8f5e8"], values: {size: 72, reach: 110, "--dock-item": "#21b893", "--dock-item-radius": 50, "--dock-bar": "#c8f5e8"}},
    ],
  },
  "orbit": {
    controls: [
      {name: "speed", label: "Speed", type: "range", min: 0, max: 450, step: 5, unit: "px/s"},
      {name: "length", label: "Length", type: "range", min: 0.05, max: 1, step: 0.05, unit: ""},
      {name: "count", label: "Lights", type: "range", min: 1, max: 3, step: 1, unit: ""},
      {name: "--orbit-color", label: "Color", type: "color"},
      {name: "--orbit-width", label: "Width", type: "range", min: 1, max: 6, step: 0.5, unit: "px"},
    ],
    presets: [
      {name: "Calm", tint: ["#81eaff"], values: {speed: 120, length: 0.35, count: 1, "--orbit-color": "#81eaff", "--orbit-width": 2}},
      {name: "Two lights", tint: ["#d59cff"], values: {speed: 180, length: 0.25, count: 2, "--orbit-color": "#d59cff", "--orbit-width": 2}},
      {name: "Neon", tint: ["#bfff67"], values: {speed: 315, length: 0.3, count: 3, "--orbit-color": "#bfff67", "--orbit-width": 3}},
    ],
  },
  "dots": {
    controls: [
      {name: "pattern", label: "Pattern", type: "choice", options: {swell: "Waves", rings: "Rings", fronts: "Fronts", still: "Still"}, group: "Behavior"},
      {name: "spacing", label: "Spacing", type: "range", min: 12, max: 44, step: 1, unit: "", group: "Behavior"},
      {name: "size", label: "Radius", type: "range", min: 1, max: 7, step: 0.5, unit: "", group: "Behavior"},
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", group: "Behavior"},
      {name: "strength", label: "Strength", type: "range", min: 0, max: 1, step: 0.05, unit: "", group: "Behavior"},
      {name: "--dots-from", label: "First color", type: "color", group: "Color"},
      {name: "--dots-to", label: "Second color", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Gentle wave", tint: ["#243964", "#9cc4ff"], values: {pattern: "swell", spacing: 21, size: 3, speed: 0.7, strength: 0.65, "--dots-from": "#243964", "--dots-to": "#9cc4ff"}},
      {name: "Rings", tint: ["#452032", "#ff7a4d"], values: {pattern: "rings", spacing: 16, size: 3, speed: 1.3, strength: 0.95, "--dots-from": "#452032", "--dots-to": "#ff7a4d"}},
      {name: "Rain", tint: ["#143050", "#50efd6"], values: {pattern: "fronts", spacing: 13, size: 2, speed: 2.7, strength: 0.8, "--dots-from": "#143050", "--dots-to": "#50efd6"}},
      {name: "Quiet", tint: ["#7387af", "#e8f2ff"], values: {pattern: "still", spacing: 30, size: 3, speed: 0, strength: 0.9, "--dots-from": "#7387af", "--dots-to": "#e8f2ff"}},
    ],
  },
  "aurora": {
    controls: [
      {name: "speed", label: "Speed", type: "range", min: 0, max: 4, step: 0.1, unit: "", shuffle: [0.4,1.8], group: "Behavior"},
      {name: "height", label: "Height", type: "range", min: 0.1, max: 3, step: 0.1, unit: "", shuffle: [0.8,1.7], group: "Behavior"},
      {name: "level", label: "Level", type: "range", min: -0.3, max: 0.6, step: 0.05, unit: "", shuffle: [-0.15,0.25], group: "Behavior"},
      {name: "strength", label: "Strength", type: "range", min: 0, max: 2, step: 0.05, unit: "", shuffle: [0.85,1.5], group: "Behavior"},
      {name: "--aurora-from", label: "First color", type: "color", group: "Color"},
      {name: "--aurora-to", label: "Second color", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Midnight", tint: ["#52ffc9", "#9955ff"], values: {speed: 0.8, height: 1.2, level: 0, strength: 1.1, "--aurora-from": "#52ffc9", "--aurora-to": "#9955ff"}},
      {name: "Dawn", tint: ["#ff6163", "#ffce63"], values: {speed: 1.2, height: 0.9, level: 0, strength: 1.3, "--aurora-from": "#ff6163", "--aurora-to": "#ffce63"}},
      {name: "Ice", tint: ["#64ffff", "#255bff"], values: {speed: 0.5, height: 1.6, level: 0, strength: 1, "--aurora-from": "#64ffff", "--aurora-to": "#255bff"}},
    ],
  },
  "assemble": {
    replay: true,
    controls: [
      {name: "from", label: "Entrance", type: "choice", options: {rise: "Rise", scatter: "Scatter", fold: "Fold", focus: "Focus"}},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 4000, step: 50, unit: "ms"},
      {name: "stagger", label: "Stagger", type: "range", min: 0, max: 200, step: 5, unit: "ms"},
    ],
    presets: [
      {name: "Rise", tint: ["#9cc4ff", "#e5c4ff"], values: {from: "rise", duration: 750, stagger: 50}},
      {name: "Scatter", tint: ["#e5c4ff", "#83ece0"], values: {from: "scatter", duration: 1100, stagger: 35}},
      {name: "Fold", tint: ["#83ece0", "#a2bafa"], values: {from: "fold", duration: 850, stagger: 60}},
      {name: "Focus", tint: ["#a2bafa", "#9cc4ff"], values: {from: "focus", duration: 1200, stagger: 40}},
    ],
  },
  "cipher": {
    replay: true,
    controls: [
      {name: "charset", label: "Characters", type: "choice", options: {letters: "Letters", digits: "Digits", blocks: "Blocks"}},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 4000, step: 50, unit: "ms"},
      {name: "--cipher-color", label: "Scrambled", type: "color"},
    ],
    presets: [
      {name: "Letters", tint: ["#9cc4ff", "#83ece0"], values: {charset: "letters", duration: 1500}},
      {name: "Digits", tint: ["#83ece0", "#d9b7ff"], values: {charset: "digits", duration: 1050}},
      {name: "Blocks", tint: ["#d9b7ff", "#9cc4ff"], values: {charset: "blocks", duration: 1900}},
    ],
  },
  "counter": {
    replay: true,
    controls: [
      {name: "value", label: "Value", type: "text", numeric: true},
      {name: "prefix", label: "Prefix", type: "choice", options: {"": "None", "$": "$", "★ ": "★"}},
      {name: "suffix", label: "Suffix", type: "choice", options: {"": "None", "%": "%", "+": "+"}},
      {name: "decimals", label: "Decimals", type: "range", min: 0, max: 2, step: 1, unit: ""},
      {name: "duration", label: "Duration", type: "range", min: 100, max: 4000, step: 50, unit: "ms"},
      {name: "locale", label: "Number format", type: "choice", options: {en: "English", de: "German", fr: "French", pl: "Polish", ja: "Japanese"}},
    ],
    presets: [
      {name: "Revenue", tint: ["#7fe0b8", "#9cc4ff"], values: {value: "24860", prefix: "$", suffix: "", decimals: 0, duration: 1600}},
      {name: "Percent", tint: ["#9cc4ff", "#ffcf78"], values: {value: "87.5", prefix: "", suffix: "%", decimals: 1, duration: 1200}},
      {name: "Stars", tint: ["#ffcf78", "#7fe0b8"], values: {value: "4250", prefix: "★ ", suffix: "", decimals: 0, duration: 1900}},
    ],
  },
  "stack": {
    controls: [
      {name: "spread", label: "Spread", type: "range", min: 0, max: 18, step: 1, unit: ""},
      {name: "rotation", label: "Rotation", type: "range", min: 0, max: 15, step: 1, unit: "°"},
      {name: "label", label: "Button label", type: "text"},
      {name: "status", label: "Status", type: "text"},
    ],
    presets: [
      {name: "Scattered", tint: ["#f9b76a", "#5bdcbc"], values: {spread: 16, rotation: 7}},
      {name: "Fan", tint: ["#5bdcbc", "#9cc4ff"], values: {spread: 5, rotation: 14}},
      {name: "Aligned", tint: ["#9cc4ff", "#f9b76a"], values: {spread: 3, rotation: 0}},
    ],
  },
}

// null leaves a contextual color or an optional marker up to the element.
const range = (name, label, min, max, step = 1, unit = 'px') => ({name, label, type:'range', min, max, step, unit})
const color = (name, label) => ({name, label, type:'color'})
const preset = (name, tint, values = {}) => ({name, tint:[tint], values})
const glide = 'cubic-bezier(.22,.75,.3,1)'
function field(title, controls = [], quick = {}, slow = {}) {
  const duration = '--rdev-duration'
  return {
    controls: [
      ...controls, color('--rdev-accent', 'Accent'),
      range(duration, 'Duration', 0, 700, 10, 'ms'),
      {name:'--rdev-ease', label:'Easing', type:'choice', options:{[glide]:'Glide', 'ease-out':'Ease out', 'ease-in-out':'Ease in out', linear:'Linear'}},
    ],
    presets: [
      preset(title, '#ff7a4d', {'--rdev-accent':'#ff7a4d'}),
      preset('Iris', '#bd9aff', {'--rdev-accent':'#bd9aff', [duration]:120, '--rdev-ease':'ease-out', ...quick}),
      preset('Lagoon', '#62e1cb', {'--rdev-accent':'#62e1cb', [duration]:480, '--rdev-ease':'ease-in-out', ...slow}),
    ],
  }
}

Object.assign(panels, {
  signature: field('Signature', [
    range('--signature-thickness', 'Thickness', 1, 6), range('--signature-inset', 'Inset', 0, 3, .05, 'em'),
  ], {'--signature-thickness':4, '--signature-inset':.4}, {'--signature-thickness':1, '--signature-inset':1.5}),
  scale: field('Scale', [range('--scale-step', 'Tick spacing', 3, 32)], {'--scale-step':5}, {'--scale-step':18}),
  magnet: field('Magnet', [range('--magnet-strength', 'Strength', 0, 1, .01, '')], {'--magnet-strength':.45}, {'--magnet-strength':.3}),
  receipt: field('Receipt', [color('--rdev-success', 'Success')]),
  'file-drop': field('File Drop'),
  press: {
    controls:[range('--press-radius', 'Press radius', 20, 220)],
    presets:[preset('Press', '#688798'), preset('Pinpoint', '#dc9456', {'--press-radius':36, photo:'fox'}), preset('Deep', '#426b91', {'--press-radius':175, photo:'ice-cave'})],
  },
  bevel: {
    controls:[range('--bevel-width', 'Bevel width', 3, 22), color('--bevel-color', 'Edge light')],
    presets:[preset('Bevel', '#ffffff'), preset('Amber', '#ffbd79', {'--bevel-width':18, '--bevel-color':'#ffbd79', photo:'tiger'}), preset('Frost', '#99eeff', {'--bevel-width':4, '--bevel-color':'#99eeff', photo:'wave'})],
  },
})

const choice = (name, label, options) => ({name, label, type:'choice', options})
const toggle = (name, label) => ({name, label, type:'toggle'})
const focus = {...color('--rdev-accent', 'Focus outline'), inherited:'#ff7a4d'}
Object.assign(panels, {
  glow: {
    controls:[{...color('--glow-color', 'Shared color'), disabledBy:'each'}, range('--glow-size', 'Light size', 120, 520, 10), range('--glow-width', 'Edge width', .5, 6, .5), range('--glow-fill', 'Light inside', 0, 1, .01, '')],
    presets:[
      preset('Glow', '#ff7a4d', {each:true, '--glow-color':'#ff7a4d'}),
      preset('Lagoon', '#7fe0b8', {'--glow-color':'#7fe0b8', '--glow-size':440, '--glow-fill':.22}),
      preset('Neon', '#df91ff', {'--glow-color':'#df91ff', '--glow-size':160, '--glow-width':3, '--glow-fill':0}),
    ],
  },
  holo: {
    controls:[
      choice('pattern', 'Foil pattern', {cosmos:'Stardust', rainbow:'Rainbow bands', cracked:'Cracked mirror'}),
      choice('--holo-area', 'Foil area', {0:'Whole card', [artArea]:'Artwork'}),
      {...choice('--holo-image', 'Pattern override', {
        'built-in pattern':'None',
        'linear-gradient(125deg, gold, violet, cyan)':'Opal',
        'repeating-linear-gradient(45deg, silver, transparent 8px)':'Silver',
      }), omitDefault:true},
      range('--holo-strength', 'Foil strength', 0, 1, .01, ''), range('tilt', 'Tilt', 0, 30, 1, '°'),
    ],
    presets:[
      preset('Hologram', '#e6cb8b'),
      preset('Tropical', '#7fe0b8', {pattern:'rainbow', '--holo-area':artArea, photo:'lorikeet', headline:'Canopy King', tilt:22}),
      preset('Frost', '#99eeff', {pattern:'cracked', '--holo-strength':.55, photo:'ice-cave', headline:'Ice Vault', realm:'Glacier', tilt:9}),
    ],
  },
  lenticular: {
    controls:[choice('orientation', 'Direction', {auto:'Automatic', horizontal:'Left–right', vertical:'Top–bottom'}), range('--lenticular-pitch', 'Lens pitch', 2, 24), focus],
    presets:[
      preset('Lenticular', '#ffad70', {orientation:'auto'}),
      preset('Tide', '#69d6e0', {front:'wave', back:'jellyfish', orientation:'vertical', '--lenticular-pitch':12}),
      preset('Wild', '#ebba68', {front:'tiger', back:'fox', '--lenticular-pitch':3}),
    ],
  },
  aperture: {
    controls:[range('duration', 'Cycle time', 0, 3000, 10, 'ms'), {...color('--aperture-color', 'Blades'), omitDefault:true}, color('--aperture-background', 'Background'), focus, {name:'aria-label', label:'Button label', type:'text', literal:true, max:96, default:''}],
    presets:[
      preset('Aperture', '#303438'),
      preset('Brass', '#ab783e', {duration:1150, '--aperture-color':'#ab783e', front:'tiger', back:'fox'}),
      preset('Steel', '#526d87', {duration:280, '--aperture-color':'#526d87', front:'ice-cave', back:'aurora'}),
    ],
  },
  peel: {
    controls:[range('--rdev-duration', 'Peel time', 0, 1200, 10, 'ms'), range('--peel-limit', 'Single photo fold', 16, 320), color('--peel-paper', 'Paper'), color('--peel-background', 'Background')],
    presets:[
      preset('Peel', '#fffaf0', {'--rdev-duration':350}),
      preset('Postcard', '#ffc49e', {front:'balloons', back:'volcano', '--peel-paper':'#ffc49e', '--rdev-duration':540}),
      preset('Ice', '#addef8', {front:'ice-cave', back:'none', '--peel-paper':'#addef8', '--peel-limit':210}),
    ],
  },
  seam: {
    controls:[range('--seam-strength', 'Stitch strength', 0, 100, 1, ''), choice('gap', 'Gap', {'1rem':'Regular', 'clamp(12px, 2vw, 28px)':'Responsive', '6px':'Narrow', '32px':'Wide'}), color('--rdev-accent', 'Thread color')],
    presets:[
      preset('Seam', '#ff7a4d', {'--rdev-accent':'#ff7a4d', gap:'clamp(12px, 2vw, 28px)'}),
      preset('Surf', '#70ddff', {gap:'6px', '--seam-strength':90, '--rdev-accent':'#70ddff', first:'wave', third:'jellyfish'}),
      preset('Safari', '#ffce79', {gap:'32px', '--seam-strength':25, '--rdev-accent':'#ffce79', first:'fox', second:'tiger', third:'lorikeet'}),
    ],
  },
  spotlight: {
    controls:[range('--spotlight-radius', 'Radius', 24, 220), range('--spotlight-softness', 'Edge softness', 0, 100, 1, '%'), color('--spotlight-color', 'Light color'), color('--spotlight-ink', 'Ink')],
    presets:[
      preset('Spotlight', '#bcff85', {'--spotlight-ink':'#b7c7e3'}),
      preset('Ember', '#ff9664', {'--spotlight-radius':165, '--spotlight-softness':75, '--spotlight-color':'#ff9664', '--spotlight-ink':'#d7b6ac'}),
      preset('Ice', '#83eeff', {'--spotlight-radius':62, '--spotlight-softness':5, '--spotlight-color':'#83eeff', '--spotlight-ink':'#8297c8'}),
    ],
  },
  prism: {
    controls:[range('band', 'Band width', 0, 300), range('depth', 'Refraction', 0, 60), {...range('angle', 'Fixed angle', 0, 360, 1, '°'), default:null, modes:['auto']}, toggle('no-spectrum', 'Disable spectrum'), toggle('preview', 'Always visible')],
    presets:[
      preset('Prism', '#ac8bf8', {angle:22}),
      preset('Crystal', '#91e6ff', {photo:'ice-cave', band:150, depth:36, angle:90, 'no-spectrum':true, preview:true}),
      preset('Sunset', '#ff9966', {photo:'balloons', band:60, depth:26, preview:true}),
    ],
  },
  slats: {
    controls:[choice('orientation', 'Orientation', {vertical:'Vertical', horizontal:'Horizontal'}), range('count', 'Number of strips', 3, 24, 1, '')],
    presets:[preset('Slats', '#ffad70'), preset('Horizon', '#84c5eb', {orientation:'horizontal', count:5, photo:'wave'}), preset('Reeds', '#87cda8', {count:19, photo:'aurora'})],
  },
  halftone: {
    controls:[range('--halftone-pitch', 'Dot pitch', 3, 16)],
    presets:[preset('Halftone', '#e4ac65'), preset('Poster', '#f2e9d5', {material:'text', '--halftone-pitch':13}), preset('Fine print', '#90bafb', {photo:'wave', '--halftone-pitch':4})],
  },
})

// The basics wear the three looks of the site.
const looks = {
  Block:[['#ff8fb8', '#2b1036'], {'--rdev-accent':'#2b1036', '--rdev-on-accent':'#ffffff', '--rdev-paper':'#ffffff', '--rdev-ink':'#2b1036', '--rdev-pop':'#ff8fb8', '--rdev-on-pop':'#2b1036', '--rdev-radius':0,
    '--rdev-success':'#12684a', '--rdev-warning':'#8a4b00', '--rdev-error':'#b3203a', '--rdev-success-soft':'#93e3bd', '--rdev-warning-soft':'#ffb98a', '--rdev-error-soft':'#ffb4c4'}],
  Soft:[['#f6cdc1', '#14614d'], {'--rdev-accent':'#14614d', '--rdev-on-accent':'#ffffff', '--rdev-paper':'#fafaf7', '--rdev-ink':'#17231f', '--rdev-pop':'#f6cdc1', '--rdev-on-pop':'#17231f', '--rdev-radius':12,
    '--rdev-success':'#12684a', '--rdev-warning':'#8a4b00', '--rdev-error':'#b3203a', '--rdev-success-soft':'#cfe9d9', '--rdev-warning-soft':'#f6e3c4', '--rdev-error-soft':'#f8d9d6'}],
  Night:[['#c3b8ff', '#1d2130'], {'--rdev-accent':'#8ff0cf', '--rdev-on-accent':'#0b1a17', '--rdev-paper':'#1d2130', '--rdev-ink':'#f1f3fb', '--rdev-pop':'#c3b8ff', '--rdev-on-pop':'#14121f', '--rdev-radius':6,
    '--rdev-success':'#8ff0cf', '--rdev-warning':'#ffc46b', '--rdev-error':'#ff8d9c', '--rdev-success-soft':'#2f4a4d', '--rdev-warning-soft':'#4a4339', '--rdev-error-soft':'#403240'}],
}
const lookNames = {'--rdev-accent':'Accent', '--rdev-on-accent':'Text on accent', '--rdev-paper':'Paper', '--rdev-ink':'Ink', '--rdev-pop':'Sliding block', '--rdev-on-pop':'Text on the block', '--rdev-success':'Good', '--rdev-warning':'Warning', '--rdev-error':'Wrong', '--rdev-success-soft':'Good, background', '--rdev-warning-soft':'Warning, background', '--rdev-error-soft':'Bad, background', '--rdev-radius':'Corners'}
function basic(names, controls = [], values = {}) {
  const colors = names.map(name => '--rdev-' + name)
  return {
    controls:[...controls, ...colors.map(name => ({...(name === '--rdev-radius' ? range(name, lookNames[name], 0, 26) : color(name, lookNames[name])), group:'Colors'}))],
    presets:Object.entries(looks).map(([name, [tint, look]]) => ({name, tint, values:{...values, ...Object.fromEntries(colors.map(key => [key, look[key]]))}})),
  }
}
const base = ['accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius']
const states = ['success', 'warning', 'error', 'success-soft', 'warning-soft', 'error-soft', 'accent', 'on-accent', 'paper', 'ink', 'radius']
const slide = range('--rdev-duration', 'Duration', 0, 900, 10, 'ms')
const tone = {...choice('tone', 'Tone', {none:'Neutral', accent:'Accent', good:'Good', warning:'Warning', bad:'Bad'}), omitDefault:true}
const shape = (name, tint, min, gap) => ({name, tint:[tint], values:{'--grid-min':min, '--grid-gap':gap}})
Object.assign(panels, {
  header:basic(['accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius'], [range('--header-height', 'Height', 56, 120), slide]),
  footer:basic(['pop', 'on-pop', 'paper', 'ink', 'radius'], [toggle('quiet', 'Quiet'), slide]),
  grid:{controls:[range('--grid-min', 'Smallest column', 120, 360, 10), range('--grid-gap', 'Space between', 0, 48)], presets:[shape('Even', '#ffd35c', 200, 20), shape('Tight', '#ff8fb8', 160, 4), shape('Large', '#93e3bd', 320, 28)]},
  carousel:basic(base, [range('--carousel-size', 'Slide width', 160, 420, 10), range('--carousel-gap', 'Space between', 0, 48), slide], {'--carousel-size':240}),
  table:basic(['accent', 'paper', 'ink', 'pop', 'on-pop', 'radius'], [toggle('sortable', 'Sorting'), toggle('stack', 'Cards on phones'), range('--table-space', 'Space', 8, 28), slide], {sortable:true, stack:true}),
  board:{
    controls:[range('columns', 'Plates in a row', 10, 18, 1, ''), range('rows', 'Rows', 3, 6, 1, ''), toggle('play', 'Turn under the pointer'), range('--board-gap', 'Space between', 1, 14), range('--board-radius', 'Corners', 0, 20), color('--board-1', 'First slide'), color('--board-3', 'Second slide'), color('--board-2', 'Third slide'), color('--board-light', 'Time'), color('--board-blank', 'Empty plates'), color('--board-ink', 'Letters')].map(control => ({...control, group:control.type === 'color' ? 'Colors' : 'Plates'})),
    presets:[
      {name:'Plum', tint:['#1d1124', '#c7b5ff'], values:{play:true}},
      {name:'Coal', tint:['#181a1e', '#ffb454'], values:{play:true, '--board-1':'#ffb454', '--board-2':'#ff927c', '--board-3':'#ffe48c', '--board-light':'#f5f6f8', '--board-blank':'#30343b', '--board-ink':'#1b1508'}},
      {name:'Pine', tint:['#10231f', '#b5efc6'], values:{play:true, '--board-1':'#b5efc6', '--board-2':'#ffab8f', '--board-3':'#ffe27a', '--board-light':'#eefaf4', '--board-blank':'#23453c', '--board-ink':'#0b1f1a'}}
    ]
  },
  chart:basic(['accent', 'paper', 'ink', 'radius'], [{...choice('type', 'Kind', {bars:'Bars', line:'Lines'}), omitDefault:true}, range('--chart-height', 'Height', 140, 420, 10)]),
  breadcrumbs:basic(['accent', 'paper', 'ink', 'pop', 'on-pop', 'radius'], [slide]),
  pagination:basic(base, [range('page', 'Current page', 1, 24), range('pages', 'Pages', 1, 60), slide], {page:5, pages:24}),
  skeleton:basic(['accent', 'on-accent', 'paper', 'ink', 'radius'], [toggle('loading', 'Loading'), range('--skeleton-duration', 'Pulse', 300, 2400, 50, 'ms')], {loading:true}),
  empty:basic(['accent', 'on-accent', 'paper', 'ink', 'pop', 'on-pop', 'radius'], [{...choice('kind', 'Picture', {none:'List', search:'Search', error:'Error'}), omitDefault:true}, range('--empty-space', 'Space', 16, 96), slide], {kind:'search'}),
  button:basic(['error', ...base], [{...choice('kind', 'Kind', {none:'Strong', quiet:'Quiet', text:'Text', danger:'Danger'}), omitDefault:true}, {...choice('size', 'Size', {none:'Medium', small:'Small', large:'Large'}), omitDefault:true}, slide], {size:'large'}),
  field:basic(['error', ...base], [slide]),
  choice:basic(['error', ...base], [toggle('card', 'As cards'), slide], {card:true}),
  card:basic(base, [choice('--card-photo', 'Photo', {'4 / 3':'4 : 3', '1':'Square', '16 / 9':'16 : 9', '3 / 4':'Tall'}), range('--card-space', 'Space', 12, 40), slide]),
  label:basic(states, [tone], {tone:'good'}),
  alert:basic(states, [tone], {tone:'warning'}),
  avatar:basic(['pop', 'on-pop'], [range('--avatar-size', 'Size', 28, 120), choice('--avatar-radius', 'Shape', {'50%':'Circle', '28%':'Rounded', '0px':'Square'})], {'--avatar-size':64}),
})

const fan = hero => [
  {...range('--fan-step', 'Fan angle', 4, 18, 1, 'deg'), ...(hero && {default:null, inherited:12})},
  {...range('--fan-card', 'Card width', 40, hero ? 320 : 280), default:null, inherited:hero ? 160 : 200},
  color('--fan-glow', 'Light behind the cards'),
]
const ink = value => ({...color('ink', 'Text'), content:true, default:value})
Object.assign(panels, {
  flow: {
    controls:[range('twist','Twist',0,4,.05,''), range('wave','Wave',0,1,.01,''), range('spread','Spread',0,1,.01,''), range('angle','Angle',-45,45,1,'°'), range('speed','Speed',0,2,.01,''), color('--flow-from','Start color'), color('--flow-to','End color')],
    presets:[preset('Flow','#ff7a4d'), preset('Lagoon','#58fada',{twist:.5, wave:.8, angle:24, '--flow-from':'#58fada','--flow-to':'#386aff'}), preset('Silk','#ed83fe',{twist:3.2, spread:.15, speed:.25,'--flow-from':'#ed83fe','--flow-to':'#ffd797'})],
  },
  autoplay: {
    controls:[{name:'label', label:'Label', type:'text', max:24, literal:true}, color('--rdev-accent','Pointer')],
    presets:[preset('Autoplay','#ff7a4d'), preset('Mint','#72f2bb',{label:'Studio','--rdev-accent':'#72f2bb'}), preset('Lilac','#ceaaff',{label:'Guest','--rdev-accent':'#ceaaff'})],
  },
  'card-fan': {
    controls:[...fan(false), choice('track','Follow pointer',{self:'On cards',page:'Across page'}), toggle('fit','Fit container')],
    presets:[preset('Card Fan','#2b4a96',{'--fan-glow':'#2b4a96'}), preset('Alpine','#448c9a',{'--fan-step':7,'--fan-glow':'#448c9a',photo2:'ice-cave',photo3:'cabin',photo4:'night-cabin'}), preset('Embers','#ab463a',{'--fan-step':16,'--fan-glow':'#ab463a',photo1:'balloons',photo2:'fox',photo3:'eruption'})],
  },
  hero: {
    controls:[...fan(true), color('--rdev-paper','Background'), color('--rdev-ink','Text'), color('--rdev-accent','Accent'), color('--rdev-on-accent','Button text')],
    presets:[preset('Card Fan Hero','#ff7a4d'), preset('Pine','#96eec7',{'--rdev-paper':'#082720','--rdev-accent':'#96eec7','--fan-glow':'#157862'}), preset('Plum','#ffc6de',{'--rdev-paper':'#301932','--rdev-accent':'#ffc6de','--fan-glow':'#873d83'})],
  },
  fragment: {
    controls:[range('gap','Gap',0,44), range('rotation','Rotation',0,32,1,'°'), range('speed','Joining time',0,1500,50,'ms'), {...color('--fragment-color','Glow and lightning'), omitDefault:true}, toggle('no-glow','Disable edge glow'), toggle('no-lightning','Disable lightning'), toggle('paused','Pause animation')],
    presets:[preset('Fragment','#75e0a2'), preset('Frost','#a4e5ff',{photo:'ice-cave',gap:10,rotation:4,'--fragment-color':'#a4e5ff','no-lightning':true}), preset('Spark','#ff8844',{photo:'eruption',gap:32,rotation:22,speed:350,'--fragment-color':'#ff8844'})],
  },
  preset: {
    controls:[color('--rdev-accent','Form accent')],
    presets:[preset('Create Preset','#ff7a4d'), preset('Lime','#d1f68a',{'--rdev-accent':'#d1f68a'}), preset('Sky','#80ceff',{'--rdev-accent':'#80ceff'})],
  },
  echo: {
    controls:[range('radius','Radius',0,400), range('spread','Spread',0,40), ink('#f9ece0'), color('--echo-left','Left reflection'), color('--echo-right','Right reflection')],
    presets:[preset('Echo','#fd547e'), preset('Neon','#bdff65',{radius:170,spread:14,'--echo-left':'#bdff65','--echo-right':'#a67aff'}), preset('Gold','#ffbf6a',{radius:60,spread:4,ink:'#fff7dd','--echo-left':'#ffbf6a','--echo-right':'#ff693b'})],
  },
  ripple: {
    controls:[range('radius','Radius',0,400), range('strength','Wave strength',0,60), ink('#cde8e8')],
    presets:[preset('Ripple','#cde8e8'), preset('Surf','#72caff',{radius:240,strength:32,ink:'#72caff'}), preset('Dusk','#ffbfac',{radius:70,strength:8,ink:'#ffbfac'})],
  },
  diorama: {
    controls:[range('tilt','Tilt',0,30,1,'°'), range('depth','Relief depth',0,50)],
    presets:[preset('Diorama','#df9e7b'), preset('Glacier','#7adfff',{photo:'ice-cave',tilt:22,depth:38}), preset('Mist','#80b3aa',{photo:'volcano-morning',tilt:6,depth:10})],
  },
  raster: {
    controls:[range('cell','Pixel size',4,48), range('radius','Trail radius',12,240)],
    presets:[preset('Raster','#f4bf53'), preset('Blocks','#ef985a',{photo:'tiger',cell:32,radius:150}), preset('Grain','#6f93ff',{photo:'wave',cell:5,radius:48})],
  },
})

const lookOptions = {none:'Normal', flap:'Flap', 'flap coal':'Coal', 'flap pine':'Pine'}
// The switch above the preview picks the layout. Presets and Shuffle leave it alone.
for (const [kind, {layouts, site}] of Object.entries(sections)) {
  const forms = ['contact', 'call-to-action'].includes(kind)
  const pick = {...choice('layout', site ? 'Page' : 'Layout', layouts), content:true, keep:true, default:firstLayout(kind)}
  if (kind === 'club') {
    panels[kind] = {controls:[pick, {...choice('look', 'Look', {flap:'Flap'}), omitDefault:true, keep:true}], presets:[{name:'Plum', tint:['#1d1124', '#c7b5ff'], values:{}}]}
    continue
  }
  if (site) {
    const names = [...base, 'error', 'error-soft', ...(kind === 'app' ? ['success', 'success-soft', 'warning', 'warning-soft'] : [])]
    const values = look => Object.fromEntries(names.map(name => ['--rdev-' + name, name === 'radius' ? parseFloat(look[name]) : look[name]]))
    panels[kind] = {...basic(names, [pick]), presets:Object.entries(siteColors[kind]).map(([name, look]) => ({name, tint:[look.pop, look.accent], values:values(look)}))}
    continue
  }
  panels[kind] = basic(forms ? [...base, 'error', 'error-soft'] : base, [pick, {...choice('look', 'Look', lookOptions), omitDefault:true, keep:true}])
}

addContent(panels)

// Flap has its own colors and corners. The page of Sidebar is drawn for light colors only.
export const flapColors = [
  {name:'Plum', value:'flap', tint:['#1d1124', '#c7b5ff']},
  {name:'Coal', value:'flap coal', tint:['#181a1e', '#ffb454']},
  {name:'Pine', value:'flap pine', tint:['#10231f', '#b5efc6']},
]
export const ownedByLook = control => control.type === 'color' || ['--rdev-radius', '--avatar-radius', '--tabs-gap'].includes(control.name)
for (const name of flapped) if (name !== 'sidebar')
  panels[name].controls.unshift({...choice('look', 'Look', lookOptions), omitDefault:true, keep:true, group:panels[name].controls[0]?.group})

// Presets keep library defaults for settings they do not name.
for (const [id, panel] of Object.entries(panels))
  for (const s of settingsFor(id))
    for (const preset of panel.presets) if (!(s.name in preset.values)) preset.values[s.name] = s.default

// Scenes that fill the whole view: a different page background would not show.
// Photo effects stand on the color of their preset. Seam and Fragment draw lines in that color.
export const grounded = new Set('slats prism raster diorama halftone press bevel lenticular aperture peel holo card-fan stack'.split(' '))
export const covered = new Set('roll shine hold burst press-button morph segment submit trace pointer tug glimpse trail roam toss wake peek sideways expand sidebar bento chapters curtain spill canopy squish reveal fold split pile beams drift badge fluid bubble contour warp aurora'.split(' ').concat(Object.keys(sections)))

export function settingsFor(id) {
  return panels[id].controls.map(control => {
    if (control.content) return {...control, raw: String(control.default), description: control.label}
    const [, , , raw, description] = properties[id].find(([name]) => name === control.name)
    let value = raw
    switch (control.type) {
      case 'range': value = raw === 'none' ? null : parseFloat(raw); break
      case 'toggle': value = raw === 'true'; break
      case 'color':
        value = raw.startsWith('#') ? raw.length <= 5
          ? '#' + [...raw.slice(1,4)].map(x => x+x).join('')
          : raw.slice(0,7) : ({white:'#ffffff', black:'#000000'})[raw] ?? null
        break
      case 'text': if (raw === 'browser message' || raw === 'empty string' || raw === 'none' && !control.name.startsWith('--')) value = ''
    }
    return {...control, default:'default' in control ? control.default : value, raw, description}
  })
}
