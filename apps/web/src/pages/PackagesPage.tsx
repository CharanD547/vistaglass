import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { PackageDefinition, PackageId } from "@vistaglass/domain";
import { fetchCatalog, type CatalogResponse } from "../api.js";
import { ArrowIcon } from "../components/Brand.js";
import { EstateImage } from "../components/EstateImage.js";
import { SiteFooter } from "../components/SiteFooter.js";
import { SiteHeader } from "../components/SiteHeader.js";
import { proposalHref } from "../query.js";

const PACKAGE_IMAGES: Record<PackageId, { image: string; alt: string }> = {
  elopement: {
    image: "glass-chapel-evening",
    alt: "Glass chapel at evening, illuminated by warm uplighting beneath a twilight sky.",
  },
  micro_wedding: {
    image: "glass-chapel",
    alt: "Glass chapel interior with floor-to-ceiling glass walls, wooden pews and warm ambient light.",
  },
  venue_only: {
    image: "lakeside-reception",
    alt: "Lakeside reception hall with long wooden tables, crystal glassware and lake-facing windows at golden hour.",
  },
  winter_promo_venue_only: {
    image: "glass-chapel-evening",
    alt: "Glass chapel at evening, illuminated by warm uplighting beneath a twilight sky.",
  },
  momentum: {
    image: "estate-hero",
    alt: "Vistaglass estate at dusk with a glowing glass pavilion, landscaped path and lake.",
  },
  three_day_signature: {
    image: "woodland-treehouse",
    alt: "Elevated woodland treehouse of glass and wood among pine trees with a distant lake view.",
  },
};

const COMPARE_ROWS = [
  ["tier", "Tier"],
  ["purpose", "Best for"],
  ["capacity", "Capacity"],
  ["pricing", "Published pricing"],
  ["dayRates", "Day rates"],
  ["incentives", "Incentives"],
  ["lodging", "Lodging"],
  ["included", "Included"],
  ["separate", "Separate or confirm"],
] as const;

function compareValue(pkg: PackageDefinition, key: string): string {
  switch (key) {
    case "tier":
      return pkg.tier;
    case "purpose":
      return pkg.eyebrow;
    case "capacity":
      return pkg.capacityNote;
    case "pricing":
      return pkg.pricingSummary;
    case "dayRates":
      return pkg.capabilities.dayRates ? "Published day bands" : "Confirmed with the estate";
    case "incentives":
      return pkg.capabilities.incentives ? "Conditional incentives available" : "Not applicable";
    case "lodging":
      return pkg.capabilities.lodgingUnits ? "12–15 Canopy Village units" : "Optional or separate";
    case "included":
      return pkg.inclusions.slice(0, 3).join(" · ");
    case "separate":
      return pkg.boundaries[0] ?? "Confirmed with the estate";
    default:
      return "";
  }
}

