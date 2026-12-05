import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type {
  PackageDefinition,
  QuoteRequest,
  QuoteResult,
} from "@vistaglass/domain";
import { ApiError, fetchCatalog, fetchQuote, type CatalogResponse } from "../api.js";
import { ArrowIcon } from "../components/Brand.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { SiteHeader } from "../components/SiteHeader.js";
import { formatDate, formatDateShort, formatMoney, formatMoneyRange } from "../format.js";
import { parseProposalQuery, tourHref } from "../query.js";

const FLAGSHIP: QuoteRequest = {
  packageId: "momentum",
  eventDate: "2027-10-16",
  guestCount: 140,
};

const MAX_CAPACITY = 225;

function alternativeDate(iso: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  const weekday = date.getUTCDay();
  if (weekday === 6) date.setUTCDate(date.getUTCDate() - 1);
  else if (weekday === 5) date.setUTCDate(date.getUTCDate() + 1);
  else if (weekday === 0) date.setUTCDate(date.getUTCDate() + 6);
  else date.setUTCDate(date.getUTCDate() + (6 - weekday));
  return date.toISOString().slice(0, 10);
}

function packageFor(
  catalog: CatalogResponse | null,
  id: QuoteRequest["packageId"],
): PackageDefinition | undefined {
  return catalog?.packages.find((pkg) => pkg.id === id);
}

function quoteText(quote: QuoteResult): string {
  const lines = quote.lines.map((line) => {
    const amount =
      line.amountCents !== undefined
        ? ` — ${formatMoney(line.amountCents)}`
        : line.lowCents !== undefined && line.highCents !== undefined
          ? ` — ${formatMoneyRange(line.lowCents, line.highCents)}`
          : "";
    return `${line.label}${amount}`;
  });
  return [
    "Vistaglass Lakeside Estates — planning estimate",
    `${quote.packageName}`,
    `${formatDate(quote.eventDate)} · ${quote.guestCount} guests`,
    "",
    ...lines,
    "",
    `All-in estimate: ${formatMoneyRange(quote.totalLowCents, quote.totalHighCents)}`,
    `Per guest: ${formatMoneyRange(quote.perGuestLowCents, quote.perGuestHighCents)}`,
    "",
    "Planning estimate only; not a binding contract. Rates lock when a contract is written. $1M event insurance is separate.",
    `Pricing version: ${quote.pricingVersion}`,
  ].join("\n");
}

function offPeakDate(iso: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const source = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(source.getTime())) return null;
  const base = new Date("2028-02-12T00:00:00Z");
  const shift = source.getUTCDay() - base.getUTCDay();
  base.setUTCDate(base.getUTCDate() + shift);
  return base.toISOString().slice(0, 10);
}

