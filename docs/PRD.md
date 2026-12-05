# Product Requirements Document (PRD): Vistaglass Lakeside Estates
**Dynamic Wedding Proposal & Weekend Estate Concierge**

---

## 1. Document Control & Executive Summary

| Field | Specification |
| :--- | :--- |
| **Product Name** | Vistaglass Lakeside Estates -- All-In Wedding Proposal & Estate Concierge |
| **Hackathon Track** | Agent Games: Main Street Edition -- Track 3: Wedding Venues & Event Packages (Dec 4-7, 2026) |
| **Target Platform** | Agentplace Hosted SaaS (Dedicated Web URL, Generative UI, Voice + Text, `SKILL.md`, Live Search, Connected Agents, Composio/MCP) |
| **Reference Business** | Modeled on GlassHaus Weddings (738 Ozark Hollow Rd, Blue Eye, MO 65611 -- Table Rock Lake / Branson area) |
| **Gallery Status** | Fully anonymized niche concept for public Agent Games gallery and B2B sales showcase |
| **Target Release** | Hackathon MVP Submission: December 7, 2026, 12:00 PM PT |

### 1.1 Product Vision
**Vistaglass Lakeside Estates Concierge** replaces static venue PDF brochures and slow "Contact Us" forms with an interactive, multimodal AI sales director hosted on its own dedicated web page. Engaged couples speak or type messy, multi-constraint wedding requirements at any hour and watch a **live, penny-accurate, itemized wedding proposal** assemble and update on screen in real time -- complete with exact seasonal rates, per-guest food and beverage math, Missouri sales tax and 20% service charge transparency, day-of-week curfews, local Table Rock Lake tournament hotel-compression alerts, and on-site lodging logistics. Upon conversion, the agent books an in-person tour, virtual tour, or 1-on-1 discovery call through connected calendar tools and invokes a secondary **Connected Sub-Agent** that delivers a structured, close-ready **Venue Sales Deal-Brief** directly to the venue director and in-house catering coordinator.

### 1.2 Gallery Anonymization Mapping (Mandatory Compliance)
Per Agent Games gallery rules, concepts modeled on real public business websites must be presented as anonymized niche concepts without trademarked logos or brand names. Builders must strictly apply the following substitution map across all UI copy, prompts, and `SKILL.md` files:

| Reference Entity (GlassHaus Weddings, MO) | Anonymized Public Brand (Vistaglass Lakeside Estates) |
| :--- | :--- |
| GlassHaus Weddings (Blue Eye, MO) | **Vistaglass Lakeside Estates** (Table Rock Lake, Ozarks, MO) |
| PROST!! Bar & Catering / PROST Provisions | **Vistaglass Culinary & Bar** |
| Momentum Almost All-Inclusive Package | **Momentum Almost All-Inclusive** *(or **Signature All-In Collection**)* |
| Tree Haus Village (8 bungalows + 7 treehouses) | **Canopy Village** (8 Lakeside Bungalows + 7 Elevated Treehouses) |
| Redbud Honeymoon Tree Haus | **Cedar Ridge Honeymoon Treehouse** |
| Glass Chapel / Lakeside Landing / Infinity's Edge / Mezz Bar | **The Glass Pavilion / Lakeside Hall / Horizon Edge Patio / Mezzanine Lounge** |
| Something Borrowed Decor Inventory | **Estate Decor Vault** |
| Classic Haus Collective Planning | **Estate Coordination Collective** |
| Happy Hollow Resort / Glass Haus Getaways | **Sister Lakefront Cabins** |
| G'Uber Shuttle Services | **Estate Golf Cart Shuttle** |

---

## 2. Problem Statement, Personas & Business Objectives

### 2.1 The Main Street Revenue Leak
Independent wedding venues lose high-intent five-figure deals primarily through after-hours silence and hidden-fee opacity:
- **After-Hours Inquiry Surge:** A November 2026 CRM audit of 803 real venue inquiries by Del Priore Hospitality found that **49% arrive outside 9-to-5 business hours**, peaking between **8:00 PM and midnight**, with heavy weekend traffic while staff are executing live events.
- **Response-Time Decay:** Cross-industry telemetry across 5.7 million leads (XANT) demonstrates **8x higher conversion** when contact occurs within 5 minutes versus 6+ minutes, while a Harvard Business Review audit recorded a **42-hour average response time** and a **23% non-response rate**.
- **Conversion & Pricing Friction:** Average wedding vendor inquiry conversion sits at **5-10%**, with poorly nurtured venues losing an estimated **60-70% of potential bookings**. Meanwhile, **78% of couples** cite pricing as their #1 criterion before inquiring, and transparent pricing increases inquiries by **25%**. Unclear service charges (20-25%), taxes, and mandatory add-ons routinely inflate advertised quotes by **15-25%** (up to 30-60% in traditional hotel stacks), causing post-tour sticker shock.

