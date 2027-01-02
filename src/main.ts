import '@fontsource-variable/ojuju';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './style.css';
import { ENDS, PICKS, weave, type Day, type Kind } from './cloth';
import { COMMITS, DAYS, LANDED, MONTHS, WORKED, YEAR, spoken } from './year';
import { STORIES } from './stories';
import { setupYours } from './yours';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const plural = (n: number) => `${n} commit${n === 1 ? '' : 's'}`;

$('lead').textContent =
  `Each strip is a month, each row is a day. ${COMMITS} commits on ${WORKED} days make the pattern. ` +
  `Red is Lomé, blue is Cergy.`;

// ---------------------------------------------------------------- the cloth
export class Cloth {
  readonly cells: HTMLElement[] = [];
  only: Kind | null = null;
  private progress = 1e9;
  private raf = 0;
  constructor(readonly root: HTMLElement, readonly year: Day[][]) {
    root.classList.add('strips');
    year.forEach((days, m) => {
      const fig = document.createElement('div');
      fig.className = 'strip';
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.textContent = MONTHS[m].slice(0, 3);
      fig.append(name, cv);
      fig.style.setProperty('--days', String(days.length));
      root.append(fig);
      this.cells.push(fig);
    });
    new ResizeObserver(() => this.draw()).observe(root);
  }
  private cache = new Map<number, HTMLCanvasElement>();
  private key = '';
  draw() {
    const w = this.cells[0].clientWidth;
    if (!w) return;
    this.cells.forEach((c, m) => { c.firstElementChild!.textContent = w < 92 ? MONTHS[m].slice(0, 3) : MONTHS[m]; });
    const cell = Math.max(2, Math.min(8, Math.round((w * devicePixelRatio) / ENDS)));
    const key = `${cell}${this.only}`;
    if (key !== this.key) { this.cache.clear(); this.key = key; }
    let before = 0;
    this.year.forEach((days, m) => {
      const cv = this.cells[m].querySelector('canvas')!;
      let full = this.cache.get(m);
      if (!full) {
        const only = this.only;
        full = weave(days, cell, only ? (d) => !d.work.some((x) => x.kind === only) : undefined);
        this.cache.set(m, full);
      }
      if (cv.width !== full.width || cv.height !== full.height) { cv.width = full.width; cv.height = full.height; }
      const c = cv.getContext('2d')!;
      const rows = Math.max(0, Math.min(days.length * PICKS, Math.floor(this.progress - before)));
      const y = rows * cell;
      c.clearRect(0, 0, cv.width, cv.height);
      if (y) c.drawImage(full, 0, 0, full.width, y, 0, 0, full.width, y);
      if (y < cv.height) {
        // Warp still waiting for the weft.
        for (let x = 0; x < ENDS; x++) {
          const [r, g, b] = days[Math.min(days.length - 1, Math.floor(rows / PICKS))].warp[x];
          c.fillStyle = `rgb(${r} ${g} ${b})`;
          c.fillRect(x * cell, y, Math.max(1, cell * 0.55), cv.height - y);
        }
      }
      before += days.length * PICKS;
    });
  }
  /** Weaves from January to December. */
  play(ms = 6500) {
    cancelAnimationFrame(this.raf);
    const total = this.year.flat().length * PICKS;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      this.progress = p < 1 ? p * total : 1e9;
      this.draw();
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  dayAt(x: number, y: number): [number, number] | null {
    for (let m = 0; m < 12; m++) {
      const r = this.cells[m].querySelector('canvas')!.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y < r.bottom)
        return [m, Math.floor(((y - r.top) / r.height) * this.year[m].length)];
    }
    return null;
  }
}

const root = $('cloth');
const cloth = new Cloth(root, YEAR);
const mark = document.createElement('i');
mark.className = 'mark';

// -------------------------------------------------------------- reading a day
const NOTES: Record<string, string> = {
  '2026-09-11': 'I landed in France. The warp changes here.',
  '2026-09-14': 'First day of class at CY Cergy, in week three.',
  '2026-12-31': 'Not woven. I took the cloth off the loom on the 30th to write this page.',
};
for (let d = 14; d <= 18; d++) NOTES[`2026-12-${d}`] = 'Exam week.';

