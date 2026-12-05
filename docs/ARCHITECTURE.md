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
| `POST` | `/api/quotes` | Validates a `QuoteRequest`, returns `{ quote }`, or a structured `400`. |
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

- `/` is the arrival experience: actual estate hero, editorial estate narrative, six actual spaces, proposal invitation, practical terms and closing image.
- `/proposal` is the proposal studio: package, date, guest count, conditional add-ons and incentives on the left; server-fetched itemised quote, dual-bound tax, day-rate comparison and payment schedule on the right.
- The form debounces requests by 140 ms and aborts stale requests. A failed revision preserves the form and surfaces the API message.
- Responsive layouts cover desktop, tablet and 390 px mobile. Mobile keeps a fixed estimate summary that scrolls to the ledger.
- Accessibility: skip link, semantic landmarks, labelled controls, visible focus, `aria-live` quote updates, reduced-motion support.

## Assets

Original production assets live under `Production/Assets` and are never modified. `scripts/sync-assets.mjs` copies the optimized AVIF/WebP variants into `apps/web/public/estate`, where the app addresses them directly. All seven estate image sets are used, with the hero loaded eagerly and the rest lazily.

## Testing layers

| Layer | Tool | Coverage |
| --- | --- | --- |
| Domain | Vitest | PRD TC-01–TC-08 plus capacity, date-window, weekday-rate, lodging-unit and nonbinding-estimate guardrails. |
| API | Vitest | Health, catalogue, flagship quote, validation failures, 404 JSON, boundary contract. |
| Browser | Playwright (installed Chrome) | Hero and navigation, live recalc, Friday pivot, API boundary, mobile overflow. |
| Visual evidence | Playwright | Desktop, full-page and mobile screenshots in `artifacts/`. |

## Deliberate exclusions

Live availability, booking consent, CRM, email, voice, payments and authentication are not part of this foundation build. The studio stops at a copyable planning estimate and a handoff area, so those workflows can be added without rewriting pricing.