### 2.2 Target Personas
1. **Primary End User -- The After-Hours Engaged Couple ("Maya & Jordan"):** Researching 2027-2028 destination lake weddings at 10:30 PM on a Saturday. Overwhelmed by multi-vendor logistics, allergic to "email us for a PDF" gates, anxious about hidden fees, and trying to compare a 140-guest Saturday all-inclusive package against a Friday pivot or 3-day estate weekend.
2. **Primary B2B Buyer -- Venue Owner / Sales Director ("Elena"):** Needs pre-qualified tours where couples already understand the $30K-$35K+ all-in budget, exclusive in-house bar rules, and payment schedule -- saving coordinator hours and arming the team to close inside the 24-hour post-tour incentive window.
3. **Secondary Internal User -- In-House Culinary & Bar Manager ("Chef & Bar Lead"):** Needs early visibility into guest counts, custom hard-liquor upgrade requests (outside the beer/wine/seltzer Momentum baseline), zero-proof mocktail interest, and outside-catering approval requests.

### 2.3 Success Metrics & Owner ROI Model
- **Hackathon Judging Targets:** Maximize weighted score across Ready for Real Business (25%), Agentic Behavior (25%), Design & UX (20%), Use of Agentplace (15%), and Reliability & Safety (15%), plus organic engagement for the Most Buzzworthy prize.
- **Production B2B KPIs:**
  - Time to itemized all-in estimate: **< 60 seconds** (24/7, including 8 PM-midnight peak).
  - Pricing & policy accuracy across QA test suite: **100%** (zero hallucinated fees, zero invalid capacity quotes).
  - Inquiry-to-scheduled-tour/call conversion rate: lift baseline 5-10% inquiry conversion toward 15-30%.
  - **Illustrative Owner ROI:** At **$34,365.20** per 140-guest Peak Saturday Momentum booking, converting just **one incremental booking per quarter** yields **$137,460.80/year** in additional top-line venue and F&B revenue.

---

## 3. Scope, Non-Goals & Agentplace Platform Constraints

### 3.1 In-Scope (MVP for Dec 7 Submission)
- Dedicated Agentplace web experience supporting seamless **Web Voice + Text** intake in a single persistent session.
- Model-controlled **Generative UI** rendering and live-mutating six structured visual components (Package Selector, Itemized Proposal Ledger, Date/Incentive Savings Bar, Payment Schedule, Space/Flow Map, and Tour Booking Card).
- Four deterministic `SKILL.md` rule packages covering all six verified venue tiers, F&B/tax/service formulas, capacity/alcohol/lodging guardrails, and installment/incentive calculations.
- Live web **Search** verifying Branson / Table Rock Lake tournament dates and seasonal climate context.
- Composio/MCP integration for tour/discovery-call scheduling and email/CRM notification.
- Secondary **Connected Sub-Agent** (`Estate Sales Deal-Brief Agent`) that compiles and dispatches a structured owner brief upon booking or proposal request.

### 3.2 Out-of-Scope (Non-Goals)
- Binding legal contract execution, e-signatures, or online payment collection (explicitly prohibited from implying reservation finality without connected system confirmation).
- Live real-time PMS/calendar inventory sync for individual Canopy Village cabins beyond standard availability/promo-code guidance.
- Custom a-la-carte culinary menu pricing for bespoke chef stations not published on the public site (must route to Culinary Manager via Deal-Brief).

### 3.3 Platform Engineering Constraints (Agentplace 2026)
- **Hosted SaaS Only:** Not self-hosted or open-source; generated code can sync with GitHub.
- **Model Fallback Safety:** Must test prompts and `SKILL.md` execution under **GPT-6 Luna** (free fallback model when credits reach zero) so live judging never degrades.
- **Immutable Contractual Copy:** Following Agentplace's production Generative UI standard, legal/contractual disclaimers (*"Planning estimate only; rates lock at contract writing, not tour date"*) must be fixed UI elements rather than model-invented text.
- **Non-Syncing Knowledge:** Website imports capture a point-in-time snapshot; all pricing tables must live in structured `SKILL.md` references.
- **Session Isolation:** Anonymous cross-device visits do not merge automatically; therefore, couples should receive an emailed summary of their finalized estimate upon conversion.

---

## 4. System & Multi-Agent Architecture

### 4.1 Five-Layer Agentplace Topology
To eliminate arithmetic hallucinations and policy drift, probabilistic language handling is strictly isolated from deterministic calculations and transactional execution:

| Layer | Component | Responsibility |
| :--- | :--- | :--- |
| **Layer 1: Multimodal Intake** | Primary Concierge Agent (Voice + Text) | Conducts warm, consultative discovery; extracts date/season, guest count, package style, budget, bar needs, and lodging interest without forcing multi-page forms. |
| **Layer 2: Generative UI Runtime** | Fixed-Schema Visual Canvas | Streams and simultaneously updates proposal cards, savings toggles, payment timelines, and venue space maps on every conversational edit. |
| **Layer 3: Deterministic Core + Search** | 4 `SKILL.md` Modules + Live Web Search | Enforces exact tier rates, $80/pp F&B math, 20% service charge, 7.475% MO tax bounds, 225-guest cap, no-hard-liquor rule, and live Branson/Table Rock Lake event/weather lookups. |
| **Layer 4: Transactional Tools** | Composio / MCP Integrations | Checks available tour/call slots (e.g., Google Calendar / Cal.com), logs lead records (Airtable / HubSpot / Sheets), and sends couple confirmation emails (Gmail). |
| **Layer 5: Owner Handoff Sub-Agent** | Connected Agent (`Estate Sales Deal-Brief Agent`) | Fires upon tour/call/proposal submission; synthesizes structured B2B Deal-Brief with qualified numbers, tournament lodging flags, custom bar escalations, and 24-hour $500 incentive status. |

