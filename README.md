# Time range slider

Mobile prototype of a bottom-sheet control for picking a time range between 8:30 AM and 6:30 PM.

Open `index.html` in a browser. It is a single self-contained file with no build step.

## Behaviour

- Two handles set the start and end time. They snap to 30-minute steps and always stay at least 30 minutes apart.
- Pressing a handle shows a light blue halo behind the track, and the matching time stamp's text turns blue.
- The results button counts mock sessions that fit fully inside the range.
- The sheet slides up on load and slides down when the button is pressed. Tap the background to bring it back.
- Handles work with touch, mouse and keyboard (arrow keys, Home, End).

## Specs

| Token | Value |
| --- | --- |
| Sheet background | `#FFFFFF` |
| Page background (key color) | `#FF0000` |
| Text | `#032D60` |
| Accent (range, handles, button) | `#2452FD` |
| Button pressed | `#204AE3` |
| Button text | `#FFFFFF` |
| Selected state / time stamp background | `#EBF1FF` |
| Active time stamp text | `#2654FF` |
| Track | `#E1E8FA` |
| Time stamp size | 21px |
| Title to time stamps | 40px |
| Sheet bottom padding | 48px |
| Sheet animation | 200ms, `cubic-bezier(0, 1, 0.16, 1)` |

## Fonts

- Body: Nunito Sans, loaded from Google Fonts.
- Title: ITC Avant Garde Gothic if installed on the device, otherwise TeX Gyre Adventor (bold), which is embedded in `index.html` as a Latin subset. TeX Gyre Adventor is distributed under the GUST Font License; see `FONT-LICENSE.txt`.
