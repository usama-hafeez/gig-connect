# GigConnect — booking PWA demo

[![Lighthouse performance](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fusama-hafeez%2Fgig-connect%2Fmain%2Flighthouse%2Fbadge.json)](https://github.com/usama-hafeez/gig-connect/actions/workflows/deploy.yml)

![Demo: onboarding, discovery with map, booking offline, reconnect sync](docs/demo.gif)

*The GIF (recorded headlessly by `scripts/record-demo.mjs`) shows the wizard,
discovery, an offline booking queueing, and the reconnect sync. The install
step cannot be captured headlessly — installability is instead asserted by
the e2e suite (`e2e/pwa.spec.ts`): manifest fields, icon sizes, and the
service worker serving the shell with the network gone.*

A public, clean-room demo of a booking PWA: a 14-step branching onboarding
wizard, search with a synchronized map and list, an offline-first booking
flow that queues and syncs, and a payment flow that handles failure honestly.
Fully static — everything runs in the browser, deployed to GitHub Pages,
measured by Lighthouse CI on every push.

Angular 20, Ionic 8, TypeScript, RxJS, Angular service worker, Leaflet.
All data is fabricated. Nothing leaves your browser.

## The problem this models

A marketplace where clients book local professionals. The awkward parts are
real product problems:

→ Long signup flows lose people; losing their progress loses them for good.
→ Search needs to feel instant and work as both a list and a map.
→ Field workers and their clients are exactly the users with patchy
  connections — the app has to take actions offline and reconcile later.
→ Payments fail in several distinct ways, and each failure needs a next step
  a person can actually follow.

## Approach

→ **Onboarding**: 14 steps, branching at step 1 into client or professional
  flows. Reactive forms with custom validators (phone shape, word counts,
  cross-field budget range) and per-step messages. State lives in an RxJS
  BehaviorSubject and every change — including half-typed drafts — is
  persisted to localStorage. Close the tab at step 9, reopen, you are at
  step 9 with your data. A Playwright test does exactly that.
→ **Discovery**: debounced reactive filters (text, category, availability
  day, budget, rating) over seeded data; CDK virtual scrolling; OnPush
  everywhere; skeleton screens while loading. List and map stay in sync —
  select a marker and the card highlights, and vice versa. "Near me" uses
  the Geolocation API and sorts by haversine distance.
→ **Offline-first**: the Angular service worker serves static assets
  cache-first. Data reads are network-first against a mock API and fall
  back to an IndexedDB cache. Writes taken offline go into a sync queue and
  replay on reconnect, in order, surviving a second drop mid-flush. A
  visible strip shows connection state and queue depth, with a
  simulate-offline toggle so you can try all of it without DevTools.
→ **Payments**: card input via Stripe Elements (see swaps), with saved test
  cards that each trigger a scenario: success, decline, 3D Secure passed,
  3D Secure failed, and a network drop mid-confirm. Every failure states in
  plain English that no money moved and offers a retry. The state machine
  is a pure function covered by a table-driven test.
→ **Realtime**: booking status changes fan out to other open tabs over
  BroadcastChannel — open two tabs and watch a booking confirm in both.

## Swaps, and why

This is a zero-budget demo. Where the original product used paid or
server-backed services, this repo swaps them for free equivalents and says
so instead of pretending:

→ **Google Maps → Leaflet + OpenStreetMap.** Maps requires a billing
  account. Leaflet over OSM tiles is free; the public tile server is fine
  at portfolio traffic but would not be acceptable at production scale.
→ **Firebase → IndexedDB + BroadcastChannel.** A "server" store in
  IndexedDB plays the backend database with simulated latency, and
  BroadcastChannel plays the realtime channel. The honest limit: realtime
  reaches other tabs of the same browser, not other devices.
→ **Stripe server → Stripe Elements + a mocked PaymentIntent flow.** Real
  Elements needs only a publishable test key (safe to commit, can tokenize
  but never charge). Without a key the page falls back to a plain card
  input so the demo still works end to end. The intent lifecycle
  (processing → requires_action → succeeded/failed) is mocked client-side;
  no secret key exists anywhere in this repo.

## Measured results

Nothing here is quoted from any production system; everything is measured
against this repo, at this repo's scale. The authoritative numbers come
from CI on every push to main: Lighthouse CI writes them to
`public/lighthouse/scores.json` (rendered with the commit SHA on the
deployed app's Scores tab) and to the badge at the top of this page. The
build fails if performance drops below 0.70 or accessibility,
best-practices or SEO drop below 0.95 (`lighthouserc.json`).

Test suites, both green at the commit that ships this README:

→ Unit (Vitest): 37 tests in 5 files — wizard resume/persistence,
  validators, sync-engine replay semantics, the table-driven payment state
  machine, discovery filters.
→ End-to-end (Playwright, against the production build): 8 tests — the
  close-tab-and-resume wizard test, per-step validation, offline booking
  queue + reconnect sync, cached discovery offline, all five payment
  outcomes with retries, manifest install criteria, and the service worker
  serving the shell offline.

Local baseline, measured on a WSL dev machine under load (Lighthouse 12,
mobile emulation, median of 3 — expect CI runners to land somewhat higher):

→ Performance 0.65 (runs: 0.52 / 0.65 / 0.68) — FCP ~3.2 s, LCP ~3.9 s,
  TBT ~570 ms under 4x CPU throttle.
→ Accessibility 1.00, best practices 1.00, SEO 1.00 on every run.
→ Initial bundle: 250 kB gzipped over 14 files (1.10 MB raw); discovery
  (including Leaflet) is a lazy chunk.

Two honest notes on the numbers:

→ Lighthouse removed its PWA category in v12, so there is no "PWA score"
  to report. Installability is enforced harder than that score did:
  the e2e suite fails if the manifest, icons, or offline shell break.
→ Lighthouse also retired Time to Interactive; TBT and LCP above are the
  successors. Performance is the weak category and the reason is plain:
  Angular + Ionic is a heavy baseline for a first paint on throttled
  mobile hardware. The trade-off bought the component library and PWA
  plumbing this demo leans on; a production rebuild chasing that score
  would reach for deferred hydration or a lighter shell.

## How to run

```
npm ci        # install exact locked dependencies
npm start     # dev server on http://localhost:4200
```

Tests:

```
npm test      # unit tests (Vitest): wizard state, validators, sync engine,
              # payment state machine, discovery filters
npm run build # production build — required once before e2e
npm run e2e   # Playwright: resume-onboarding, offline sync, payment
              # scenarios, PWA install criteria + offline shell
```

To try the offline flow by hand: open the app, flip "Simulate offline" in
the top strip, book a professional, watch it queue, flip the toggle back,
watch it sync and get confirmed. To install: the app passes Chrome's
install criteria — use the install icon in the address bar.

To enable real Stripe Elements: create a free Stripe account (no card
required), copy the *publishable* test key into
`src/app/features/payments/stripe-key.ts`.

## What this demo does not handle

Deliberately out of scope: messaging, event ticketing, QR codes, push
notifications, real payment capture, and any backend at all. Also worth
knowing:

→ "Realtime" is BroadcastChannel: same browser, different tabs only.
→ The "server" is IndexedDB in your browser; clearing site data resets it.
→ Offline queue conflicts are resolved by last-write-wins replay — fine
  here, not a general answer.
→ Seed coordinates sit on real London map tiles, but every person, name
  and rating is generated fake data.

MIT licensed. Built as a portfolio demonstration; the case study it
accompanies describes the production system this models.
