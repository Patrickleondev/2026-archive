*This is a submission for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30)*

## What I Built

I started 2026 in Lomé, Togo, and I am ending it in Cergy, France. I wanted an archive where you could see that move without reading a word.

So I wove the year.

![The cloth being woven from January to December](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/0-weaving.gif)

Kente, the cloth woven in Togo and Ghana, is made of narrow strips sewn edge to edge. I borrowed that construction:

- **A strip is a month.** There are twelve.
- **A row is a day.** If I committed code, meaning I saved a piece of work in Git, it gets a motif.
- **The threads underneath are the place I was living in.** Red for Lomé, blue for Cergy.

**[See the cloth: patrickleondev.github.io/2026-archive](https://patrickleondev.github.io/2026-archive/)**

### How to read it

It holds **866 commits on 137 days**, in five motifs:

![Five motifs: KYA-Energy, websites, security, university, side projects](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/2-the-five-motifs.png)

| Motif | What I was doing |
|---|---|
| Green and gold zigzag | My job at KYA-Energy, a solar company in Lomé, where I built the software for leave requests, purchases and stock |
| Orange and white blocks | Websites, starting with my portfolio |
| Black and gold checks | Security |
| Blue and maroon diamonds | University projects in Cergy |
| Pink and green diagonals | Side projects |

I used commits because they were already dated and I could not embellish them. My busiest day, 7 February, has 52 commits, and seven of the messages contain the word "final".

### Three places to look

**July, the black and gold checks.** I was an intern at the Agence Nationale de la Cybersécurité (ANCy), the national cybersecurity agency of Togo, supervised by Cyber Defense Africa. Five of us designed and set up a cybersecurity lab there.

**24 and 25 April, the orange blocks.** A CTF, short for capture the flag, is a hacking competition: you break into programs built for the occasion, and each one hides a line of text, the flag, that proves you got in. I played the ECOWAS CTF as ITACHI, in a team of three, with 1,035 people registered across West Africa. I solved all four reverse engineering challenges, where you work out what a program does without its source code. The orange blocks are me publishing how I did it.

**11 September, the line where red becomes blue.** The day I landed in France.

![The red threads stop at a white and gold line and blue threads begin](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/3-the-warp-changes.png)

### What the cloth misses

I played two more of these competitions, HackerLab with a team in August and Holmes alone in September, and committed none of that work, so you will not find it here. From 14 to 18 December the cloth is plain blue because I was sitting exams.

I left the holes and wrote about them on the page.

## Demo

**[patrickleondev.github.io/2026-archive](https://patrickleondev.github.io/2026-archive/)**

![The whole cloth, twelve strips from January to December](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/1-the-whole-cloth.png)

- Move over the cloth to read a day, or use the arrow keys.
- Press a motif to see only that kind of work.
- Scroll down: one strip is enlarged and runs down the page next to nine short stories.

### Now weave yours

At the end of the page, type your GitHub username. Your browser weaves your public year and you can save it as a PNG.

![A cloth woven from a GitHub username](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/4-weave-yours.png)

**If you try it, post your cloth in the comments.** I would like to see them side by side.

On a phone the strips fold into two rows of six:

![The site on a phone](https://raw.githubusercontent.com/Patrickleondev/2026-archive/main/devto/5-on-a-phone.png)

## Code

{% github Patrickleondev/2026-archive %}

## How I Built It

TypeScript and canvas, with no framework and no chart library.

### The loom

A strip is 40 vertical threads and a day is 8 horizontal ones. For each crossing, one function answers the question a loom answers: which thread is on top? If it is the vertical one, you see where I lived. If it is the horizontal one, you see what I did.

A motif is then one line that says which of its two colours a thread takes. These are the security checks and the side project diagonals:

```ts
security: { a: C.black, b: C.gold, at: (x, y) => ((x >> 2) + (y >> 1)) % 2 === 0 },
tools:    { a: C.green, b: C.pink, at: (x, y) => (x + y * 2) % 8 < 4 },
```

Each crossing is shaded like a small round thread, so the same code draws the full year and the close-ups.

### The size of a motif

I first thought of making the height proportional to the number of commits. With days that go from 1 to 52, most of them would have vanished. The height follows a logarithm instead: 1 commit covers 3 threads out of 8, and 17 or more cover all 8.

```ts
const picksFor = (n: number) =>
  n ? Math.min(8, 3 + Math.floor(Math.log2(n) * 1.25)) : 0;
```

### Two surprises in the GitHub data

A script clones the repositories and reads `git log`. The search API was less simple:

1. **It returned 700 results for my name, but only 472 different commits.** In August I had one change merged into an open source project, and more than 200 copies of that project now carry it. I count each commit hash once.
2. **If you search for a username that does not exist, GitHub drops the filter and returns the commits of strangers.** The "weave yours" form checks the profile first, then checks the author of every commit.

### What I kept out

The days I worked for KYA-Energy and for the agency carry a number and nothing else. Their commit messages are not in the repository.

### Type and motifs

The titles are set in [Ojuju](https://fonts.google.com/specimen/Ojuju) by Chisaokwu Joboson, and the text in Atkinson Hyperlegible Next, which the Braille Institute made for readers with low vision. Every motif has its own shape, so you can tell them apart without relying on colour.

The five motifs are mine. Traditional kente patterns have names and meanings, and I did not want to borrow one without knowing what it says.

### How I used AI

I built this with Claude Code, which wrote much of the code and helped me draft this post. The year, the facts and the choices are mine, and I checked them.

No picture on the site is generated by an image model. The cloth is computed from my commits, and the photos and screenshots come from projects I worked on this year.

---

Some of my days with the most work left no commit at all. **If you weave your own year, which empty day would you want to explain?**