export function ProposalPage() {
  const location = useLocation();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [form, setForm] = useState<QuoteRequest>(FLAGSHIP);
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [comparison, setComparison] = useState<QuoteResult | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  const selectedPackage = packageFor(catalog, form.packageId);
  const capabilities = selectedPackage?.capabilities;
  const guestMax =
    form.packageId === "micro_wedding" ? 50 : (catalog?.maxEventCapacity ?? MAX_CAPACITY);
  const formKey = JSON.stringify(form);

  useEffect(() => {
    const seed = parseProposalQuery(location.search);
    if (seed) setForm((current) => ({ ...current, ...seed }));
  }, [location.search]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCatalog(controller.signal)
      .then(setCatalog)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setCatalogError(
          error instanceof Error ? error.message : "The estate catalogue could not be loaded.",
        );
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setQuoteError(null);

      const primary = fetchQuote(form, controller.signal)
        .then((result) => {
          if (controller.signal.aborted) return;
          setQuote(result);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          if (error instanceof DOMException && error.name === "AbortError") return;
          setQuote(null);
          setComparison(null);
          setQuoteError(
            error instanceof ApiError
              ? error.message
              : "The proposal service could not calculate that revision.",
          );
          return;
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });

      const compareDate = alternativeDate(form.eventDate);
      const comparisonPromise =
        capabilities?.dayRates && compareDate && compareDate !== form.eventDate
          ? fetchQuote({ ...form, eventDate: compareDate }, controller.signal)
              .then((result) => {
                if (!controller.signal.aborted) setComparison(result);
              })
              .catch(() => {
                if (!controller.signal.aborted) setComparison(null);
              })
          : Promise.resolve(setComparison(null));

      void Promise.allSettled([primary, comparisonPromise]);
    }, 140);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [formKey, capabilities?.dayRates]);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const dinnerNote = useMemo(() => {
    if (!selectedPackage) return "";
    return selectedPackage.description;
  }, [selectedPackage]);

  function update<Key extends keyof QuoteRequest>(key: Key, value: QuoteRequest[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function changePackage(packageId: QuoteRequest["packageId"]) {
    const nextPackage = packageFor(catalog, packageId);
    setForm((current) => ({
      ...current,
      packageId,
      mocktailUpgrade: nextPackage?.capabilities.mocktailUpgrade
        ? current.mocktailUpgrade
        : false,
      bonusDay: nextPackage?.capabilities.bonusDay ? current.bonusDay : false,
      tourIncentive: nextPackage?.capabilities.incentives ? current.tourIncentive : false,
      payInFullCheck: nextPackage?.capabilities.incentives ? current.payInFullCheck : false,
      lodgingUnits: nextPackage?.capabilities.lodgingUnits ? (current.lodgingUnits ?? 12) : undefined,
      barPlan: nextPackage?.capabilities.barPlan ? (current.barPlan ?? "none") : "none",
    }));
  }

  function resetProposal() {
    setForm(FLAGSHIP);
    setCopied(false);
  }

  async function copyEstimate() {
    if (!quote) return;
    try {
      await navigator.clipboard.writeText(quoteText(quote));
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  function scrollToLedger() {
    document.getElementById("proposal-ledger")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const comparisonDifference =
    quote && comparison ? quote.totalLowCents - comparison.totalLowCents : 0;
  const offPeak =
    quote && quote.season === "peak" && quote.dayBand !== "monday_thursday"
      ? offPeakDate(form.eventDate)
      : null;
  const canPivotSeason = Boolean(
    offPeak && (capabilities?.dayRates || form.packageId === "three_day_signature"),
  );

  return (
    <>
      <SiteHeader context="proposal" />
      <main id="main" className="studio-page">
        <section className="studio-intro" aria-labelledby="studio-title">
          <div>
            <p className="eyebrow">The proposal studio</p>
            <h1 id="studio-title">
              A considered estimate,
              <br />
              <em>in real time.</em>
            </h1>
          </div>
          <div className="studio-intro__aside">
            <p>
              Revise the package, date or guest count and the estate proposal recalculates against
              published rates. Every figure comes from the deterministic pricing core.
            </p>
            <span className="studio-intro__version">
              {catalog ? `Pricing ${catalog.pricingVersion}` : "Connecting to pricing core…"}
            </span>
          </div>
        </section>

        <div className="studio-shell">
          <aside className="controls" aria-label="Proposal inputs">
            <div className="controls__inner">
              <div className="controls__heading">
                <span>Proposal inputs</span>
                <button type="button" className="text-button" onClick={resetProposal}>
                  Reset flagship
                </button>
              </div>

              <fieldset className="control-group">
                <legend>Package</legend>
                <div className="package-list" role="radiogroup" aria-label="Wedding package">
                  {(catalog?.packages ?? []).map((pkg) => (
                    <label
                      className={`package-option ${
                        form.packageId === pkg.id ? "package-option--active" : ""
                      }`}
                      key={pkg.id}
                    >
                      <input
                        type="radio"
                        name="package"
                        value={pkg.id}
                        checked={form.packageId === pkg.id}
                        onChange={() => changePackage(pkg.id)}
                      />
                      <span className="package-option__tier">{pkg.tier}</span>
                      <span className="package-option__copy">
                        <span className="package-option__name">{pkg.shortName}</span>
                        <span className="package-option__price">{pkg.pricingSummary}</span>
                      </span>
                      <span className="package-option__dot" aria-hidden="true" />
                    </label>
                  ))}
                  {!catalog && !catalogError && (
                    <div className="package-list__loading" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
                {catalogError && <p className="field-error">{catalogError}</p>}
              </fieldset>

              <div className="field-pair">
                <label className="field">
                  <span>Event date</span>
                  <input
                    type="date"
                    value={form.eventDate}
                    min="2026-01-01"
                    max="2028-12-31"
                    onChange={(event) => update("eventDate", event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Guests</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={guestMax}
                    value={form.guestCount}
                    onChange={(event) =>
                      update(
                        "guestCount",
                        Math.max(1, Math.min(guestMax, Number(event.target.value) || 1)),
                      )
                    }
                    data-testid="guest-count"
                  />
                </label>
              </div>

              <label className="range-field">
                <span className="range-field__label">
                  <span>Guest count</span>
                  <strong>{form.guestCount}</strong>
                </span>
                <input
                  type="range"
                  min={1}
                  max={guestMax}
                  value={form.guestCount}
                  aria-label="Guest count slider"
                  onChange={(event) => update("guestCount", Number(event.target.value))}
                />
                <span className="range-field__bounds" aria-hidden="true">
                  <span>1</span>
                  <span>{guestMax}</span>
                </span>
              </label>

              {capabilities?.bonusDay && (
                <div className="control-group">
                  <span className="control-label">Optional day</span>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(form.bonusDay)}
                      onChange={(event) => update("bonusDay", event.target.checked)}
                    />
                    <span className="toggle__copy">
                      <span>Add a Bonus Day</span>
                      <em>+$3,356</em>
                    </span>
                  </label>
                </div>
              )}

              {capabilities?.mocktailUpgrade && (
                <div className="control-group">
                  <span className="control-label">Culinary</span>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(form.mocktailUpgrade)}
                      onChange={(event) => update("mocktailUpgrade", event.target.checked)}
                    />
                    <span className="toggle__copy">
                      <span>Level Up mocktails</span>
                      <em>+$20 per guest</em>
                    </span>
                  </label>
                </div>
              )}

              {capabilities?.barPlan && (
                <label className="field">
                  <span>Bar arrangement</span>
                  <select
                    value={form.barPlan ?? "none"}
                    onChange={(event) =>
                      update("barPlan", event.target.value as QuoteRequest["barPlan"])
                    }
                  >
                    <option value="none">Not selected</option>
                    <option value="cash">Cash bar · staff only</option>
                    <option value="consumption">Consumption bar · deposit</option>
                  </select>
                </label>
              )}

              {capabilities?.lodgingUnits && (
                <label className="range-field">
                  <span className="range-field__label">
                    <span>Canopy Village units</span>
                    <strong>{form.lodgingUnits ?? 12}</strong>
                  </span>
                  <input
                    type="range"
                    min={12}
                    max={15}
                    value={form.lodgingUnits ?? 12}
                    onChange={(event) => update("lodgingUnits", Number(event.target.value))}
                  />
                  <span className="range-field__bounds" aria-hidden="true">
                    <span>12 min</span>
                    <span>15</span>
                  </span>
                </label>
              )}

              {capabilities?.incentives && (
                <div className="control-group">
                  <span className="control-label">Conditional incentives</span>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(form.tourIncentive)}
                      onChange={(event) => update("tourIncentive", event.target.checked)}
                    />
                    <span className="toggle__copy">
                      <span>24-hour tour incentive</span>
                      <em>−$500</em>
                    </span>
                  </label>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(form.payInFullCheck)}
                      onChange={(event) => update("payInFullCheck", event.target.checked)}
                    />
                    <span className="toggle__copy">
                      <span>Pay in full by check</span>
                      <em>−$500</em>
                    </span>
                  </label>
                </div>
              )}

              {selectedPackage && (
                <div className="inclusions">
                  <span className="control-label">Included in {selectedPackage.shortName}</span>
                  <ul>
                    {selectedPackage.inclusions.slice(0, 4).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p>{selectedPackage.capacityNote}</p>
                </div>
              )}
            </div>
          </aside>

          <section className="proposal" aria-label="Live estate proposal">
            <div className="quote-sheet" id="proposal-ledger">
              <div className="quote-sheet__head">
                <div>
                  <p className="eyebrow">Live proposal</p>
                  <h2 data-testid="quote-package">
                    {quote?.packageName ?? selectedPackage?.name ?? "Preparing proposal"}
                  </h2>
                  <p className="quote-sheet__date">
                    {formatDate(form.eventDate)} · {form.guestCount} guests
                  </p>
                </div>
                <div className="quote-sheet__badges">
                  {quote && <span className="badge">{quote.seasonLabel}</span>}
                  {loading && <span className="badge badge--pulse">Updating</span>}
                </div>
              </div>

              {dinnerNote && <p className="quote-sheet__description">{dinnerNote}</p>}

              {quoteError && (
                <div className="notice notice--error" role="alert">
                  <strong>That revision needs a different input.</strong>
                  <p>{quoteError}</p>
                  {form.packageId === "winter_promo_venue_only" && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => update("eventDate", "2027-01-16")}
                    >
                      Try a published January date
                    </button>
                  )}
                </div>
              )}

              {!quote && !quoteError && (
                <div className="ledger-skeleton" aria-label="Calculating proposal">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              )}

              {quote && (
                <div aria-live="polite" aria-atomic="false">
                  <div className="quote-meta">
                    <div>
                      <span>Day</span>
                      <strong>{quote.dayOfWeek}</strong>
                    </div>
                    <div>
                      <span>Venue close</span>
                      <strong>{quote.curfew.venueClose}</strong>
                    </div>
                    <div>
                      <span>Music &amp; bar</span>
                      <strong>{quote.curfew.musicAndBarEnd}</strong>
                    </div>
                  </div>

                  <div className="savings-bar" aria-label="Ways to shape the estimate">
                    <div className="savings-bar__head">
                      <span>Shape the estimate</span>
                      <small>Published pivots, applied live</small>
                    </div>
                    <div className="savings-bar__actions">
                      {comparison && comparisonDifference !== 0 && (
                        <button
                          type="button"
                          className="savings-chip"
                          onClick={() => update("eventDate", comparison.eventDate)}
                        >
                          <span>{comparison.dayOfWeek}</span>
                          <strong>
                            {comparisonDifference > 0 ? "−" : "+"}
                            {formatMoney(Math.abs(comparisonDifference))}
                          </strong>
                          <small>{formatDateShort(comparison.eventDate)}</small>
                        </button>
                      )}
                      {canPivotSeason && offPeak && (
                        <button
                          type="button"
                          className="savings-chip"
                          onClick={() => update("eventDate", offPeak)}
                        >
                          <span>Off-peak</span>
                          <strong>Try a winter date</strong>
                          <small>{formatDateShort(offPeak)}</small>
                        </button>
                      )}
                      {capabilities?.incentives && (
                        <button
                          type="button"
                          className={`savings-chip ${form.tourIncentive ? "savings-chip--active" : ""}`}
                          aria-pressed={Boolean(form.tourIncentive)}
                          onClick={() => update("tourIncentive", !form.tourIncentive)}
                        >
                          <span>24-hour tour</span>
                          <strong>−$500</strong>
                          <small>{form.tourIncentive ? "Applied" : "Apply"}</small>
                        </button>
                      )}
                      {capabilities?.incentives && (
                        <button
                          type="button"
                          className={`savings-chip ${
                            form.payInFullCheck ? "savings-chip--active" : ""
                          }`}
                          aria-pressed={Boolean(form.payInFullCheck)}
                          onClick={() => update("payInFullCheck", !form.payInFullCheck)}
                        >
                          <span>Pay in full</span>
                          <strong>−$500</strong>
                          <small>{form.payInFullCheck ? "Applied" : "By check"}</small>
                        </button>
                      )}
                      {capabilities?.bonusDay && (
                        <button
                          type="button"
                          className={`savings-chip ${form.bonusDay ? "savings-chip--active" : ""}`}
                          aria-pressed={Boolean(form.bonusDay)}
                          onClick={() => update("bonusDay", !form.bonusDay)}
                        >
                          <span>Bonus Day</span>
                          <strong>+$3,356</strong>
                          <small>{form.bonusDay ? "Added" : "Add"}</small>
                        </button>
                      )}
                      {capabilities?.mocktailUpgrade && (
                        <button
                          type="button"
                          className={`savings-chip ${
                            form.mocktailUpgrade ? "savings-chip--active" : ""
                          }`}
                          aria-pressed={Boolean(form.mocktailUpgrade)}
                          onClick={() => update("mocktailUpgrade", !form.mocktailUpgrade)}
                        >
                          <span>Mocktails</span>
                          <strong>+$20 / guest</strong>
                          <small>{form.mocktailUpgrade ? "Added" : "Level up"}</small>
                        </button>
                      )}
                    </div>
                  </div>

                  {quote.disclosures.filter((item) => item.severity === "attention").length > 0 && (
                    <div className="notice">
                      {quote.disclosures
                        .filter((item) => item.severity === "attention")
                        .map((item) => (
                          <p key={item.code}>{item.message}</p>
                        ))}
                    </div>
                  )}

                  <div className="ledger" role="table" aria-label="Itemised proposal">
                    {quote.lines.map((line) => (
                      <div
                        className={`ledger__row ${
                          line.tone === "credit" ? "ledger__row--credit" : ""
                        } ${line.tone === "muted" ? "ledger__row--muted" : ""}`}
                        key={line.id}
                        role="row"
                      >
                        <div className="ledger__label" role="cell">
                          <span>{line.label}</span>
                          {line.note && <small>{line.note}</small>}
                        </div>
                        <div className="ledger__amount" role="cell">
                          {line.amountCents !== undefined &&
                            formatMoney(line.amountCents)}
                          {line.amountCents === undefined &&
                            line.lowCents !== undefined &&
                            line.highCents !== undefined &&
                            formatMoneyRange(line.lowCents, line.highCents)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="quote-total">
                    <div>
                      <span>
                        {quote.isStartingAt ? "Starting estimate" : "All-in planning estimate"}
                      </span>
                      <strong data-testid="proposal-total">
                        {quote.isStartingAt ? "From " : ""}
                        {formatMoneyRange(quote.totalLowCents, quote.totalHighCents)}
                      </strong>
                      <small>
                        {formatMoneyRange(quote.perGuestLowCents, quote.perGuestHighCents)} per
                        guest · {quote.isFullyPriced ? "published components" : "before separate costs"}
                      </small>
                    </div>
                    <span className="quote-total__seal" aria-hidden="true">
                      V
                    </span>
                  </div>

                  {comparison && comparison.eventDate !== quote.eventDate && (
                    <div className="comparison">
                      <div>
                        <p className="eyebrow">Day-rate check</p>
                        <h3>
                          {comparison.dayOfWeek}, {formatDateShort(comparison.eventDate)}
                        </h3>
                        <p>
                          {formatMoneyRange(comparison.totalLowCents, comparison.totalHighCents)}
                          {comparisonDifference !== 0 && (
                            <span className={comparisonDifference > 0 ? "saving" : "premium"}>
                              {comparisonDifference > 0
                                ? `${formatMoney(comparisonDifference)} less`
                                : `${formatMoney(Math.abs(comparisonDifference))} more`}
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => update("eventDate", comparison.eventDate)}
                      >
                        Use {comparison.dayOfWeek}
                      </button>
                    </div>
                  )}

                  <div className="payment">
                    <div className="payment__head">
                      <h3>Payment schedule</h3>
                      <span>{quote.paymentPlan.label}</span>
                    </div>
                    {quote.paymentPlan.installments.length > 0 ? (
                      <ol className="timeline">
                        {quote.paymentPlan.installments.map((installment) => (
                          <li key={`${installment.label}-${installment.due}`}>
                            <span className="timeline__dot" aria-hidden="true" />
                            <span className="timeline__label">
                              {installment.label}
                              <small>{installment.due}</small>
                            </span>
                            <strong>{formatMoney(installment.amountCents)}</strong>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="payment__empty">
                        The estate confirms the payment rhythm with this package.
                      </p>
                    )}
                    {quote.paymentPlan.note && (
                      <p className="payment__note">{quote.paymentPlan.note}</p>
                    )}
                  </div>

                  <details className="terms">
                    <summary>Terms and disclosures</summary>
                    <ul>
                      {quote.disclosures.map((item) => (
                        <li key={item.code}>{item.message}</li>
                      ))}
                    </ul>
                    <p className="terms__version">Pricing version · {quote.pricingVersion}</p>
                  </details>

                  <div className="quote-actions">
                    <button type="button" className="button button--dark" onClick={copyEstimate}>
                      {copied ? "Estimate copied" : "Copy estimate"}
                      <ArrowIcon />
                    </button>
                    <Link className="text-link" to="/">
                      Return to the estate
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="handoff">
              <div>
                <p className="eyebrow">The next step</p>
                <h2>A private tour, when the estimate feels right.</h2>
              </div>
              <div className="handoff__body">
                <p>
                  Prepare the questions and the visit brief now. Live availability, tour confirmation
                  and booking consent remain with the estate — the proposal above is ready to carry
                  into that conversation without recalculating a figure.
                </p>
                <div className="handoff__actions">
                  <Link
                    className="button button--dark"
                    to={tourHref(form.packageId, {
                      date: form.eventDate,
                      guests: form.guestCount,
                    })}
                  >
                    Prepare a private visit
                    <ArrowIcon />
                  </Link>
                  <Link className="text-link" to="/packages">
                    Compare all six packages
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {quote && (
        <div className="mobile-summary">
          <div>
            <span>Estimate</span>
            <strong>{formatMoneyRange(quote.totalLowCents, quote.totalHighCents)}</strong>
          </div>
          <button type="button" className="button button--dark" onClick={scrollToLedger}>
            View proposal
          </button>
        </div>
      )}

      <SiteFooter />
    </>
  );
}
