# Time range slider

Mobile prototype of a bottom-sheet control for picking a time range between 8:30 AM and 6:30 PM. The design lives in the Figma **Library** file; this repo mirrors its tokens and components.

Open `index.html` through a local web server (ES modules don't load from `file://`), for example:

```sh
npx serve .
```

## Structure

```
tokens/        Design tokens exported from the Figma Library (source JSON + generated CSS)
components/    Web Components mirroring the Figma components
fonts/         Brand fonts (Salesforce Sans, Avant Garde For Salesforce)
docs/          Component spec
index.html     Demo page
```

- **Tokens:** see [tokens/README.md](tokens/README.md). Rebuild with `npm install && npm run tokens`.
- **Components:** see [components/README.md](components/README.md) for the API and the Figma mapping.
- **Spec:** [docs/Time Range Slider — Component Spec.md](<docs/Time Range Slider — Component Spec.md>).

## Behaviour

- On a desktop browser the screen shows in a 402 × 874 iPhone frame (iPhone 16 Pro Max, same as sf-flat-map). Below 500px wide, or on a touch device, it fills the viewport and uses the device's safe areas.

- Two handles set the start and end time. They snap to 30-minute steps and always stay at least 30 minutes apart.
- Pressing a handle shows a light blue halo behind the track, and the matching time stamp turns blue.
- The results button counts mock sessions that fit fully inside the range.
- The sheet slides up on load and slides down when the button is pressed. Tap the background to bring it back.
- Handles work with touch, mouse and keyboard (arrow keys, Page Up/Down, Home, End).

## Fonts

The fonts are licensed. Only the three files the tokens use are committed (Salesforce Sans Regular and Bold, Avant Garde For Salesforce Demi); everything else in `fonts/` is ignored by git. The deployed site serves these files, so check the license allows that.
