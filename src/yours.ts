import { CERGY, PICKS, weave, type Day, type Kind, type Work } from './cloth';
import { MONTHS, strips } from './year';

const ORDER: Kind[] = ['kya', 'site', 'security', 'school', 'tools'];
interface Hit { sha: string; author: { login: string } | null; commit: { author: { date: string } }; repository: { name: string; full_name: string } }
type Drawable = { play(ms?: number): void };

/** Public commits of 2026. The same commit can sit in many forks, so we keep each sha once. */
async function fetchYear(user: string, tell: (s: string) => void): Promise<Hit[]> {
  // For an unknown name the search drops the author filter and returns strangers, so check first.
  const profile = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`);
  if (profile.status === 404) throw new Error('GitHub does not know this username.');
  const seen = new Map<string, Hit>();
  const q = encodeURIComponent(`author:${user} author-date:2026-01-01..2026-12-31`);
  // GitHub allows ten anonymous searches a minute. Nine pages leaves one for a typo.
  for (let page = 1; page <= 9; page++) {
    const r = await fetch(`https://api.github.com/search/commits?q=${q}&sort=author-date&order=asc&per_page=100&page=${page}`);
    if (r.status === 403 || r.status === 429) {
      if (seen.size) break;
      throw new Error('GitHub is asking us to slow down. Wait one minute and try again.');
    }
    if (r.status === 422) throw new Error('GitHub does not know this username, or the profile is private.');
    if (!r.ok) throw new Error(`GitHub answered with an error (${r.status}). Try again in a moment.`);
    const { items } = (await r.json()) as { items: Hit[] };
    for (const i of items) if (i.author?.login.toLowerCase() === user.toLowerCase() && !seen.has(i.sha)) seen.set(i.sha, i);
    tell(`${seen.size} commits on the shuttle.`);
    if (items.length < 100) break;
  }
  return [...seen.values()];
}

export function setupYours(swatch: (k: Kind) => HTMLCanvasElement, Cloth: new (root: HTMLElement, y: Day[][]) => Drawable) {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const status = $('status');
  const button = $('form').querySelector('button')!;
  let year: Day[][] = [];
  let who = '';
  new Cloth($('yourcloth'), strips(new Map(), () => CERGY, ''));

  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = $<HTMLInputElement>('user').value.trim();
    button.disabled = true;
    status.textContent = 'Asking GitHub.';
    try {
      const hits = await fetchYear(user, (s) => (status.textContent = s));
      if (!hits.length) throw new Error('No public commit found for 2026. Private work does not show up here.');
      const size = new Map<string, number>();
      for (const h of hits) size.set(h.repository.full_name, (size.get(h.repository.full_name) ?? 0) + 1);
      const top = [...size].sort((a, b) => b[1] - a[1]).map(([r]) => r);
      const kindOf = (r: string) => ORDER[Math.min(4, top.indexOf(r))];
      const work = new Map<string, Work[]>();
      for (const h of hits) {
        const date = h.commit.author.date.slice(0, 10);
        const day = work.get(date) ?? work.set(date, []).get(date)!;
        const kind = kindOf(h.repository.full_name);
        const w = day.find((x) => x.kind === kind);
        if (w) w.n++;
        else day.push({ repo: h.repository.name, kind, n: 1 });
      }
      const today = new Date().toISOString().slice(0, 10);
      year = strips(work, () => CERGY, today);
      who = user;
      const box = $('yourcloth');
      box.replaceChildren();
      box.className = '';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', `Cloth of ${user}: ${hits.length} commits on ${work.size} days in 2026.`);
      const cloth = new Cloth(box, year);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cloth.play(4500);
      const key = $('yourkey');
      key.hidden = $('save').hidden = false;
      key.replaceChildren(
        ...ORDER.slice(0, top.length).map((k, i) => {
          const li = document.createElement('li');
          li.append(swatch(k), i === 4 && top.length > 5 ? `${top.length - 4} other repositories` : top[i]);
          return li;
        }),
      );
      status.textContent = `Done: ${hits.length} commits on ${work.size} days.`;
      box.scrollIntoView({ block: 'nearest' });
    } catch (err) {
      status.textContent = err instanceof TypeError ? 'Could not reach GitHub. Check your connection.' : (err as Error).message;
    } finally {
      button.disabled = false;
    }
  });

  $('save').onclick = () => {
    const cell = 4, W = 40 * cell, gap = 4, foot = 90;
    const cv = document.createElement('canvas');
    cv.width = 12 * W + 11 * gap;
    cv.height = 31 * PICKS * cell + foot;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, cv.width, cv.height);
    year.forEach((d, m) => c.drawImage(weave(d, cell), m * (W + gap), 0));
    c.fillStyle = '#17161c';
    c.font = '700 40px "Ojuju Variable"';
    c.fillText(`${who}, ${MONTHS[0]} to ${MONTHS[11]} 2026`, 16, cv.height - 28);
    cv.toBlob((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b!);
      a.download = `${who}-2026-cloth.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };
}