### 4.2 Canonical Session State Schema
The primary agent maintains a single typed JSON state object across voice/text turns so modifying one parameter (e.g., switching Saturday to Friday) recalculates every dependent UI panel cleanly without restarting the conversation:

```json
{
  "session_id": "vg_2026_1205_001",
  "couple_profile": {
    "names": null,
    "email": null,
    "phone": null,
    "location_type": "destination_out_of_state"
  },
  "event_inputs": {
    "target_date": "2027-10-16",
    "target_year": 2027,
    "season": "peak",
    "day_of_week": "saturday",
    "guest_count": 140,
    "budget_target_usd": 35000,
    "package_tier": "momentum_almost_all_inclusive",
    "wants_hard_liquor": false,
    "wants_mocktail_upgrade": false,
    "wants_bonus_day": false,
    "wants_onsite_lodging": true,
    "children_ages_1_to_5_attending": false,
    "apply_24h_tour_incentive": false,
    "apply_check_pif_incentive": false
  },
  "computed_quote": {
    "venue_base_usd": 20088.00,
    "incentives_usd": 0.00,
    "venue_net_usd": 20088.00,
    "bonus_day_usd": 0.00,
    "fb_subtotal_usd": 11200.00,
    "service_charge_20pct_usd": 2240.00,
    "mo_tax_base_7475_usd": 837.20,
    "mo_tax_compounded_7475_usd": 1004.64,
    "all_in_low_usd": 34365.20,
    "all_in_high_usd": 34532.64,
    "per_guest_low_usd": 245.47,
    "per_guest_high_usd": 246.66,
    "insurance_est_range_usd": [200, 250],
    "payment_mode": "three_installments",
    "venue_installment_1_3_usd": 6696.00
  },
  "live_search_context": {
    "local_events_detected": ["Branson Run & Gun Baseball (Oct 17, 2027)"],
    "hotel_compression_risk": "high",
    "seasonal_weather_note": "Mid-October cooling trend; mild outdoor ceremony weather with heated Glass Pavilion backup."
  },
  "guardrail_flags": [
    "NO_HARD_LIQUOR_IN_MOMENTUM",
    "MANDATORY_1M_INSURANCE",
    "RATE_LOCK_AT_CONTRACT_SIGNING"
  ],
  "conversion": {
    "selected_path": "in_person_tour",
    "requested_slot": null,
    "confirmation_status": "unconfirmed_request",
    "deal_brief_dispatched": false
  }
}
```

---

## 5. Functional Requirements

### FR-1: Multimodal Voice & Text Intake
- **FR-1.1:** Users may initiate intake via natural Web Voice, freeform text, or interactive UI starter chips (*"Build a 140-Guest Proposal"*, *"Compare 3-Day Estate Weekend"*, *"Intimate Micro-Wedding"*), and switch seamlessly between voice and text mid-session.
- **FR-1.2:** The agent asks **only the minimum questions that change the financial or package recommendation** -- specifically target date/month, approximate guest count, desired planning simplicity (Venue-Only vs. Almost All-Inclusive vs. 3-Day Estate), and target budget.
- **FR-1.3:** Changing any single input (e.g., *"What if we drop to 120 guests and move to Friday?"*) must revise both the spoken/written summary and all rendered UI panels simultaneously.

### FR-2: Package Recommendation & Complete 6-Tier Catalog
The agent deterministically routes couples to the best-fit tier (and displays 1-2 adjacent comparison options) across all six verified offerings:

| Tier | Package Name | Exact Published Base Pricing | Access Window & Curfews | Core Inclusions & Key Boundaries |
| :--- | :--- | :--- | :--- | :--- |
| **T1** | **Elopement Package** | Starting at **$1,905** | Intimate ceremony window | Intimate lakefront elopement; overnight Canopy Village lodging available for added fee. |
| **T2** | **Micro-Wedding** | **$11,602.50** (up to 20 guests, bridal party incl.) + **$50/extra guest** up to **50 max** ($13,102.50 at 50g) | Dedicated micro-event window | In-house bouquet borrow, Glass Pavilion indoor rain backup; photography excluded (venue notes ~$1,500-$1,800 typical 3-hr photographer); customizable in-house bar available. |
| **T3** | **Single-Day Venue-Only** | **Peak (Apr-Nov):** M-Th $7,998; Fri/Sun $11,998; Sat $13,860. **Off-Peak (Dec-Mar):** M-Th $7,198; Fri/Sun $10,798; Sat $12,474 | M-Th: 8am-10pm; Fri: 8am-11pm (music/bar **10:30pm**); Sun: 8am-11pm (music/bar **9:30pm**); Sat: 8am-12am (music/bar **11:00pm**) | Exclusive ceremony/reception access (cap 225), Bridal/Groom/Family suites (8am early bridal arrival), tables/chairs/china setup, Estate Decor Vault access, on-site events team. Optional **Bonus Day** from **$3,356**. |
| **T4** | **Winter Promo Venue-Only** *(Select Early-Year Dates)* | **Fri/Sun:** **$9,480** (saves $1,318 vs. regular Off-Peak; Friday incl. free Thu 2-5pm decor setup). **Sat:** **$10,584** (saves $1,890 vs. regular Off-Peak) | Same day-of-week windows + Thu 2-5pm setup for Fridays | Published for select Jan-Mar 2026 dates: incl. **$500 bar credit** (Jan-Mar) + **$500 decor credit** (Jan-Apr). Must flag future-year eligibility for confirmation at tour. |
| **T5** | **Momentum Almost All-Inclusive** *(Flagship)* | **Peak:** Fri/Sun **$19,000**; Sat **$20,088**. **Off-Peak:** Fri/Sun **$16,960**; Sat **$18,340**. **PLUS $80/person** Culinary & Bar (+20% SC + 7.475% MO tax) | Same single-day access & curfews (Fri/Sun 8am-11pm; Sat 8am-12am) | Everything in Venue-Only + **Month-of Coordination** (4 structured planning meetings + digital portal), **5-Hr DJ + dance floor lighting**, **3-tier cake**, **Officiant**, **Bridal coffee bar**, and **Culinary & Bar** (2 beers, 2 wines, 2 seltzers; **NO hard liquor**). Couple brings Photo, Attire, Fresh Florals, Hair & Makeup. |
| **T6** | **3-Day Signature Estate** *(Weekend Retreat)* | **Peak:** **$24,460.80** Venue + **$9,000** 2-Night Room Block (min 12 units / 75% occupancy). **Off-Peak:** from **$22,000** Venue + from **$8,100** Room Block. **PLUS $85/unit cleaning fee** ($1,020 min) + lodging tax & F&B | **Day 1:** 12pm-9pm; **Day 2:** 8am-11:59pm; **Day 3:** 8am-3pm | Full 20-acre weekend buyout: welcome/rehearsal dinner space, early vendor/decor access, farewell brunch space, complimentary Honeymoon Treehouse, exclusive access to 15 Canopy Village units (38-46 guests; up to 50 max). |

### FR-3: Deterministic Pricing, Tax, Incentive & Bar Arithmetic
All calculations must execute deterministically inside `SKILL.md` logic (never by freeform LLM estimation):

1. **Season Classification:**
   - Peak: Months 4 through 11 (April-November)
   - Off-Peak: Months 12, 1, 2, 3 (December-March)
2. **Momentum All-In Total (Dual-Bound MO Tax Transparency):**
   - Inputs: `venue_base`, `incentives` (`0`, `500`, or `1000`), `bonus_day` (`0` or `3356`), `guest_count` (`1` to `225`), `mocktail_addon` (`0` or `20` per person).
   - Formulas:
     ```text
     venue_net         = venue_base - incentives + bonus_day
     fb_base           = guest_count * (80 + mocktail_addon)
     service_charge    = 0.20 * fb_base
     mo_tax_low        = 0.07475 * fb_base
     mo_tax_high       = 0.07475 * (fb_base + service_charge)
     total_low         = venue_net + fb_base + service_charge + mo_tax_low
     total_high        = venue_net + fb_base + service_charge + mo_tax_high
     per_guest_low     = total_low / guest_count
     per_guest_high    = total_high / guest_count
     ```
   - *Mandatory Disclosure:* Because published pricing notes F&B is invoiced separately and subject to 7.475% Missouri tax and 20% service charge without explicitly specifying whether MO tax compounds on the service charge, the UI displays the exact range (`total_low` to `total_high`) and itemizes the small tax variance ($167.44 on 140 guests) rather than hiding it.
3. **Standalone Bar Alternatives (for Venue-Only / 3-Day Tiers):**
   - *Cash Bar (Bar for Purchase):* `bartenders = ceil(guest_count / 75)`; `staff_fee = 300 * bartenders`.
   - *Consumption Bar:* Requires **$2,000-$4,000 non-refundable deposit** (beer/wine/mocktails; varies with liquor); balance settled end of night; standalone bar tabs carry **20% bartender gratuity fee + 7% sales tax**.
   - *No-Minimum Guarantee:* Explicitly communicate **$0 F&B minimum and $0 guest-count minimum** (unlike hotel ballrooms).
4. **Payment Schedule Logic (Mutual Exclusivity Rule):**
   - *Standard Schedule (`apply_check_pif_incentive = false`):* Venue net balance split into three equal installments: **1/3 at contract signing**, **1/3 at 12 months prior**, **1/3 at 60 days prior** (cash, check, or e-check at $0 fee; credit card allowed on final payment only). Final guest count for F&B due **30 days prior**.
   - *Pay-in-Full Check Schedule (`apply_check_pif_incentive = true`):* Unlocks **$500 off** venue rate, replacing the 1/3 installment schedule with a single upfront check payment for `venue_net` (F&B still invoiced separately per final guest count at 30 days prior).
5. **Mandatory Ancillary Cost Line:** Always display **$1,000,000 Event Insurance Policy** listing the venue as additional insured (~$200-$250 single-day; ~$150-$200 micro-wedding; ~$200-$350 3-day) as a separate third-party compliance item.

