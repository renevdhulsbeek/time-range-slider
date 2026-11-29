# Time Range Slider — Component Spec

Nov 28, 2026 · Updated Nov 29, 2026 · @René

## Overview

The Time Range Slider is a bottom-sheet filter that lets people narrow a list of event sessions to a time window between 8:30 AM and 6:30 PM. Two handles on one track set the start and end of the window, and a button shows how many sessions match as the range changes.

**Purpose.** Help people find sessions that fit the part of the day they're available, and show the effect of the filter before they apply it.

**Use it when**

- The values are times within one day with fixed opening hours.
- A 30-minute precision is enough.
- Seeing the number of matching results while adjusting helps the decision.

**Don't use it when**

- People need to pick a single time. Use a time picker.
- The range spans several days, or the day has no fixed bounds.
- People need minute-level precision or want to type exact times.

## Anatomy

The component has 14 named parts, listed top to bottom. Use these names in design files, code and reviews.

| # | Part | What it does |
| --- | --- | --- |
| 1 | Sheet | Container that slides up from the bottom edge and holds everything below. |
| 2 | Grabber | Visual cue that the surface is a sheet. Not interactive in the prototype. |
| 3 | Title | Names the filter ("Session time"). Centered. |
| 4 | Reset | Text action that restores the default range. Right-aligned in the title row. |
| 5 | Start time stamp | Shows the start of the range. |
| 6 | Arrow | Separates start and end; reads as "to". |
| 7 | End time stamp | Shows the end of the range. |
| 8 | Track | The full available range, 8:30 AM to 6:30 PM. |
| 9 | Range fill | The selected part of the track, between the two handles. |
| 10 | Start handle | Draggable; sets the start time. |
| 11 | End handle | Draggable; sets the end time. |
| 12 | Halo | Pressed indicator behind the active handle. |
| 13 | Scale labels | The track's minimum and maximum times, under each end. |
| 14 | Results button | Shows the live match count; applies the filter and closes the sheet. |

## Value model

The value is a pair of times, start and end, on a 30-minute grid from 8:30 AM to 6:30 PM, always at least 30 minutes apart.

| Property | Value |
| --- | --- |
| Minimum | 8:30 AM |
| Maximum | 6:30 PM |
| Step | 30 minutes (21 positions on the track) |
| Minimum range | 30 minutes (one step) |
| Maximum range | 10 hours (the full track) |
| Default | 8:30 AM to 1:30 PM |
| Start limits | From 8:30 AM up to 30 minutes before the end |
| End limits | From 30 minutes after the start up to 6:30 PM |
| Display format | 12-hour, h:mm with AM/PM ("8:30 AM"), no leading zero |
| Output | Start and end as local times of the event day, for example 08:30 and 13:30 |

**Matching rule.** A session counts as a result when it starts at or after the start time and ends at or before the end time. Sessions that only partly overlap the range don't count.

## Behavior and interactions

People change the range by dragging a handle; everything else (time stamps, range fill, result count) follows the handle on every step.

**Dragging a handle**

1. Press on a handle. The touch target is 48 × 48 px, larger than the 20 px handle.
2. The handle shows its pressed state and its time stamp turns active (see States).
3. Drag horizontally. The handle keeps the same offset under the finger, so it doesn't jump to the touch point.
4. The handle snaps to the nearest 30-minute position while dragging. There is no free movement between steps.
5. Each new step updates the time stamp, the range fill and the result count immediately.
6. Release. The handle stays where it is, with no momentum, and the pressed and active states clear.

**Collision.** A handle stops 30 minutes before the other handle. Dragging further has no effect; the other handle never moves or swaps places. When the handles are close, the one touched last sits on top, so both stay reachable.

**Track.** Tapping the track or the range fill does nothing. Only the handles are interactive.

**Results button.** Applies the range to the session list and closes the sheet. The label always reflects the current range.

**Reset.** Restores the default range (8:30 AM to 1:30 PM). It's disabled when the range already is the default.

**Sheet.** Slides up when it opens and slides down when the results button is pressed.

**Haptics.** One light tick per step while dragging. In production, use the platform's selection feedback (iOS selection feedback generator, Android `CLOCK_TICK` or `SEGMENT_TICK`).

**Keyboard and assistive input**

| Input | Effect on the focused handle |
| --- | --- |
| Arrow right / up | +30 minutes |
| Arrow left / down | −30 minutes |
| Page up / Page down | ±1 hour |
| Home / End | Move to its earliest or latest allowed position |

## States

Each interactive part has a default state plus the states below. Rows marked *Proposed* aren't in the prototype yet but are needed for production.

