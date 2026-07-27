// Reads the Lighthouse CI results (.lighthouseci/lhr-*.json), computes the
// initial bundle transfer size from the built output, and writes:
//   public/lighthouse/scores.json  — rendered by the app's Scores page
//   lighthouse/badge.json          — shields.io endpoint for the README badge
// Only measured values are written; nothing here is hand-typed.
import { gzipSync } from 'node:zlib';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LHCI_DIR = join(ROOT, '.lighthouseci');
const DIST = join(ROOT, 'dist', 'gigconnect-demo', 'browser');

const reports = readdirSync(LHCI_DIR)
  .filter((f) => f.startsWith('lhr-') && f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(LHCI_DIR, f), 'utf8')));
if (reports.length === 0) throw new Error('no Lighthouse reports found in .lighthouseci');

// Median by performance score, like lhci's own representative-run logic.
reports.sort(
  (a, b) => (a.categories.performance.score ?? 0) - (b.categories.performance.score ?? 0),
);
const lhr = reports[Math.floor(reports.length / 2)];

const categories = Object.fromEntries(
  Object.entries(lhr.categories).map(([key, cat]) => [key, cat.score]),
);
const audit = (id) => lhr.audits[id]?.numericValue ?? null;
const metrics = {
  fcpMs: audit('first-contentful-paint'),
  lcpMs: audit('largest-contentful-paint'),
  tbtMs: audit('total-blocking-time'),
  siMs: audit('speed-index'),
};

// Initial bundle = the js/css index.html actually references, gzipped.
const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
const initialFiles = [...indexHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(
  (m) => m[1],
);
const initialBytes = initialFiles.reduce(
  (sum, file) => sum + gzipSync(readFileSync(join(DIST, file))).length,
  0,
);

const scores = {
  measured: true,
  commit: process.env.GITHUB_SHA ?? 'local',
  date: new Date().toISOString(),
  runUrl: process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : '',
  categories,
  metrics,
  bundle: { initialKb: Math.round(initialBytes / 1024), initialFiles: initialFiles.length },
};

mkdirSync(join(ROOT, 'public', 'lighthouse'), { recursive: true });
writeFileSync(
  join(ROOT, 'public', 'lighthouse', 'scores.json'),
  JSON.stringify(scores, null, 2) + '\n',
);

const perf = Math.round((categories.performance ?? 0) * 100);
mkdirSync(join(ROOT, 'lighthouse'), { recursive: true });
writeFileSync(
  join(ROOT, 'lighthouse', 'badge.json'),
  JSON.stringify(
    {
      schemaVersion: 1,
      label: 'lighthouse perf',
      message: String(perf),
      color: perf >= 90 ? 'brightgreen' : perf >= 50 ? 'orange' : 'red',
    },
    null,
    2,
  ) + '\n',
);

console.log(JSON.stringify(scores, null, 2));
