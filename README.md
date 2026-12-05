# Vistaglass Lakeside Estates

An independent, locally runnable full-stack application for **Vistaglass Lakeside Estates** — the Agent Games: Main Street Edition wedding venue concept. The experience is built around **The Glasshouse Journal** identity: editorial lakeside luxury, actual estate imagery, and a live proposal studio backed by a deterministic TypeScript pricing core.

> Planning estimates are nonbinding. Rates and terms lock on the date a contract is written, not the tour date. Required $1,000,000 event insurance is purchased separately. Architectural imagery is a conceptual visualization of a fictional estate.

## Repository

```
C:\Vistaglass
```

Existing production assets remain untouched at `Production/Assets/`. The web app consumes optimized copies in `apps/web/public/estate/`, synced by `npm run sync:assets`.

## Quick start

Requirements: Node.js **22.12+**, npm **10+**, Git.

```bash
cd C:\Vistaglass
npm install
npm run dev
```

Open **http://127.0.0.1:5173**.

The API listens on **http://127.0.0.1:4000**. Vite proxies `/api` to it, so the browser only talks to one origin during development.

Production-style local run:

```bash
npm run build
npm start
```

Then open **http://127.0.0.1:4000** — the API serves the built web app and the same `/api` routes.

## What is implemented

- **Arrival experience** at `/` using the actual estate hero asset, The Glasshouse Journal typography and an editorial estate sequence.
- **Proposal studio** at `/proposal` with six published packages, date and guest revisions, conditional add-ons, incentives, lodging units, bar arrangements, an itemised ledger, dual-bound Missouri tax, payment schedule, day-rate comparison and disclosures.
- **Deterministic pricing** in `packages/domain`, shared by the API and frontend types. The browser never calculates prices.
- **API boundary** with health, catalogue and quote endpoints.
- **Smoke tests**: domain acceptance tests, API boundary tests, Playwright browser tests.
- **Screenshots** in `artifacts/`.

## Architecture

```
React + TypeScript (apps/web)
        │  typed JSON over /api
        ▼
Express + TypeScript (apps/api)
        │  pure function calls
        ▼
Shared domain contracts + pricing (packages/domain)
```

| Layer | Path | Responsibility |
| --- | --- | --- |
| Web | `apps/web` | The Glasshouse Journal UI, proposal inputs, server-fetched quote rendering. |
| API | `apps/api` | HTTP boundary, validation errors, catalogue, quote calculation, production static host. |
| Domain | `packages/domain` | Package catalog, quote/payment/disclosure contracts, deterministic pricing engine. |
| Assets | `Production/Assets` → `apps/web/public/estate` | Original PNGs preserved; optimized AVIF/WebP used by the app. |
| Tests | `packages/domain/src/*.test.ts`, `apps/api/src/*.test.ts`, `tests/e2e` | Acceptance, boundary and browser smoke coverage. |

The API is the only place that calls `calculateQuote`. The frontend imports **types only** from `@vistaglass/domain`, keeping the financial boundary explicit.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PRICING.md](docs/PRICING.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Unified API + web development launch. |
| `npm run build` | Build the API bundle and production web assets. |
| `npm start` | Serve the built app and API from port 4000. |
| `npm run typecheck` | Strict TypeScript checks for all workspaces. |
| `npm test` | Domain acceptance suite and API boundary tests. |
| `npm run test:e2e` | Playwright smoke tests in real Chrome (desktop + 390px mobile). |
| `npm run test:all` | Unit/API tests followed by browser tests. |
| `npm run sync:assets` | Copy optimized estate assets from `Production/Assets`. |

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status and active pricing version. |
| `GET` | `/api/catalog` | Six package definitions and capacity/tax constants. |
| `POST` | `/api/quotes` | Deterministic quote from `QuoteRequest`; structured `400` on invalid input. |

Example:

```bash
curl -X POST http://127.0.0.1:4000/api/quotes ^
  -H "content-type: application/json" ^
  -d "{\"packageId\":\"momentum\",\"eventDate\":\"2027-10-16\",\"guestCount\":140}"
```

Authoritative flagship result: **$34,365.20 – $34,532.64** for a 140-guest peak Saturday Momentum wedding.

## Tests and evidence

Latest verified run:

- Domain pricing suite: **14 passing**.
- API suite: **7 passing**.
- Browser smoke suite: **5 passing** (Chrome, desktop 1440×960 and mobile 390×844).
- TypeScript typecheck: **passing**.
- Production build: **passing**.

Screenshots:

- `artifacts/vistaglass-arrival.png`
- `artifacts/vistaglass-arrival-full.png`
- `artifacts/vistaglass-proposal.png`
- `artifacts/vistaglass-proposal-full.png`
- `artifacts/vistaglass-proposal-mobile.png`

## Pricing provenance and blockers

The authoritative PRD is preserved at [docs/PRD.md](docs/PRD.md), copied from the supplied Vistaglass PRD. The pricing engine was re-derived strictly from that PRD and verified against acceptance tests TC-01 through TC-08.

The previously described hosted implementation (`shared/vistaglass-pricing.ts` and its wrapper inside the Agentplace project) was **not present in the local workspace** and no local snapshot or credentials were available. Before hosted production deployment, that implementation must be compared with `packages/domain/src/pricing.ts` for parity or replaced by this engine; do not maintain two independent price sources.

Not connected in this foundation build (intentional):

- Live availability, tour booking, CRM, email, voice, and payment collection.
- Persistent quote revisions or user accounts.
- Agentplace deployment. The domain engine and `POST /api/quotes` contract are shaped for later Agentplace tool integration; no deployment was performed.

## Constraints respected

- Work confined to `C:\Vistaglass`.
- No Verdict or mortgage files modified.
- No Codex.
- No purchases, public deployment or new infrastructure.
- Existing production assets preserved.

## Brand and compatibility

**The Glasshouse Journal** is the selected creative direction: warm ivory, deep Ozark slate, restrained champagne, editorial serif headlines, architectural imagery, and plain-language financial transparency.

For eventual Agentplace integration, keep `QuoteRequest`, `QuoteResult`, `pricingVersion` and the deterministic `calculateQuote` boundary stable. Agentplace's `CalculateVistaglassQuote` tool can delegate to the same engine rather than duplicating arithmetic in prompts or model-authored UI.