| Part | State | Appearance | Trigger |
| --- | --- | --- | --- |
| Handle | Default | 20 px solid circle in `surface/accent/primary/default` | At rest |
| Handle | Pressed | Knob grows to 110% (22 px); 8 px inner dot in `surface/base/secondary`; 48 px halo behind the track | Finger or pointer down on the handle |
| Handle | Focused | 2 px `border/accent/primary` ring with a 3 px gap | Keyboard focus |
| Handle | At limit (*Proposed*) | No visual change; one stronger haptic when it hits the other handle or the track end | Drag past an allowed position |
| Time stamp | Default | `surface/base/secondary` background; time and AM/PM in `content/base/primary` | At rest |
| Time stamp | Active | Background unchanged; time and AM/PM turn `content/accent/primary/default` | Its handle is pressed or keyboard-focused |
| Results button | Default | `surface/accent/primary/default` fill, `content/inverse/primary` label "N results" ("1 result" for one) | Range has matches |
| Results button | Pressed | Same fill as Default; scales to 97% | Finger or pointer down |
| Results button | Empty | Label "No sessions"; 45% opacity | Range has no matches |
| Results button | Loading (*Proposed*) | Keeps the last count, with a small spinner or dimmed label | Count is being fetched |
| Results button | Error (*Proposed*) | Label "Show sessions" without a count | Count couldn't be fetched |
| Reset | Enabled | `content/accent/primary/default` text | Range differs from the default |
| Reset | Disabled | `content/content/emphasis/secondary` text at 50% opacity | Range equals the default |
| Sheet | Hidden | Fully below the screen | Before opening; after applying |
| Sheet | Entering / exiting | Sliding; see Motion | Open; results button pressed |
| Sheet | Visible | Bottom-aligned, flush with the screen edge | Open and idle |

## Visual specs

All values below match the components in the Figma Library and the code in `components/`. Names in code format are Library variables and text styles; in CSS they become custom properties (`content/base/primary` → `--content-base-primary`). Values marked "no token" have no Library variable yet.

**Color**

| Token | Value | Used for |
| --- | --- | --- |
| `surface/base/primary/default` | #FFFFFF | Sheet background |
| `content/base/primary` | #032D60 | Title, times, AM/PM, arrow |
| `content/accent/primary/default` | #2654FF | Active time and AM/PM, Reset |
| `surface/accent/primary/default` | #2654FF | Range fill, handles, results button |
| `content/inverse/primary` | #FFFFFF | Results button label |
| `surface/base/secondary` | #EBF1FF | Time stamp background, halo, inner dot |
| `surface/base/tertiary` | #E1E7F5 | Track |
| `surface/base/quaternary` | #D3D9E5 | Grabber |
| `content/content/emphasis/secondary` | #7C88A3 | Scale labels; disabled Reset (at 50%) |
| `border/accent/primary` | #2654FF | Focus ring |
| (prototype only, no token) | #FF0000 | Background behind the sheet, used as a key color |

**Typography**

All text uses Salesforce Sans. Sizes follow the Typography collection's Baseline mode and scale up in the Extra Large (Accessibility) mode.

| Element | Text style | Font, size / line height |
| --- | --- | --- |
| Title | `title/medium` | Bold 18/26 |
| Time | `title/large` | Bold 20/28, tabular figures |
| AM/PM | `body/medium` | Regular 16/24 |
| Scale labels | `caption/medium` | Regular 12/18 |
| Reset | `action/medium` | Bold 14/20 |
| Results button | `action/large` | Bold 16/24 |

**Size and spacing**

| Element | Spec |
| --- | --- |
| Sheet | Max width 440 px (no token); top corners `radius/xx-large` (40 px); padding 10 px top (no token), `space/24` sides, `space/48` bottom |
| Grabber | 36 × 5 px, 3 px radius; 18 px below it (no token) |
| Title to time stamps | `space/40` |
| Time stamp | Padding 9 × 14 px; 14 px radius; min width 122 px; 5 px between time and AM/PM; 10 px gap to the arrow (no tokens) |
| Arrow | 18 × 18 px |
| Time stamps to slider | 22 px (no token) |
| Slider | Track area 60 px tall; inset 18 px from the sheet content edges (no tokens) |
| Track and range fill | 8 px tall; `radius/small` (4 px) |
| Scale labels | `space/2` below the track area; centred under each end of the track |
| Handle | 20 px knob; 48 × 48 px touch target |
| Halo | 48 px |
| Results button | 48 px tall; min width 168 px; `radius/full`; 28 px side padding; 28 px above it (no tokens) |

**Layering, back to front:** halo, track and range fill, handle, then the handle touched last.

## Motion

The sheet moves in 200 ms with a strong ease-out; feedback on handles and buttons is shorter, between 120 and 180 ms.

| Element | Change | Duration | Easing |
| --- | --- | --- | --- |
| Sheet enter | Slides up from fully below the screen | 200 ms | cubic-bezier(0, 1, 0.16, 1) |
| Sheet exit | Slides down until fully below the screen | 200 ms | cubic-bezier(0, 1, 0.16, 1) |
| Halo | Scales 30% → 100% and fades in | 180 ms scale, 140 ms fade | cubic-bezier(0.2, 0.9, 0.3, 1.3) for scale, ease for fade |
| Handle | Scales to 110% when pressed | 160 ms | cubic-bezier(0.2, 0.9, 0.3, 1.3) |
| Inner dot | Scales 0 → 100% | 140 ms | ease |
| Time stamp | Text color change | 160 ms | ease |
| Results button | Scales to 97% when pressed | 120 ms | ease |
| Handle position | Jumps to each step | None | — |

