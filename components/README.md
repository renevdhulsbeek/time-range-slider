# Components

Web Components (custom elements with Shadow DOM) that mirror the Figma **Library** components one-to-one. They have no dependencies and no build step.

```html
<link rel="stylesheet" href="tokens/build/tokens.css">
<link rel="stylesheet" href="fonts/fonts.css">
<script type="module" src="components/index.js"></script>

<time-range-sheet min="08:30" max="18:30" step="30" start="08:30" end="13:30" open></time-range-sheet>
```

All styling comes from the design tokens (`var(--…)`). CSS custom properties pass through the Shadow DOM boundary, so the tokens on `:root` reach every component. Set `data-text-size="extra-large"` on any ancestor to switch to the Extra Large (Accessibility) type sizes.

## Figma mapping

| Element | Figma component | Figma property → attribute |
| --- | --- | --- |
| `<time-stamp>` | Time stamp | Time → `time`, Period → `period`, State → `state` (`default` / `active`) |
| `<slider-handle>` | Slider handle | State → `state` (`default` / `pressed`) |
| `<range-slider>` | Range slider | Pressed → `pressed` (`none` / `start` / `end`, reflected), Show scale → `show-scale`, Min label → `min-label`, Max label → `max-label` |
| `<results-button>` | Results button | Label → `label`, State → `state` (reflected: `default` / `pressed` / `empty`) |
| `<time-range-sheet>` | The sheet in the Playground "Time range" screens (not a Library component) | — |

Figma's `start-offset` and `range-width` variables have no equivalent: code positions the handles from the value.

## `<range-slider>`

| Attribute | Default | |
| --- | --- | --- |
| `min`, `max` | `08:30`, `18:30` | Track bounds, 24-hour `HH:MM` in event-local time |
| `step` | `30` | Minutes per step |
| `min-range` | = `step` | Smallest allowed range |
| `start`, `end` | `min`, `min` + 5 h | Current value; reflected while dragging |
| `start-label`, `end-label` | `Start time`, `End time` | Accessible names |

Properties: `start`, `end` (`"HH:MM"`, settable), `value` (`{ start, end }`).
Events: `input` (every step), `change` (drag end or key press), `activechange` (`{ handle }` when a handle is pressed or keyboard-focused).
Keyboard: arrows ±1 step, Page Up/Down ±2 steps, Home/End to the allowed limit.

## `<results-button>`

`count` sets the label: `0` → "No sessions" (Empty state), `1` → "1 result", `n` → "n results"; without a count it shows "Show sessions". `label` overrides the text. Listen for `click`.

## `<time-range-sheet>`

| Attribute | |
| --- | --- |
| `min`, `max`, `step`, `min-range`, `start`, `end` | Passed to the slider |
| `default-start`, `default-end` | What Reset restores (default: the initial range) |
| `heading` | Title, default "Session time" |
| `count` | Set this from the page whenever the range changes |
| `open` | Slides the sheet in or out |

Events: `rangechange` (`{ start, end }` on every step and on Reset — recalculate and set `count`), `apply` (`{ start, end }`; the sheet closes itself). Setting `start`/`end` from code doesn't fire `rangechange`, so update `count` yourself in that case.

## Values without a token

These come straight from the Figma components or the spec because the Library has no matching token. Each is marked `/* no token */` in the code.

| Where | Value |
| --- | --- |
| Time stamp | padding 9 × 14, gap 5, radius 14, min width 122 |
| Slider handle | 48 px touch target and halo, 20 px knob, 8 px dot |
| Range slider | track height 60 |
| Results button | height 48, min width 168, side padding 28 |
| Sheet | max width 440, top radius 28, top padding 10, grabber 36 × 5, gaps 18 / 10 / 22 / 28, slider inset 18 |
| Sheet title | Avant Garde Demi 17 px (no text style; family and weight come from `headline/large`) |

## Typography choices to confirm in Figma

The Figma components still use Nunito Sans for some text, which isn't part of the Library. The code uses the closest Library text style:

| Text | In Figma | In code |
| --- | --- | --- |
| Time stamp — Period (AM/PM) | Nunito Sans Regular 15 | `body/medium` (Salesforce Sans Regular 16/24) |
| Results button label | Nunito Sans ExtraBold 17 | `action/large` (Salesforce Sans Bold 16/24) |
| Range slider scale labels | Nunito Sans Regular 12 | `caption/medium` (Salesforce Sans Regular 12/18) |
| Sheet — Reset | Nunito Sans SemiBold 15 | `action/medium` (Salesforce Sans Bold 14/20) |
