# Pricing

## Provenance

The authoritative source is [`docs/PRD.md`](./PRD.md), the supplied Vistaglass Lakeside Estates PRD. The engine in `packages/domain/src/pricing.ts` was derived from its published rates and acceptance tests.

The active pricing version is `vistaglass-prd-2026-12-04`.

> **Blocker:** the previously described hosted implementation (`shared/vistaglass-pricing.ts` and the Agentplace quote tool) was not available anywhere in the local workspace. Parity against that implementation could not be checked. Before hosted deployment, choose one source of truth: compare and retire one implementation, or replace the hosted engine with this package. Do not calculate quotes in two places.

## Rules implemented

| Rule | Implementation |
| --- | --- |
| Currency arithmetic | Integer cents throughout; percentages applied with rounded ratios. |
| Event capacity | 1–225 guests. |
| Micro-Wedding | $11,602.50 for up to 20 guests, then $50 per guest, hard cap 50. |
| Season | April–November peak; December–March off-peak. |
| Day bands | Saturday, Friday/Sunday, Monday–Thursday. |
| Missing rate | Validation error. The engine never guesses an unpublished weekday or seasonal rate. |
| Momentum F&B | $80 per guest; optional Level Up mocktails add $20 per guest. |
| Service charge | 20% of F&B. |
| Missouri F&B tax | 7.475%, returned as a low/high range because service-charge taxability is unresolved. |
| Bonus Day | $3,356. |
| Conditional incentives | $500 tour incentive and $500 pay-in-full-by-check, each applied only when eligible. |
| 3-Day Estate | Published venue rate plus room block, $85 per unit cleaning, 12–15 units. |
| Winter Promo | January–March only; credits disclosed, not silently deducted. |
| Cash bar | One bartender per 75 guests (ceiling), $300 per bartender. |
| Payment plan | Three equal venue instalments; pay-in-full check collapses to one; Elopement and Micro defer to the estate. |
| Insurance | $1,000,000 policy shown separately; never added to the estate total. |

## Published rate tables

### Venue-Only

| Season | Mon–Thu | Fri/Sun | Saturday |
| --- | ---: | ---: | ---: |
| Peak | $7,998.00 | $11,998.00 | $13,860.00 |
| Off-peak | $7,198.00 | $10,798.00 | $12,474.00 |

### Momentum

| Season | Fri/Sun | Saturday |
| --- | ---: | ---: |
| Peak | $19,000.00 | $20,088.00 |
| Off-peak | $16,960.00 | $18,340.00 |

### Winter Promo Venue-Only

| Day band | Rate |
| --- | ---: |
| Fri/Sun | $9,480.00 |
| Saturday | $10,584.00 |

### 3-Day Signature Estate

| Season | Venue | Room block |
| --- | ---: | ---: |
| Peak | $24,460.80 | $9,000.00 |
| Off-peak | $22,000.00 | $8,100.00 |

## Acceptance results

| Test | Scenario | Result |
| --- | --- | --- |
| TC-01 | 140-guest peak Saturday Momentum | $34,365.20–$34,532.64 |
| TC-02 | Friday pivot; both incentives | $33,277.20–$33,444.64; $32,277.20–$32,444.64 |
| TC-03 | Off-peak Saturday Momentum, stacked incentives | $32,617.20–$32,784.64; $31,617.20 low with both incentives |
| TC-04 | 225 guests, Bonus Day, mocktails | $52,125.88–$52,462.25 |
| TC-05 | Micro 20 / 50 / 55 guests | $11,602.50 / $13,102.50 / rejected |
| TC-06 | 3-Day 12 units, peak / off-peak | $34,480.80 / $31,120.00 |
| TC-07 | Winter Promo Saturday / Friday | $10,584.00 / $9,480.00 |
| TC-08 | Cash-bar staffing at 75/76/140/151/225 | 1/2/2/3/3 bartenders |

These values are asserted in `packages/domain/src/pricing.test.ts`.

## Business assumptions recorded in code

- Winter Promo is treated as a historical January–March reference; future-year eligibility is disclosed as requiring confirmation.
- The 3-Day estimate includes venue, room block, cleaning and cash-bar staffing only. Lodging tax, F&B and the food-and-behavior tax treatment are disclosed as separate.
- Momentum includes beer, wine and seltzers only; hard liquor and BYOB are not included.
- Service-charge taxability is unresolved, so every total carries both bounds rather than choosing one silently.
- Photographer and insurance ranges are shown as separate third-party items, not estate revenue.
- All estimates are nonbinding, and rates lock when a contract is written, not on the tour date.

## Change protocol

1. Change only `packages/domain` for pricing logic or rates.
2. Update or add an acceptance test that names the published source value.
3. Bump `PRICING_VERSION` when any published amount or rule changes.
4. Re-run `npm test`, `npm run test:e2e`, and refresh the screenshots.
5. Record any unresolved business question in a disclosure rather than encoding a guess.