**Reduced motion.** When the system's reduced-motion setting is on, the halo, handle, inner dot, time stamp and button changes are instant. The sheet still slides; in production, replace the slide with a short fade.

## Accessibility

Each handle is its own adjustable control. All text passes contrast requirements except the scale labels.

**Screen readers**

- Each handle is announced separately as "Start time" or "End time", with its value as a spoken time ("8:30 AM").
- Its allowed range updates as the other handle moves, so assistive tech never offers a value that would overlap.
- iOS: mark each handle as adjustable; swiping up or down moves it 30 minutes.
- Android: expose each handle with range semantics so TalkBack's volume keys or swipe gestures move it 30 minutes.
- After the range changes, announce the new result count politely, without moving focus.

**Touch targets.** 48 × 48 px per handle, meeting Android's 48 dp and iOS's 44 pt minimums.

**Text size.** All text follows the Library text styles, so it grows in the Extra Large (Accessibility) mode. In the prototype, set `data-text-size="extra-large"` on the page to try it.

**Contrast (WCAG 2.2)**

| Foreground | Background | Ratio | Result |
| --- | --- | --- | --- |
| #032D60 time and AM/PM | #EBF1FF | 12.0:1 | Pass |
| #2654FF active time and AM/PM | #EBF1FF | 4.9:1 | Pass |
| #032D60 title | #FFFFFF | 13.6:1 | Pass |
| #2654FF Reset | #FFFFFF | 5.5:1 | Pass |
| #FFFFFF button label | #2654FF | 5.5:1 | Pass |
| #7C88A3 scale labels | #FFFFFF | 3.6:1 | Fails 4.5:1 for 12 px text |
| #2654FF handle | #E1E7F5 track | 4.5:1 | Passes 3:1 for non-text UI |

Disabled Reset is exempt from contrast requirements.

**Fix needed:** the scale labels use `content/content/emphasis/secondary` (#7C88A3). Either switch them to `content/base/primary`, or add a darker secondary text token, for example #5F6A85 (5.4:1 on white).

## Edge cases and platform notes

These cases aren't covered by the prototype's happy path and need a decision or an implementation note before build.

| Case | Expected behavior |
| --- | --- |
| Handles one step apart | Both stay grabbable; the one touched last is on top. Hit areas overlap, so the pressed handle wins. |
| Both handles at the end of the track | Start at 6:00 PM and end at 6:30 PM is valid. Dragging the end handle left pushes against the start limit; it can't pass. |
| Second finger on the other handle | Ignored while one handle is being dragged. Only one handle moves at a time. |
| Drag starts, then the finger moves vertically | The drag continues horizontally; the sheet must not scroll or close. |
| Long press on a handle | No context menu or text selection. |
| Range with no results | Button shows "No sessions"; decide whether it can still be pressed (see Open questions). |
| Event with different hours | Minimum and maximum come from the event's schedule, not hard-coded values; the step and minimum range stay 30 minutes. |
| Time zone | Times are shown in the event's local time, not the device's. |
| Right-to-left languages | The track keeps earlier times on the left; time order is not mirrored. |
| Text size increased | Times and button label grow; the time stamps wrap under each other before they truncate. |
| Rotation or resize mid-drag | The handle keeps its value; positions are recalculated from the value, not from pixels. |

**Platform notes**

- **iOS:** build on a custom control rather than stacking two `UISlider`s, which can't enforce the minimum gap. Present in a sheet with a medium detent.
- **Android:** Material's `RangeSlider` supports a step size and a minimum separation and can be restyled to these specs; present in a `ModalBottomSheet`.
- **Both:** the sheet sits flush with the bottom edge; the 48 px bottom padding already clears the home indicator and gesture bar.

## Open questions

- [ ] **Dismissing without applying.** Can people close the sheet without applying, by tapping the scrim, swiping down or dragging the grabber? The prototype only closes through the results button.
- [ ] **Time format by locale.** Should devices set to 24-hour time show "13:30" instead of "1:30 PM"?
- [ ] **Matching rule.** Should sessions that partly overlap the range count, or only sessions fully inside it?
- [ ] **Empty result.** Can people press the button when it shows "No sessions", or is it disabled?
- [ ] **Tapping the track.** Should a tap move the nearest handle there, as most platform sliders do?
- [ ] **Exit easing.** The exit uses the same ease-out curve as the enter, so it starts fast and lands softly off screen. Should it use an ease-in curve instead?
- [ ] **Default range.** Is 8:30 AM to 1:30 PM the right default, or should it be the full day so no sessions are hidden at first?
- [ ] **Remembering the range.** After applying, does the sheet reopen with the last applied range or the default?
- [ ] **Count updates.** With a real backend, should the count update on every step or after the drag ends, to limit requests?
