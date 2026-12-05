# Architecture

## Shape

This repository is a small npm-workspaces monorepo with one deployable application and one shared domain package.

```
apps/web        React 19 + Vite + React Router — The Glasshouse Journal UI
apps/api        Express 5 + TypeScript — HTTP boundary and static host
packages/domain Shared contracts + deterministic pricing engine
tests/e2e       Playwright browser smoke tests
scripts         Asset synchronisation
```

```
Browser ──typed JSON──▶ Express API ──pure functions──▶ @vistaglass/domain
   ▲                                                          │
   └────────────── rendered quote result ◀────────────────────┘
```

The web app imports **types only** from `@vistaglass/domain`. It does not import `calculateQuote`. Pricing happens exactly once, inside the API process.

## Why this boundary

- A single source of truth for money. UI revisions cannot drift from server totals.
- The quote contract (`QuoteRequest` → `QuoteResult`) is already the shape an Agentplace tool can expose later.
- The domain engine has no HTTP, React, environment or clock dependencies beyond `calculatedAt`, so it is directly unit-testable.
- The API can serve the built frontend in local production mode, giving one origin and one launch command.

## Domain model

`packages/domain/src/types.ts` owns:

- Package identifiers, season and day bands.
- `QuoteRequest`, `QuoteResult`, `QuoteLine`, `PaymentPlan`, `QuoteDisclosure`.
- Published constants: 225-guest cap, 50-guest Micro cap, 20% service charge, 7.475% Missouri F&B tax, pricing version.

`packages/domain/src/catalog.ts` owns the six published package definitions, including human-facing summaries, inclusions, boundaries and capability flags. Capability flags prevent the UI and engine from applying options that a package does not publish.

`packages/domain/src/pricing.ts` is the deterministic engine. It validates input, classifies the date, looks up published rates, computes each package total in integer cents, builds the payment plan, and attaches disclosures. It never invents a missing rate: unsupported combinations raise `QuoteValidationError`.

## HTTP API

| Method | Route | Behaviour |
| --- | --- | --- |
| `GET` | `/api/health` | Status and active pricing version. |
| `GET` | `/api/catalog` | Six package definitions, capacity and tax constants. |
| `POST` | `/api/quote` | Validates a `QuoteRequest`, returns `{ quote }`, or a structured `400`. `/api/quotes` is an alias. |
| `*` | `/api/*` | JSON `404`. |
| `GET` | non-API routes | Serves `apps/web/dist` when it exists, with SPA fallback. |

Validation errors have the shape:

```json
{
  "error": {
    "code": "MICRO_WEDDING_CAPACITY",
    "message": "Micro-Weddings are capped at 50 guests. ...",
    "field": "guestCount"
  }
}
```

The server listens on `127.0.0.1:4000`. Vite proxies `/api` from `127.0.0.1:5173` during development, so the browser uses one origin.

## Frontend

- `/` is the cinematic arrival and concierge: hero dolly, film grain, scroll cue, dusk editorial chapter, a guided concierge that calls the API for a real estimate, editorial estate narrative, six actual spaces, proposal invitation, practical terms and closing image.
- `/estate` is the estate experience: identity narrative, atmosphere facts, the 3D spatial rotunda and overnight accommodation.
- `/packages` is the package explorer: six published packages, up to three selected for a side-by-side comparison, and proposal handoff.
- `/proposal` is the proposal studio: package, date, guest count, conditional add-ons and incentives on the left; server-fetched itemised quote, dual-bound tax, day-rate comparison, payment schedule and a tour handoff on the right.
- `/tour` is tour preparation: format, date, window, party and focus, then a locally generated preparation brief with copy and `.txt` download. Nothing is transmitted.
- The proposal form and concierge debounce requests and abort stale ones. A failed revision preserves inputs and surfaces the API message.
- Responsive layouts cover desktop, tablet and 390 px mobile. Mobile keeps a fixed estimate summary that scrolls to the ledger.
- Accessibility: skip link, semantic landmarks, labelled controls, visible focus, `aria-live` quote updates, keyboard-operable 3D rotunda and reduced-motion support.

### 3D spatial exploration

`apps/web/src/components/SpatialRotunda.tsx` is a dependency-free CSS 3D carousel. Seven panels are positioned on a cylinder with `perspective`, `preserve-3d`, `rotateY` and `translateZ`; the active panel faces the camera while neighbours recede. It supports pointer drag with snapping, `ArrowLeft`/`ArrowRight`/`Home`/`End`, previous/next buttons and an index. `prefers-reduced-motion` disables transitions globally. No WebGL or new package is required.

Blender was unavailable in this environment, so no Blender-rendered asset was produced; the rotunda uses the seven approved estate renders. See the README for the failure detail and the upgrade path.

## Assets

Original production assets live under `Production/Assets` and are never modified. `scripts/sync-assets.mjs` copies the optimized AVIF/WebP variants into `apps/web/public/estate`, where the app addresses them directly. All seven estate image sets are used, with the hero loaded eagerly and the rest lazily.

## Testing layers

| Layer | Tool | Coverage |
| --- | --- | --- |
| Domain | Vitest | PRD TC-01–TC-08 plus capacity, date-window, weekday-rate, lodging-unit and nonbinding-estimate guardrails. |
| API | Vitest | Health, catalogue, flagship quote, validation failures, 404 JSON, boundary contract. |
| Browser | Playwright (installed Chrome) | Hero and navigation, live recalc, Friday pivot, API boundary, 3D rotunda controls, package comparison, tour brief, mobile overflow on every route. |
| Visual evidence | Playwright | Desktop, full-page and mobile screenshots of every surface in `artifacts/`. |

## Deliberate exclusions

Live availability, booking consent, CRM, email, voice, payments and authentication are not part of this foundation build. The studio stops at a copyable planning estimate and a handoff area, so those workflows can be added without rewriting pricing.
