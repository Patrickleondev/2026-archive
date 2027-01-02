# I wove my 2026

![Twelve woven strips, one per month. The threads turn from red to blue in September.](devto/1-the-whole-cloth.png)

One strip per month, one row per day. My commits are the pattern. The threads underneath are the place I was living in: red for Lomé, blue for Cergy.

Live: https://patrickleondev.github.io/2026-archive/

Made for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

## Run it

```bash
npm install
npm run dev
```

## Where things are

| File | What it does |
|---|---|
| `scripts/collect.mjs` | Clones the public repositories and writes `src/data/year.json` |
| `src/data/year.json` | The year: every day with work, its repositories and commit messages |
| `src/cloth.ts` | The loom. Decides which thread is on top at each crossing and shades it |
| `src/yours.ts` | Weaves any GitHub user's public year in the browser |
| `src/stories.ts` | The nine texts |

## How a day becomes a row

A strip has 40 warp threads and a day has 8 weft threads. One commit covers 3 of the 8, and 17 commits or more cover all of them. The kind of repository chooses the motif. Two kinds of work on one day share the width.

## What is counted but not shown

Commits made for KYA-Energy and for the Agence Nationale de la Cybersécurité (ANCy, Togo) appear as a number per day. Their messages are never written to the data file. `npm run collect` without `PRIVATE_REPOS` rebuilds the cloth from public repositories only, so it gives fewer commits than mine.

## Credits

- Typefaces: [Ojuju](https://fonts.google.com/specimen/Ojuju) by Chisaokwu Joboson and [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) by the Braille Institute, both under the SIL Open Font License.
- Photos and screenshots are mine or come from projects I worked on. Map tiles in the Android screenshot are from OpenStreetMap contributors.
- Code under the MIT license.