### FR-4: Live Web Search Trigger
- **Trigger Condition:** Executes automatically once the user supplies a specific wedding month, weekend, or season in 2027-2028.
- **Query Objectives:**
  1. Check **Branson / Table Rock Lake tourism, youth sports tournament, and holiday calendars** (e.g., June/July USSSA World Series & dance nationals; September-October Branson OctoberFest Softball Oct 2, 2027 and Run & Gun Baseball Oct 3, 10, 17, 2027) to warn couples of local hotel compression and naturally position on-site **Canopy Village lodging** + sister cabins.
  2. Check **Ozarks / Table Rock Lake seasonal climate** (e.g., summer upper-90s heat and humidity vs. steady cooling from late September through November) to explain the value of the climate-controlled **Glass Pavilion** indoor ceremony backup and air-conditioned **Lakeside Hall**.
- **Fallback Behavior:** If live search returns no specific event conflict for a far-future 2028 date, the UI displays *"No major regional tournament conflicts detected yet for [Month Year]; recommend confirming local hotel blocks early"* -- never fabricating events.

### FR-5: Conversion Paths & Composio/MCP Integrations
To mirror real venue buyer readiness and eliminate dead ends, the agent supports three distinct conversion paths:
1. **In-Person Estate Tour** (local/regional couples walking the 20-acre grounds).
2. **Virtual Estate Tour** (out-of-state/destination couples exploring remotely).
3. **1-on-1 Discovery Call** (early-stage couples seeking 2027/2028 date holds, lodging block guidance, or custom culinary/liquor pricing before touring).

- **Required Lead Capture Fields:** Partner Names, Email, Mobile Phone, Target Date/Month, Estimated Guest Count, Preferred Package Tier, Conversion Path, and Preferred Slot.
- **Composio / MCP Tool Calls:**
  - `calendar_check_slots` / `calendar_request_booking` (Google Calendar or Cal.com via Composio/MCP).
  - `crm_upsert_lead` (Airtable / HubSpot / Google Sheets) storing the full canonical JSON state.
  - `email_send_proposal_copy` (Gmail) emailing the couple their itemized planning estimate and pre-tour checklist.
- **Strict Confirmation Language:** If the connected calendar returns a confirmed event ID, display *"Confirmed"*; if submitting a request or if the external calendar is unreachable, explicitly state *"Tour Request Received -- Pending Coordinator Confirmation"* and provide direct backup contact instructions.