const NAMES: Record<string, string> = {
  'Ly00142/portfolio': 'on a friend\'s portfolio',
  'Patrickleondev/portfolio': 'on my portfolio',
  'Patrickleondev/Patrickleondev': 'on my GitHub profile',
  'ANCy lab repository': 'for the Agence Nationale de la Cybersécurité',
};

let at = DAYS.findIndex((d) => d.date === '2026-02-07');
function read(i: number) {
  at = (i + DAYS.length) % DAYS.length;
  const day = DAYS[at];
  const m = +day.date.slice(5, 7) - 1;
  const n = +day.date.slice(8) - 1;
  const strip = cloth.cells[m];
  strip.append(mark);
  mark.style.setProperty('--n', String(n));

  const box = $('day');
  box.replaceChildren();
  const h = document.createElement('h2');
  h.textContent = spoken(day.date);
  box.append(h);
  const p = document.createElement('p');
  const where = day.date < '2026-09-11' ? 'Lomé' : 'Cergy';
  p.textContent =
    NOTES[day.date] && !day.total
      ? NOTES[day.date]
      : day.total
        ? `${where}. ` + day.work.map((w) => `${plural(w.n)} ${NAMES[w.repo] ?? (w.kind === 'kya' ? 'for KYA-Energy' : `in ${w.repo.split('/').pop()}`)}`).join(', ') + '.'
        : `${where}. No commit. You are looking at the bare warp.`;
  box.append(p);
  const subjects = day.work.flatMap((w) => w.subjects ?? []);
  if (subjects.length) {
    const ul = document.createElement('ul');
    ul.tabIndex = 0;
    ul.setAttribute('aria-label', 'Commit messages');
    for (const [time, , s] of subjects) {
      const li = document.createElement('li');
      const t = document.createElement('time');
      t.textContent = time;
      li.append(t, s);
      ul.append(li);
    }
    box.append(ul);
    const hidden = day.work.reduce((n, w) => n + (w.subjects ? w.n - w.subjects.length : 0), 0);
    if (hidden) {
      const q = document.createElement('p');
      q.textContent = `${hidden} message${hidden === 1 ? '' : 's'} not shown.`;
      box.append(q);
    }
  } else if (day.total) {
    const q = document.createElement('p');
    q.textContent = 'Work done for an organisation: the number is counted, the messages stay private.';
    box.append(q);
  }
  const glass = $<HTMLCanvasElement>('glass');
  const g = weave(DAYS.slice(Math.max(0, at - 1), at + 2), 12);
  glass.width = g.width;
  glass.height = g.height;
  glass.getContext('2d')!.drawImage(g, 0, 0);
}
const jump = (dir: number) => {
  let i = at;
  do i = (i + dir + DAYS.length) % DAYS.length; while (!DAYS[i].total);
  read(i);
};
const pick = (e: PointerEvent) => {
  const hit = cloth.dayAt(e.clientX, e.clientY);
  if (!hit) return;
  const i = DAYS.indexOf(YEAR[hit[0]][hit[1]]);
  if (i !== at) read(i);
};
root.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && pick(e));
root.addEventListener('pointerdown', pick);
root.addEventListener('keydown', (e) => {
  const day = DAYS[at];
  const m = +day.date.slice(5, 7) - 1;
  const n = +day.date.slice(8) - 1;
  const side = (d: number) => {
    const s = YEAR[(m + d + 12) % 12];
    read(DAYS.indexOf(s[Math.min(n, s.length - 1)]));
  };
  if (e.key === 'ArrowDown') read(at + 1);
  else if (e.key === 'ArrowUp') read(at - 1);
  else if (e.key === 'ArrowRight') side(1);
  else if (e.key === 'ArrowLeft') side(-1);
  else return;
  e.preventDefault();
});
$('prev').onclick = () => jump(-1);
$('next').onclick = () => jump(1);
$('again').onclick = () => cloth.play();

