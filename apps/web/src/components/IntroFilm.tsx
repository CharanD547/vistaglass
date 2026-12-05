import { useCallback, useEffect, useRef, useState } from "react";

/*
 * The Vistaglass opening film: a ~10s, five-beat title sequence built from the estate imagery.
 * Each scene opens behind three glass panes, the legend counts the chapters, and the last beat
 * settles on the same hero image the landing page uses, so the hand-off is seamless.
 * Skip with the button or Escape. Frontend only: it makes no API calls.
 */

interface Scene {
  image: string;
  index: string;
  label: string;
  detail: string;
}

const scenes: Scene[] = [
  { image: "estate-hero", index: "01", label: "Arrival", detail: "Twenty acres on Table Rock Lake" },
  { image: "glass-chapel-evening", index: "02", label: "The ceremony", detail: "The Glass Pavilion at dusk" },
  { image: "lakeside-reception", index: "03", label: "The celebration", detail: "Lakeside Hall · up to 225 guests" },
  { image: "woodland-treehouse", index: "04", label: "The weekend", detail: "Canopy Village · 15 residences" },
];

/* Beat start times in ms: 0 = title card, 1–4 = scenes, 5 = finale on the hero. */
const BEATS = [0, 1700, 3500, 5200, 6900, 8600];
const FINALE = 5;
const END = 10600;
const EXIT_MS = 900;

interface IntroFilmProps {
  onDone: () => void;
}

export function IntroFilm({ onDone }: IntroFilmProps) {
  const [beat, setBeat] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    window.setTimeout(onDone, EXIT_MS);
  }, [onDone]);

  useEffect(() => {
    scenes.forEach((scene) => {
      const img = new Image();
      img.src = `/estate/${scene.image}.webp`;
    });
    const timers = BEATS.slice(1).map((at, i) => window.setTimeout(() => setBeat(i + 1), at));
    timers.push(window.setTimeout(finish, END));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [finish]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [finish]);

  const sceneIndex = beat >= 1 && beat <= scenes.length ? beat - 1 : -1;
  const current = sceneIndex >= 0 ? scenes[sceneIndex] : null;

  return (
    <div
      className={`intro ${leaving ? "intro--leaving" : ""}`}
      data-beat={beat}
      role="dialog"
      aria-modal="true"
      aria-label="Vistaglass Lakeside Estates introduction"
    >
      <div className="intro__stage" aria-hidden="true">
        {scenes.map((scene, i) => {
          const active = sceneIndex === i || (beat === FINALE && i === 0);
          const past = sceneIndex > i || (beat === FINALE && i !== 0);
          return (
            <div
              key={scene.image}
              className={`intro__scene ${active ? "is-active" : ""} ${past ? "is-past" : ""} ${
                beat === FINALE && i === 0 ? "is-finale" : ""
              }`}
            >
              <img src={`/estate/${scene.image}.webp`} alt="" width="1672" height="941" />
              <span className="intro__pane intro__pane--1" />
              <span className="intro__pane intro__pane--2" />
              <span className="intro__pane intro__pane--3" />
            </div>
          );
        })}
        <div className="intro__shade" />
        <div className="intro__grain" />
      </div>

      <div className="intro__title" aria-hidden={beat !== 0 && beat !== FINALE}>
        <span className="intro__mark">V</span>
        <p className="intro__kicker">
          <span /> The Glasshouse Journal
        </p>
        <h2 className="intro__wordmark">
          <span className="intro__line">
            <span>Vistaglass</span>
          </span>
          <span className="intro__line intro__line--sub">
            <span>
              <em>Lakeside Estates</em>
            </span>
          </span>
        </h2>
        <p className="intro__deck">A wedding estate, composed in glass, timber and water.</p>
      </div>

      <p className="intro__legend" aria-live="polite">
        {current && (
          <span key={current.index} className="intro__legend-inner">
            <span className="intro__legend-index">{current.index} /</span>
            <span className="intro__legend-label">{current.label}</span>
            <span className="intro__legend-detail">{current.detail}</span>
          </span>
        )}
      </p>

      <ol className="intro__chapters" aria-hidden="true">
        {scenes.map((scene, i) => (
          <li key={scene.index} className={sceneIndex === i ? "is-active" : sceneIndex > i || beat === FINALE ? "is-done" : ""}>
            {scene.index}
          </li>
        ))}
      </ol>

      <button ref={skipRef} type="button" className="intro__skip" onClick={finish}>
        Skip intro <span aria-hidden="true">→</span>
      </button>

      <div className="intro__rail" aria-hidden="true">
        <i style={{ animationDuration: `${END}ms` }} />
      </div>
    </div>
  );
}

/** Whether the film should play on this visit: home page, no deep link, motion allowed. */
export function shouldPlayIntro(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.pathname !== "/" || window.location.hash) return false;
  if (new URLSearchParams(window.location.search).has("nointro")) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (navigator.webdriver) return false;
  return true;
}

export function motionAllowed(): boolean {
  return typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