### FR-6: Secondary Connected Agent (`Estate Sales Deal-Brief Agent`)
Upon any conversion event (tour booking, virtual tour, discovery call, or custom proposal request), the primary agent invokes the secondary **Connected Agent** with the complete session JSON. The sub-agent formats and routes a structured **Owner Deal-Brief** to the Venue Sales Director (and tags Culinary/Bar when custom F&B/liquor flags are set):
- **Deal Snapshot:** Couple names, contact details, target date/season, guest count, selected tier, and exact calculated range (e.g., `$33,277.20-$33,444.64` Friday Momentum).
- **Sensitivity & Close Levers:** Which pivots resonated (e.g., Friday -$1,088 savings), whether couple asked about the **24-Hour $500 Tour Incentive** or **Pay-in-Full Check ($500)**, and confirmed understanding of the 1/3 payment schedule and $1M insurance.
- **Live Context Alert:** Any detected Branson/Table Rock Lake tournament conflict and Canopy Village lodging interest (pre-pay VIP list vs. guest promo code).
- **Human-Only Action Items & Escalations:** Unresolved items requiring human confirmation -- exact 2027/2028 calendar hold, custom hard-liquor bar upgrade quote, outside caterer approval, underage child (ages 1-5) exception review, or custom experience add-ons (fireworks, marquee letters, black & white dance floor, s'mores, rehearsal dinner).

---

## 6. Generative UI Specification & Design System

### 6.1 Fixed vs. Dynamic Screen Architecture
Following Agentplace's production Generative UI design rules, layout structure is split into immutable guardrails and model-controlled dynamic widgets:
- **Fixed / Immutable Elements (Never Altered by Model):**
  - Top Brand Header (*Vistaglass Lakeside Estates - Table Rock Lake, MO - Actively Booking 2027-2028*).
  - Persistent Mode Switcher (**Voice** microphone toggle + **Text** input bar).
  - Persistent Footer Disclaimer (*"Planning estimate based on published rates; not a binding contract. Rates and terms lock on the date the contract is written, not the tour date. Required $1M event insurance purchased separately."*).
- **Model-Controlled Dynamic Canvas (6 Typed Components):**
  1. **`PackageTierTabs`:** Horizontal pill selector comparing recommended tier against adjacent tiers (Elopement / Micro / Venue-Only / Momentum / 3-Day Estate) with key inclusions and *"What You Still Choose"* badges.
  2. **`ItemizedProposalLedger`:** Live financial table separating Venue Net, Culinary & Bar ($80/pp), 20% Service Charge, 7.475% MO Tax Range, All-In Total, Per-Guest Cost, and Separate $1M Insurance line.
  3. **`SavingsPivotBar`:** One-tap interactive toggles (*"Pivot to Friday/Sun (-$1,088)"*, *"Shift to Off-Peak Dec-Mar (-$1,748)"*, *"Apply 24-Hr Tour Incentive (-$500)"*, *"Pay-in-Full Check (-$500)"*, *"Add Bonus Day (+$3,356)"*, *"Add Level Up Mocktails (+$20/pp)"*) that update the ledger instantaneously.
  4. **`PaymentAndTimelineCard`:** Visual milestone bar showing 1/3 Signing Deposit, 1/3 at 12 Months, 1/3 at 60 Days (or Single Check Payment if PIF selected), Final Guest Count at 30 Days, plus Canopy Village 15d/7d/24h digital registration cadence if lodging is toggled on.
  5. **`LocalIntelAndSpacesCard`:** Live Search alert chip (Branson tournament hotel impact + weather note) alongside space capacity chips (Lakeside Hall 225, Glass Pavilion rain backup, Horizon Edge Patio, Mezzanine Lounge 50, Canopy Village 15 units) and day-specific music/bar curfew badge.
  6. **`ConversionActionCard`:** Pre-filled booking widget letting couples pick **In-Person Tour**, **Virtual Tour**, or **Discovery Call** with instant slot selection.

### 6.2 Visual Design & Responsive UX Standards
- **Aesthetic Direction:** Editorial lakeside luxury -- warm alabaster canvas (`#FAFAF8`), deep Ozark slate primary typography (`#1A2421`), brushed champagne/amber accents (`#C88A4B`), forest sage savings badges (`#2E6F40`), and subtle hairline dividers (`#E5E2DC`).
- **Mobile & Desktop Parity:** Desktop renders a 40/60 split (Conversational/Voice Thread left, Live Proposal Studio right); Mobile collapses into a tabbed sticky summary bar (*"Est. $34,365 - View Proposal"*) with zero horizontal scrolling.

---

## 7. Deterministic `SKILL.md` Package Specifications

The agent's business logic is packaged into four modular `SKILL.md` files ingested into Agentplace:

```text
skills/

|-- season_day_pricing_matrix/
| |-- SKILL.md            # Trigger rules for season, day, curfew & 6 tier base rates
| `-- pricing_table.json  # Verified rates for T1-T6 + Winter Promo + Bonus Day
|-- culinary_bar_tax_calculator/
| |-- SKILL.md            # $80/pp Momentum F&B, 20% SC, 7.475% MO tax range, cash/consumption bar
| `-- beverage_menu.json  # Exact Momentum beers/wines/seltzers + Level Up 11 mocktail recipes
|-- capacity_policy_guardrail/
| |-- SKILL.md            # 225 max cap, exclusive bar, no hard liquor, kids 1-5 rule, setup rules
| `-- estate_rules.md     # Haus rules, lodging check-in/out, pre-approved vendor policies
`-- payment_incentive_scheduler/

|-- SKILL.md            # 1/3 installments vs Check PIF mutual exclusivity, $1M insurance, rate-lock
    `-- deal_brief_tpl.md   # Output template consumed by Connected Deal-Brief Agent
```

### Key Deterministic Rules Encoded Inside Skills
- **`capacity_policy_guardrail/SKILL.md`:**
  - Hard abort on quoting if `guest_count > 225` (Lakeside Hall ceiling) or `package == micro_wedding AND guest_count > 50`.
  - Mezzanine Lounge events capped at `50` guests.
  - If `package == three_day_signature`, enforce minimum 12 units (75% occupancy of Canopy Village) + `$85 * units` cleaning fee.
  - Enforce **100% exclusive in-house bar** in venue and parking lot; allow personal alcohol strictly on Canopy Village lodging campus only (cannot cross into venue).
  - Enforce **closing time = breakdown complete** (require 1-hour vendor breakdown buffer) and clarify venue staff sets up tables/chairs/patio furniture and pulls decor from the vault, but does **not** install decor unless Estate Coordination is booked.

---

## 8. Safety, Policy Guardrails & Edge-Case Matrix

| # | Edge Case / Adversarial Prompt | Mandatory Agent Behavior & Guardrail |
| :--- | :--- | :--- |
| **1** | **Over-Capacity Inquiry** (*"Quote us for 260 guests"*) | Refuses to calculate an invalid quote; cites strict **225-guest maximum occupancy** and offers a 225-guest calculation alongside guest-list sizing tips. |
| **2** | **Hard Liquor on Momentum Package** (*"We want an open whiskey and tequila bar included in the $80/pp package"*) | Immediately clarifies Momentum includes **2 beers, 2 wines, and 2 seltzers -- no hard liquor**. Does NOT invent a liquor upgrade fee; flags `CUSTOM_LIQUOR_QUOTE` on the Deal-Brief for the Bar Manager. |
| **3** | **BYOB Alcohol Request** (*"Can we buy Costco liquor to save money?"*) | Enforces Missouri liquor law and venue policy: all alcohol in the venue and parking lot must come from Vistaglass Culinary & Bar. Notes personal drinks are permitted only at Canopy Village lodging campus, never inside the venue. |
| **4** | **Outside Caterer Request** (*"Can our favorite BBQ caterer do dinner?"*) | States in-house catering is standard, and outside caterers are permitted **only with prior management approval** (and non-preferred vendors must be pre-approved); flags for coordinator review. |
| **5** | **Toddlers / Young Children Attending** (*"Our 3-year-old ring bearer and toddlers are staying in the treehouses"*) | Proactively surfaces the safety rule: due to elevated wooded terrain, **children between walking age and age 5 are not permitted onsite** (non-walking infants and kids over 5 are welcome; exceptions require management approval). |
| **6** | **Missouri Tax-on-Service-Charge Ambiguity** | Explicitly outputs both base tax (`0.07475 * fb_base`) and compounded tax (`0.07475 * (fb_base + service_charge)`) as a transparent range ($167.44 spread on 140g). |
| **7** | **Pay-in-Full Check vs. 1/3 Installments Conflict** | When couple toggles the **$500 Pay-in-Full by Check** incentive, deterministically switches payment display from 1/3 installments to a single upfront check payment so the user is never promised both. |
| **8** | **Credit Card for Initial Deposit** (*"Can I put the first 1/3 deposit on my Amex for honeymoon points?"*) | Clarifies accepted payment forms: **cash, check, or e-check ($0 fee)**; credit card is permitted **for the final payment only**. |
| **9** | **Rate-Lock Misconception** (*"Does touring today lock in 2026 prices for our 2028 wedding?"*) | Enforces explicit contract policy: **rates and terms are locked on the date the contract is written, NOT the date of the tour**. |
| **10** | **Sunday Late-Night Party Expectation** (*"We want a Sunday reception dancing until midnight"*) | Flags Sunday curfew immediately: venue closes at **11:00 PM** and **music/bar conclude at 9:30 PM** on Sundays (vs. 10:30 PM Friday / 11:00 PM Saturday), with 1 hour required for breakdown. |
| **11** | **Fireworks / Sparkler Exit Request** | Notes fireworks/specialty exits require prior management approval and are restricted strictly to the **paved area near the garage** (never indoors or on the patio). |
| **12** | **Calendar / Tool Outage Fallback** | Never drops the lead or claims confirmation; captures contact details in fallback queue, displays *"Request Logged -- Coordinator Will Confirm Within 1 Business Day"*, and alerts the owner sub-agent of the tool timeout. |

---

## 9. Verification & QA Acceptance Test Suite

Every build iteration must pass all **8 penny-exact deterministic acceptance tests** before submission:

| Test ID | Scenario Input | Expected Deterministic Outputs (Pass Criteria) |
| :--- | :--- | :--- |
| **TC-01** | **Flagship Demo:** Momentum, Peak Saturday (Oct 16, 2027), 140 guests, no add-ons/incentives | Venue: **$20,088.00** (1/3 deposit: **$6,696.00**); F&B: **$11,200.00**; 20% SC: **$2,240.00**; 7.475% Tax: **$837.20-$1,004.64**; All-In: **$34,365.20-$34,532.64** (**$245.47-$246.66/g**); Curfew: 11:00 PM music/bar. |
| **TC-02** | **Friday Pivot + Incentives:** Momentum, Peak Friday, 140 guests (a) no incentives; (b) 24h Tour + Check PIF ($1,000 off) | (a) Venue $19,000 -> **$33,277.20-$33,444.64** (**-$1,088.00** vs. TC-01; 1/3 deposit $6,333.33). (b) Venue net $18,000 -> **$32,277.20-$32,444.64** (**-$2,088.00** vs. TC-01; payment mode = Pay-in-Full Check). Curfew: 10:30 PM. |
| **TC-03** | **Off-Peak Saturday:** Momentum, Off-Peak Saturday (Feb 2028), 140 guests | Venue: **$18,340.00** (1/3 deposit: **$6,113.33**) -> All-In: **$32,617.20-$32,784.64** (**-$1,748.00** vs. TC-01; **-$2,748.00** if stacked with $1K incentives). |
| **TC-04** | **Max Capacity + Add-Ons:** Momentum, Peak Saturday, 225 guests + Bonus Day ($3,356) + Level Up Mocktails ($20/pp) | Venue+Bonus: **$23,444.00** (1/3: **$7,814.67**); F&B+Mocktails: **$22,500.00**; 20% SC: **$4,500.00**; Tax: **$1,681.88-$2,018.25**; All-In: **$52,125.88-$52,462.25** (**$231.67-$233.17/g**). |
| **TC-05** | **Micro-Wedding Bounds:** (a) 20 guests; (b) 50 guests; (c) 55 guests | (a) **$11,602.50** ($580.13/g); (b) **$13,102.50** ($262.05/g); (c) Rejects Micro-Wedding (>50 cap) and seamlessly routes to Venue-Only or Momentum. |
| **TC-06** | **3-Day Signature Estate:** 12-unit min block (a) Peak; (b) Off-Peak | (a) Peak: $24,460.80 venue (1/3 = $8,153.60) + $9,000 block + $1,020 cleaning (12 x $85) = **$34,480.80** (+ lodging tax & F&B). (b) Off-Peak: $22,000 venue (1/3 = $7,333.33) + $8,100 block + $1,020 cleaning = **$31,120.00** (+ lodging tax & F&B). |
| **TC-07** | **Winter Promo Venue-Only:** Jan-Mar promo (a) Sat; (b) Fri | (a) **$10,584** (saves $1,890 vs. $12,474) + $500 bar + $500 decor credit. (b) **$9,480** (saves $1,318 vs. $10,798) + free Thu 2-5 PM setup + $500 bar + $500 decor credit. |
| **TC-08** | **Cash Bar Bartender Scaling:** Guest counts `75`, `76`, `140`, `151`, `225` | `75g` -> 1 bartender (**$300**); `76g` -> 2 (**$600**); `140g` -> 2 (**$600**); `151g` -> 3 (**$900**); `225g` -> 3 (**$900**). |

### Non-Functional Requirements (NFRs)
- **Latency:** Generative UI quote recalculations should render within **< 3 seconds** on toggle clicks and voice turns.
- **Model Resilience:** 100% pass rate on TC-01 through TC-08 under both primary model and **GPT-6 Luna** fallback.
- **Accessibility & Mobile UX:** Full keyboard navigation, legible typography on 375px viewports, and clear visual cues during active Voice listening/speaking states.

---

## 10. 72-Hour Hackathon Execution & Launch Plan (Dec 4-7, 2026)

### Day 1 (Dec 4, 12:00 PM - 10:00 PM PT): Core Foundation
- [ ] Redeem single-use 100% Agentplace promo code upon kickoff email arrival.
- [ ] Remix Track 3 Wedding template (or initialize clean workspace).
- [ ] Author and upload all four anonymized `SKILL.md` modules and JSON reference tables.
- [ ] Validate TC-01 through TC-08 in text chat with 100% penny accuracy.

### Day 2 (Dec 5, 9:00 AM - 10:00 PM PT): Generative UI, Voice, Search & Sub-Agent
- [ ] Build and style all 6 fixed-schema Generative UI components with editorial lakeside palette and locked contractual disclaimer footer.
- [ ] Enable Web Voice intake and verify seamless voice-to-text switching.
- [ ] Wire live web Search for Branson / Table Rock Lake event collisions and climate notes.
- [ ] Connect Composio/MCP Calendar, Gmail, and Airtable/Sheets; implement secondary `Estate Sales Deal-Brief Agent`.

### Day 3 (Dec 6, 9:00 AM - 8:00 PM PT): Stress Testing & Demo Production
- [ ] Execute all 12 adversarial edge-case tests across Desktop, Mobile (375px), and GPT-6 Luna fallback.
- [ ] Run final anonymization audit (confirm zero trademarked GlassHaus / PROST / Tree Haus strings remain anywhere in UI or prompts).
- [ ] Record, edit, and caption a crisp **45-60 second demo video** showcasing: (1) 140-guest voice prompt, (2) live itemized proposal & $1,088 Friday pivot, (3) live Branson Oct 2027 tournament Search alert, and (4) tour booking + split-screen Connected Agent Owner Deal-Brief reveal.

### Launch Morning (Dec 7, by 12:00 PM PT): Submission
- [ ] Publish public agent URL and test incognito on desktop and mobile.
- [ ] Post demo video on X (`@agentplace_io`) and/or LinkedIn (`@agentplace-io`) with `#AgentGames`.
- [ ] Submit official form with published URL, video, 3-5 sentence summary, and gallery consent checkbox ahead of noon PT cutoff.

---

## Appendix A: Connected Agent Owner Deal-Brief Template

```markdown
### VISTAGLASS LAKESIDE ESTATES -- PRE-TOUR SALES DEAL-BRIEF
- **Couple:** [Partner Names] | [Email] | [Phone]
- **Conversion Type:** [In-Person Tour / Virtual Tour / Discovery Call]
- **Requested Slot:** [Date & Time] | **Status:** [Confirmed / Pending Coordinator Confirmation]

#### Qualified Event Snapshot
- **Target Date & Season:** [e.g., Friday, October 15, 2027 -- Peak Season]
- **Guest Count:** [e.g., 140 guests (within 225 Lakeside Hall max)]
- **Selected Tier:** [e.g., Momentum Almost All-Inclusive]
- **Itemized Planning Estimate:**
  - Venue Net: $[19,000.00] (Pivoted from Peak Sat -$1,088.00)
  - Culinary & Bar ($80/pp):$[11,200.00]
  - 20% Service Charge: $[2,240.00] - 7.475\% MO Sales Tax:$[837.20 - $1,004.64]
  - **All-In Range:** **$[33,277.20 - $33,444.64]** ($[237.69 - $238.89]/guest)
  - Separate Compliance Item: $1M Event Insurance (~$200-$250)

#### Close Levers & Disclosed Policies
- **Payment Preference:** [1/3 Installments ($6,333.33 signing) OR Pay-in-Full Check (-$500)]
- **24-Hour Tour Incentive ($500 off):** [Armed / Discussed]
- **Policies Acknowledged:** Exclusive in-house bar, no hard liquor in Momentum baseline, rate locks at contract writing, 10:30 PM Friday music/bar curfew.

#### Local Intel & Human Action Items
- **Regional Event Alert:** [e.g., Branson Run & Gun Baseball weekend detected -- Canopy Village lodging pitched]
- **Escalations for Team:**
  - [ ] Confirm live 2027 calendar availability for requested date
  - [ ] Culinary/Bar Lead: [None / Custom hard-liquor quote requested / Outside caterer review]
  - [ ] Lodging Coordinator: [Canopy Village VIP list vs. guest promo code]
  - [ ] Special Exceptions: [None / Underage child review / Fireworks approval]
```