// ------------------------------------------------------------------- the key
const KINDS: [Kind, string][] = [
  ['kya', 'KYA-Energy'],
  ['site', 'Websites'],
  ['security', 'Security'],
  ['school', 'University'],
  ['tools', 'Side projects'],
];
export function swatch(kind: Kind): HTMLCanvasElement {
  const d: Day = { ...DAYS[0], work: [{ repo: '', kind, n: 40 }], total: 40, woven: true, knot: false };
  const full = weave([d, d], 4);
  const cv = document.createElement('canvas');
  cv.width = 80;
  cv.height = 32;
  cv.getContext('2d')!.drawImage(full, -40, 0);
  cv.setAttribute('aria-hidden', 'true');
  return cv;
}
for (const [kind, name] of KINDS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  b.append(swatch(kind), name);
  b.onclick = () => {
    cloth.only = cloth.only === kind ? null : kind;
    for (const o of $('key').querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === b && cloth.only !== null));
    cloth.draw();
  };
  const li = document.createElement('li');
  li.append(b);
  $('key').append(li);
}

// --------------------------------------------------------------- the stories
for (const s of STORIES) {
  const art = document.createElement('article');
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  if (s.wide) art.className = 'wide';
  if (s.from > '2026-09-11') art.classList.add('after');
  const box = document.createElement('div');
  const h = document.createElement('h2');
  h.textContent = s.title;
  const words = document.createElement('div');
  words.className = 'words';
  box.append(h, words);
  for (const t of s.text) {
    const p = document.createElement('p');
    p.textContent = t;
    words.append(p);
  }
  if (s.link) {
    const a = document.createElement('a');
    [a.href, a.textContent] = s.link;
    words.append(a);
  }
  art.append(cv, box);
  if (s.photo && s.photo.w / s.photo.h < 2.4) box.className = 'pair';
  if (s.photo) {
    const img = new Image(s.photo.w, s.photo.h);
    img.loading = 'lazy';
    img.src = s.photo.src;
    img.alt = s.photo.alt;
    if (s.photo.tall) img.className = 'tall';
    box.append(img);
  }
  $('stories').append(art);

  // The ribbon always fills the height of its story, so it runs unbroken down the page.
  // In a wide story it opens into a whole cloth: the same strip, sewn side by side.
  let drawn = '';
  const paint = () => {
    const phone = innerWidth <= 760;
    const ribbon = $('stories').querySelector('canvas')!.clientWidth, h2 = art.clientHeight;
    const w = s.wide && phone ? Math.round(art.clientWidth / 2) : ribbon;
    const sewn = s.wide ? Math.ceil(art.clientWidth / w) : 1;
    if (!w || !h2) return;
    const cell = Math.max(3, Math.round((w * Math.min(2, devicePixelRatio)) / ENDS));
    const rows = Math.ceil(h2 / ((w / ENDS) * PICKS));
    const now = `${cell},${rows},${sewn},${w}`;
    if (drawn === now) return;
    drawn = now;
    if (s.wide) cv.style.width = `${sewn * w}px`;
    const a = DAYS.findIndex((d) => d.date === s.from);
    const b = DAYS.findIndex((d) => d.date === s.to);
    const mid = DAYS.findIndex((d) => d.date === s.focus);
    const start = s.wide ? Math.max(0, Math.min(mid - Math.round(rows * (phone ? 0.15 : 0.3)), DAYS.length - rows)) : rows >= b - a + 1 ? Math.min(a, DAYS.length - rows) : Math.max(0, mid - (rows >> 1));
    // Red and blue only meet in the story about it.
    const land = DAYS.findIndex((d) => d.date === LANDED);
    const first = s.wide ? start : s.to < LANDED ? Math.max(0, Math.min(start, land - rows)) : Math.max(start, land + 1);
    const full = weave(DAYS.slice(first, first + rows), cell);
    cv.width = full.width * sewn;
    cv.height = full.height;
    for (let i = 0; i < sewn; i++) cv.getContext('2d')!.drawImage(full, i * full.width, 0);
  };
  new ResizeObserver(paint).observe(art);
}

setupYours(swatch, Cloth);
read(at);
if (!still && !location.hash) cloth.play();
