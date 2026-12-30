import raw from './data/year.json';
import { CERGY, LOME, type Day, type Warp, type Work } from './cloth';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const LANDED = '2026-09-11';
export const CUT = '2026-12-30'; // the day I took the cloth off the loom

export const iso = (m: number, d: number) => `2026-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
export const spoken = (date: string) => {
  const t = new Date(`${date}T12:00:00Z`);
  return `${WEEK[t.getUTCDay()]} ${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]}`;
};

/** Twelve strips from a map of date -> work. */
export function strips(work: Map<string, Work[]>, warp: (date: string) => Warp, last: string, knot?: string): Day[][] {
  return MONTHS.map((_, m) =>
    Array.from({ length: new Date(Date.UTC(2026, m + 1, 0)).getUTCDate() }, (_, i) => {
      const date = iso(m, i + 1);
      const w = work.get(date) ?? [];
      return { date, work: w, total: w.reduce((s, e) => s + e.n, 0), warp: warp(date), woven: date <= last, knot: date === knot };
    }),
  );
}

const mine = new Map(raw.map((r) => [r.d, r.w as unknown as Work[]]));
export const YEAR = strips(mine, (d) => (d < LANDED ? LOME : CERGY), CUT, LANDED);
export const DAYS = YEAR.flat();
export const COMMITS = DAYS.reduce((s, d) => s + d.total, 0);
export const WORKED = DAYS.filter((d) => d.total).length;
