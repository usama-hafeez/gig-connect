// Records the README demo GIF. Frames are sequential Playwright
// screenshots taken at checkpoints (a background capturer deadlocks
// against Ionic's animations), decoded with pngjs and encoded to GIF with
// gifenc — all npm, no system ffmpeg needed. Run against the production
// build:
//   npm run build
//   npx http-server dist/gigconnect-demo/browser -p 4310 -c-1 --proxy "http://localhost:4310?" &
//   node scripts/record-demo.mjs
// Scenes: wizard → home → discover (list + map) → offline booking →
// reconnect sync → chat round-trip → event pass.
import { chromium } from '@playwright/test';
import gifenc from 'gifenc';
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { GIFEncoder, quantize, applyPalette } = gifenc;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const BASE = process.env.DEMO_URL ?? 'http://localhost:4310';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(DOCS, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
const input = (id) => page.getByTestId(id).locator('input, textarea').first();

// Each frame records its own on-screen duration (ms).
const frames = [];
async function shoot(holdMs = 400, count = 1) {
  for (let i = 0; i < count; i++) {
    try {
      const buffer = await page.screenshot({ type: 'png', animations: 'disabled', timeout: 8000 });
      frames.push({ buffer, delay: holdMs });
    } catch {
      // never let a missed frame kill the recording
    }
    if (count > 1) await pause(holdMs);
  }
}

// Scene 1 — onboarding: branch, a couple of steps.
await page.goto(BASE);
await shoot(900);
await page.getByTestId('option-professional').click();
await shoot(700);
await page.getByTestId('next-btn').click();
await input('input-fullName').fill('Casey Testwell');
await shoot(700);
await page.getByTestId('next-btn').click();
await input('input-email').fill('casey@example.com');
await shoot(700);
// Let the wizard's debounced draft-save (150 ms) flush BEFORE we overwrite
// its storage, or it would clobber the completed flag we set next.
await pause(500);
await page.evaluate(() => {
  localStorage.setItem(
    'gc.onboarding.v1',
    JSON.stringify({ userType: 'client', stepIndex: 13, data: {}, completed: true }),
  );
});
// Scene 2 — home dashboard.
await page.goto(`${BASE}/tabs/home`);
await page.getByTestId('greeting').waitFor({ timeout: 30_000 });
await pause(900);
await shoot(1100);

await page.goto(`${BASE}/tabs/discover`);

// Scene 3 — discovery: cards, then the map, back to list.
await page.locator('[data-testid^="book-btn-"]').first().waitFor({ timeout: 30_000 });
await pause(600);
await shoot(900);
await page.getByTestId('view-map').click();
await pause(2200); // let tiles arrive
await shoot(1200);
await page.getByTestId('view-list').click();
await pause(400);

// Scene 4 — go offline and book: it queues instead of failing.
await page.getByTestId('offline-toggle').click();
await pause(400);
await shoot(900);
await page.locator('[data-testid^="book-btn-"]').first().click();
await input('booking-date').waitFor({ timeout: 15_000 });
const date = new Date();
for (let offset = 1; offset <= 8; offset++) {
  if (await input('booking-address').isVisible().catch(() => false)) break;
  date.setDate(date.getDate() + 1);
  await input('booking-date').fill(date.toISOString().slice(0, 10));
  await page.getByTestId('slot-10:00').click();
  await page.getByTestId('to-details-btn').click();
  const visible = await input('booking-address')
    .isVisible({ timeout: 5000 })
    .catch(() => false);
  if (visible) break;
}
await shoot(700);
await input('booking-address').fill('1 Demo Street');
await shoot(700);
await page.getByTestId('to-confirm-btn').click();
await shoot(800);
await page.getByTestId('submit-booking-btn').click();
await page.getByTestId('queued-note').waitFor();
await shoot(1400); // "Waiting to sync" + queue badge

// Scene 5 — reconnect: watch it sync and get confirmed.
await page.getByTestId('offline-toggle').click();
await shoot(500, 4); // syncing frames
await page
  .getByTestId('detail-status')
  .filter({ hasText: 'Confirmed' })
  .waitFor({ timeout: 20_000 });
await shoot(1600);

// Scene 6 — chat: open a thread, send, watch the simulated reply arrive.
await page.goto(`${BASE}/tabs/inbox`);
await page.getByTestId('conv-conv-01').waitFor({ timeout: 15_000 });
await shoot(900);
await page.getByTestId('conv-conv-01').click();
await page.getByTestId('chat-bubble').first().waitFor({ timeout: 15_000 });
await input('chat-input').fill('Are you free on Saturday?');
await shoot(700);
await page.getByTestId('chat-send-btn').click();
await pause(1900);
await shoot(700); // typing indicator
await pause(1800);
await shoot(1400); // reply arrived

// Scene 7 — events: tiers and the clearly-fake demo pass.
await page.goto(`${BASE}/tabs/events/evt-01`);
await page.getByTestId('tier-Standard').waitFor({ timeout: 15_000 });
await shoot(1100);
await page.getByTestId('view-pass-btn').click();
await page.getByTestId('event-pass').waitFor();
await shoot(1700);

await browser.close();

// Encode. Downscale 2x with a box filter to keep the file small.
console.log(`captured ${frames.length} frames, encoding…`);
const gif = GIFEncoder();
for (const { buffer, delay } of frames) {
  const png = PNG.sync.read(buffer);
  const w = Math.floor(png.width / 2);
  const h = Math.floor(png.height / 2);
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 4; c++) {
        const a = png.data[((y * 2 * png.width + x * 2) << 2) + c];
        const b = png.data[((y * 2 * png.width + x * 2 + 1) << 2) + c];
        const d = png.data[(((y * 2 + 1) * png.width + x * 2) << 2) + c];
        const e = png.data[(((y * 2 + 1) * png.width + x * 2 + 1) << 2) + c];
        rgba[(y * w + x) * 4 + c] = (a + b + d + e) >> 2;
      }
    }
  }
  const palette = quantize(rgba, 256);
  const index = applyPalette(rgba, palette);
  gif.writeFrame(index, w, h, { palette, delay });
}
gif.finish();
writeFileSync(join(DOCS, 'demo.gif'), gif.bytes());
console.log(`wrote docs/demo.gif (${Math.round(gif.bytes().length / 1024)} kB)`);
