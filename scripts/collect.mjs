// Collects my 2026 commits into src/data/year.json.
//
//   node scripts/collect.mjs
//
// Public repositories are cloned (history only) and their commit subjects kept.
// Repositories listed in PRIVATE_REPOS (local paths, separated by ;) only give
// a number per day. No subject, file name or author ever leaves them.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const AUTHORS = ['Patrickleondev', 'Patrick-léon', 'Patrickleon', 'TechWizard', '73chW1z4rd'];

// repo -> kind of work. The kind decides the motif in the cloth.
const PUBLIC = {
  'Patrickleondev/portfolio': 'site',
  'Patrickleondev/Patrickleondev': 'site',
  'Ly00142/portfolio': 'site',
  'Patrickleondev/NexShield': 'site',
  'Patrickleondev/nexshield-ops': 'security',
  'Patrickleondev/FUTURE_CS_01': 'security',
  'Patrickleondev/FUTURE_CS_02': 'security',
  'Patrickleondev/FUTURE_CS_03': 'security',
  'Patrickleondev/Hackathon_au_Togo_IT_Days_2025_EPL_Team': 'security',
  'Patrickleondev/YouDloader': 'tools',
  'Patrickleondev/Mon_Quotidien': 'tools',
  'kephira-07/Aridona-Full-Stack': 'tools',
  'tashfeenahmed/freellmapi': 'tools',
  'Patrickleondev/ProjetBD_SAE_Cergy': 'school',
  'Patrickleondev/cy_mobile_computing_tps': 'school',
  'Asma-bey/campus-Explorer': 'school',
  'Patrickleondev/Onboarding_CampusExplorer': 'school',
};
// These are public under my account too, but their subjects describe someone
// else's business, so they are counted like private ones.
const COUNT_ONLY = {
  'Patrickleondev/KYA-Energy_Group_Projet_Digitalisation_DSS': 'kya',
  'Patrickleondev/mockup-tableau-de-bord-DG': 'kya',
  'Patrickleondev/kya_hr': 'kya',
};

// Counted, but the message is left out. The page says so under that day.
const HIDDEN = ['c48dcb7'];

const cache = join(tmpdir(), 'cloth-26');
mkdirSync(cache, { recursive: true });

const clone = (repo) =>
  new Promise((done, fail) => {
    const dir = join(cache, repo.replace('/', '__'));
    if (existsSync(dir)) return done(dir);
    const p = spawn('git', ['clone', '-q', '--bare', '--filter=tree:0', `https://github.com/${repo}`, dir], {
      stdio: 'inherit',
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });
    p.on('exit', (c) => (c ? fail(new Error(`clone ${repo}`)) : done(dir)));
  });

const log = (dir) =>
  execFileSync(
    'git',
    ['-C', dir, 'log', '--all', '--no-merges', '--since=2025-12-30', '--date=iso-strict', '--format=%H%x1f%an%x1f%ad%x1f%s'],
    { encoding: 'utf8', maxBuffer: 1 << 28 },
  )
    .split('\n')
    .filter(Boolean)
    .map((l) => l.split('\x1f'))
    // Deploy commits only copy a build to another branch. They are not work.
    .filter(([, an, ad, s]) => AUTHORS.includes(an) && ad.startsWith('2026') && !/^(deploy: [0-9a-f]{40}|d[ée]ploiement manuel)/i.test(s))
    .map(([sha, , date, subject]) => ({ sha, date, subject }));

const seen = new Set();
const days = {};
const add = (commits, repo, kind, open) => {
  let n = 0;
  for (const c of commits) {
    if (seen.has(c.sha)) continue;
    seen.add(c.sha);
    n++;
    const day = (days[c.date.slice(0, 10)] ??= {});
    const e = (day[repo] ??= open ? { kind, n: 0, subjects: [] } : { kind, n: 0 });
    e.n++;
    if (open && !HIDDEN.includes(c.sha.slice(0, 7))) e.subjects.push([c.date.slice(11, 16), c.sha.slice(0, 7), c.subject.replace(/\s*[\u2013\u2014]\s*/g, ', ').slice(0, 140)]);
  }
  console.log(String(n).padStart(4), repo);
};

const all = { ...PUBLIC, ...COUNT_ONLY };
const dirs = await Promise.all(Object.keys(all).map(async (r) => [r, await clone(r)]));
for (const [r, d] of dirs) add(log(d), r, all[r], r in PUBLIC);
for (const p of (process.env.PRIVATE_REPOS ?? '').split(';').filter(Boolean)) {
  const [path, name, kind] = p.split('|');
  add(log(path), name, kind, false);
}

const out = Object.keys(days)
  .sort()
  .map((d) => ({
    d,
    w: Object.entries(days[d]).map(([repo, e]) => ({
      repo,
      ...e,
      ...(e.subjects && { subjects: e.subjects.sort((a, b) => (a[0] < b[0] ? -1 : 1)) }),
    })),
  }));
writeFileSync(new URL('../src/data/year.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`${seen.size} commits on ${out.length} days`);
