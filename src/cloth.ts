// The loom. Everything drawn on this site comes out of weave().
//
// A strip is ENDS warp threads wide. A day is PICKS weft threads tall.
// For every crossing we decide which thread passes on top:
//   warp on top -> we see the place I was living in
//   weft on top -> we see the work done that day
// Then each crossing is shaded like a small round thread.

export const ENDS = 40;
export const PICKS = 8;

export type Kind = 'kya' | 'site' | 'security' | 'school' | 'tools';
export interface Work { repo: string; kind: Kind; n: number; subjects?: [string, string, string][] }
export interface Day { date: string; work: Work[]; total: number; warp: Warp; woven: boolean; knot?: boolean }
type RGB = [number, number, number];
export type Warp = RGB[];

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const C = {
  maroon: hex('#7d1a2c'), indigo: hex('#1f2f6e'), gold: hex('#f0ae1d'), green: hex('#1f7d4a'),
  white: hex('#f4f2ea'), black: hex('#17161c'), orange: hex('#e8642a'), sky: hex('#7fb4dd'), pink: hex('#e77a9c'),
};

// Mirror-symmetric stripes, written from the edge to the middle: [threads, colour].
const stripes = (half: [number, RGB][]): Warp => {
  const a = half.flatMap(([n, c]) => Array<RGB>(n).fill(c));
  return [...a, ...a.slice().reverse()];
};
export const LOME = stripes([[2, C.black], [5, C.maroon], [2, C.gold], [1, C.green], [2, C.gold], [8, C.maroon]]);
export const CERGY = stripes([[2, C.black], [5, C.indigo], [1, C.white], [2, C.sky], [1, C.white], [9, C.indigo]]);

const tri = (v: number, p: number) => Math.abs((((v % p) + p) % p) - p / 2);

// x and y are thread numbers, result picks colour a or b.
export const MOTIF: Record<Kind, { a: RGB; b: RGB; at: (x: number, y: number) => boolean }> = {
  kya: { a: C.gold, b: C.green, at: (x, y) => (tri(x, 8) + y) % 4 < 2 },
  site: { a: C.white, b: C.orange, at: (x, y) => x % 4 < 2 && y > 1 && y < 6 },
  security: { a: C.black, b: C.gold, at: (x, y) => ((x >> 2) + (y >> 1)) % 2 === 0 },
  school: { a: C.sky, b: C.maroon, at: (x, y) => tri(x, 10) + Math.abs(y - 3.5) < 3.6 },
  tools: { a: C.green, b: C.pink, at: (x, y) => (x + y * 2) % 8 < 4 },
};

/** How many of the day's 8 picks are covered: 1 commit gives 3, 17 or more give all 8. */
export const picksFor = (n: number) => (n ? Math.min(PICKS, 3 + Math.floor(Math.log2(n) * 1.25)) : 0);

function crossing(day: Day, x: number, y: number): { c: RGB; weft: boolean } {
  const ground = { c: day.warp[x], weft: false };
  if (x < 2 || x >= ENDS - 2) return ground;
  if (day.knot && y < 2) return { c: (x + y * 2) % 4 < 2 ? C.white : C.gold, weft: true };
  const h = picksFor(day.total);
  const top = (PICKS - h) >> 1;
  if (y < top || y >= top + h) return ground;
  // Two kinds of work on one day share the width in proportion.
  let edge = 2;
  const width = ENDS - 4;
  let sum = 0;
  let kind = day.work[0].kind;
  for (const w of day.work) {
    sum += w.n;
    kind = w.kind;
    edge = 2 + Math.round((width * sum) / day.total);
    if (x < edge) break;
  }
  const m = MOTIF[kind];
  return { c: m.at(x, y) ? m.b : m.a, weft: true };
}

const grain = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return (s - Math.floor(s)) * 0.12 - 0.06;
};

/** Weaves days one under another. `cell` is the size of one crossing in pixels. */
export function weave(days: Day[], cell: number, dim?: (d: Day) => boolean): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const W = (cv.width = ENDS * cell);
  const H = (cv.height = days.length * PICKS * cell);
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const px = img.data;
  days.forEach((day, di) => {
    const faded = dim?.(day) ?? false;
    const dayNo = +day.date.slice(5, 7) * 31 + +day.date.slice(8);
    for (let y = 0; y < PICKS; y++) {
      for (let x = 0; x < ENDS; x++) {
        const { c, weft } = day.woven ? crossing(day, x, y) : { c: day.warp[x], weft: false };
        const g = weft ? grain(dayNo * PICKS + y) : grain(x * 7.3);
        const over = (x + y) % 2;
        for (let v = 0; v < cell; v++) {
          for (let u = 0; u < cell; u++) {
            const across = ((weft ? v : u) + 0.5) / cell;
            const along = ((weft ? u : v) + 0.5) / cell;
            const i = ((di * PICKS * cell + y * cell + v) * W + x * cell + u) * 4;
            if (!day.woven && across > 0.62) continue; // bare warp: air between threads
            let s = 0.66 + 0.42 * Math.sin(Math.PI * across) + g;
            if (day.woven) s *= over ? 0.86 + 0.2 * Math.sin(Math.PI * along) : 0.97;
            // Twist of the yarn, only visible when we look closely.
            if (cell > 6 && (along * 3 + across) % 1 < 0.18) s *= 0.9;
            for (let k = 0; k < 3; k++) {
              const val = Math.min(255, c[k] * s + (s > 1 ? (s - 1) * 60 : 0));
              px[i + k] = faded ? val * 0.22 + 200 : val;
            }
            px[i + 3] = 255;
          }
        }
      }
    }
  });
  ctx.putImageData(img, 0, 0);
  return cv;
}