export function PackagesPage() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PackageId[]>(["momentum", "venue_only"]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCatalog(controller.signal)
      .then(setCatalog)
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError("The package catalogue could not be loaded.");
      });
    return () => controller.abort();
  }, []);

  const packages = catalog?.packages ?? [];
  const compared = packages.filter((pkg) => selected.includes(pkg.id));

  function toggleCompare(packageId: PackageId) {
    setSelected((current) => {
      if (current.includes(packageId)) return current.filter((id) => id !== packageId);
      if (current.length >= 3) return current;
      return [...current, packageId];
    });
  }

  return (
    <>
      <SiteHeader />
      <main id="main" className="subpage">
        <section className="page-hero page-hero--packages" aria-labelledby="packages-title">
          <div className="page-hero__media" aria-hidden="true">
            <EstateImage
              name="wedding-table"
              alt=""
              width={1536}
              height={1024}
              priority
              sizes="100vw"
            />
            <div className="page-hero__shade" />
          </div>
          <div className="page-hero__content">
            <p className="eyebrow eyebrow--light">Six published ways to gather</p>
            <h1 id="packages-title">
              The right package
              <br />
              <em>is a point of view.</em>
            </h1>
            <p className="page-hero__lede">
              From a two-person lakefront ceremony to a full weekend buyout. Every package below is
              priced by the same deterministic core, with the same visible exclusions.
            </p>
          </div>
          <div className="page-hero__foot">
            <span>225 guest maximum</span>
            <span>Micro cap: 50</span>
            <span>Canopy Village: 15 residences</span>
          </div>
        </section>

        <section className="packages-intro" aria-labelledby="packages-intro-title">
          <div>
            <p className="eyebrow">Start with the shape of the day</p>
            <h2 id="packages-intro-title">
              Compare what is included.
              <br />
              <em>Then compare what is not.</em>
            </h2>
          </div>
          <p>
            Select up to three packages to compare side by side. Published prices are starting points
            for the named day band; the proposal studio resolves your date, guest count and add-ons
            against the live pricing core.
          </p>
        </section>

        {error && (
          <div className="page-shell">
            <div className="notice notice--error" role="alert">
              <strong>The catalogue is unavailable.</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        <section className="packages-grid page-shell" aria-label="Published wedding packages">
          {packages.map((pkg) => {
            const image = PACKAGE_IMAGES[pkg.id];
            const isSelected = selected.includes(pkg.id);
            const atLimit = selected.length >= 3 && !isSelected;
            return (
              <article className={`package-card ${isSelected ? "package-card--selected" : ""}`} key={pkg.id}>
                <div className="package-card__media">
                  <EstateImage
                    name={image.image}
                    alt={image.alt}
                    width={pkg.id === "venue_only" || pkg.id === "momentum" ? 1536 : 1672}
                    height={pkg.id === "venue_only" || pkg.id === "momentum" ? 1024 : 941}
                    sizes="(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 33vw"
                  />
                  <span className="package-card__tier">{pkg.tier}</span>
                </div>
                <div className="package-card__body">
                  <div className="package-card__head">
                    <div>
                      <p className="package-card__eyebrow">{pkg.eyebrow}</p>
                      <h2>{pkg.name}</h2>
                    </div>
                    <p className="package-card__capacity">{pkg.capacityNote}</p>
                  </div>
                  <p className="package-card__price">{pkg.pricingSummary}</p>
                  <p className="package-card__description">{pkg.description}</p>
                  <ul className="package-card__inclusions">
                    {pkg.inclusions.slice(0, 3).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="package-card__boundary">{pkg.boundaries[0]}</p>
                  <label className={`compare-toggle ${atLimit ? "compare-toggle--disabled" : ""}`}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={atLimit}
                      onChange={() => toggleCompare(pkg.id)}
                    />
                    <span>{isSelected ? "Selected to compare" : "Add to compare"}</span>
                  </label>
                  <div className="package-card__actions">
                    <Link className="button button--dark" to={proposalHref(pkg.id)}>
                      Build this proposal
                      <ArrowIcon />
                    </Link>
                    <Link className="text-link" to="/tour">
                      Plan a visit
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          {!catalog && !error && (
            <div className="package-card package-card--skeleton" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </section>

        <section className="compare-section" aria-labelledby="compare-title">
          <div className="page-shell">
            <div className="compare-heading">
              <div>
                <p className="eyebrow">Side by side</p>
                <h2 id="compare-title">The differences, plainly.</h2>
              </div>
              <p>
                {compared.length === 0
                  ? "Choose up to three packages above to build a comparison."
                  : `${compared.length} of 3 selected. Published summaries, not a final quote.`}
              </p>
            </div>

            {compared.length > 0 ? (
              <div className="compare-table-wrap" tabIndex={0} role="region" aria-label="Package comparison table">
                <table className="compare-table">
                  <caption className="sr-only">Comparison of selected Vistaglass packages</caption>
                  <thead>
                    <tr>
                      <th scope="col">Detail</th>
                      {compared.map((pkg) => (
                        <th scope="col" key={pkg.id}>
                          <span>{pkg.tier}</span>
                          {pkg.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARE_ROWS.map(([key, label]) => (
                      <tr key={key}>
                        <th scope="row">{label}</th>
                        {compared.map((pkg) => (
                          <td key={pkg.id}>{compareValue(pkg, key)}</td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th scope="row">Proposal</th>
                      {compared.map((pkg) => (
                        <td key={pkg.id}>
                          <Link className="text-link" to={proposalHref(pkg.id)}>
                            Open
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="compare-empty">No packages selected yet.</p>
            )}

            <div className="compare-actions">
              <Link className="button button--dark" to="/proposal">
                Open the proposal studio
                <ArrowIcon />
              </Link>
              <Link className="text-link" to="/#concierge">
                Ask the concierge for a recommendation
              </Link>
            </div>
          </div>
        </section>

        <section className="packages-closing page-shell" aria-labelledby="packages-closing-title">
          <p className="eyebrow">A note on numbers</p>
          <h2 id="packages-closing-title">
            The package is the beginning.
            <br />
            <em>The date makes it real.</em>
          </h2>
          <p>
            Published pricing is deliberately transparent. A Saturday in peak season is not priced
            like a Friday in February, and a venue-only contract does not pretend to include
            catering. The proposal studio resolves the difference.
          </p>
          <Link className="button button--light" to="/proposal">
            Build a dated proposal
            <ArrowIcon />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
