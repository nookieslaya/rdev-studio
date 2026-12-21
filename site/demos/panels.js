import {addContent} from './content.js'
import {properties} from '../props.js'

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
      {name: "--color-edge", label: "Edge", type: "color"},
      {name: "--color-ring", label: "Ring", type: "color"},
      {name: "--color-field", label: "Field", type: "color"},
    ],
    presets: [
      {name: "Pine", tint: ["#787e73", "#234f42"], values: {swatches: "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#787e73", "--color-ring": "#234f42", "--color-field": "#fffef7"}},
      {name: "Night", tint: ["#3a465c", "#9cc4ff"], values: {"swatches": "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#3a465c", "--color-ring": "#9cc4ff", "--color-field": "#101827"}},
      {name: "Clay", tint: ["#c9b7a6", "#b4532a"], values: {"swatches": "#52ffc9 #9652ed #2962dc #ff6163", "--color-edge": "#c9b7a6", "--color-ring": "#b4532a", "--color-field": "#fff8f1"}},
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
      {name: "Conference", tint: ["#4433dd", "#ffffff"], values: {length: 145, gravity: 1800, damping: 0.015, "--badge-strap": "#4433dd", "--badge-ink": "#ffffff"}},
      {name: "Light", tint: ["#b0ff64", "#142920"], values: {length: 185, gravity: 700, damping: 0.009, "--badge-strap": "#b0ff64", "--badge-ink": "#142920"}},
      {name: "Heavy", tint: ["#181821", "#ff875b"], values: {length: 100, gravity: 3500, damping: 0.03, "--badge-strap": "#181821", "--badge-ink": "#ff875b"}},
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
      {name: "--contour-line", label: "Lines", type: "color", group: "Color"},
      {name: "--contour-accent", label: "Accent", type: "color", group: "Color"},
    ],
    presets: [
      {name: "Map", tint: ["#577965", "#cf672d"], values: {density: 7, speed: 1, strength: 0.85, "--contour-line": "#577965", "--contour-accent": "#cf672d"}},
      {name: "Night", tint: ["#426e98", "#72eed9"], values: {density: 9, speed: 0.6, strength: 1, "--contour-line": "#426e98", "--contour-accent": "#72eed9"}},
      {name: "Chalk", tint: ["#c7cbbb", "#fff3b7"], values: {density: 5, speed: 0.4, strength: 0.7, "--contour-line": "#c7cbbb", "--contour-accent": "#fff3b7"}},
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
addContent(panels)

// Presets keep library defaults for settings they do not name.
for (const [id, panel] of Object.entries(panels))
  for (const s of settingsFor(id))
    for (const preset of panel.presets) if (!(s.name in preset.values)) preset.values[s.name] = s.default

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
      case 'text': if (raw === 'none' && !control.name.startsWith('--')) value = ''
    }
    return {...control, default:value, raw, description}
  })
}
