import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { EstateImage } from "./EstateImage.js";

interface RotundaItem {
  number: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  width: number;
  height: number;
  detail: string;
}

const ITEMS: RotundaItem[] = [
  {
    number: "00",
    title: "The arrival",
    caption: "A lit pavilion at the edge of the trees — the estate announces itself quietly.",
    image: "estate-hero",
    alt: "Vistaglass estate at dusk with a glowing glass pavilion, landscaped path and lake.",
    width: 1672,
    height: 941,
    detail: "Arrival court",
  },
  {
    number: "01",
    title: "The Glass Pavilion",
    caption: "A ceremony room held by glass, timber and the lake beyond.",
    image: "glass-chapel",
    alt: "Glass chapel interior with floor-to-ceiling glass walls, wooden pews and warm ambient light.",
    width: 1672,
    height: 941,
    detail: "Indoor rain backup",
  },
  {
    number: "02",
    title: "Lakeside Hall",
    caption: "Long tables, crystal and golden-hour light for the reception.",
    image: "lakeside-reception",
    alt: "Lakeside reception hall with long wooden tables, crystal glassware and lake-facing windows at golden hour.",
    width: 1536,
    height: 1024,
    detail: "225 guests",
  },
  {
    number: "03",
    title: "The evening chapel",
    caption: "After dark, the architecture becomes the light source.",
    image: "glass-chapel-evening",
    alt: "Glass chapel at evening, illuminated by warm uplighting beneath a twilight sky.",
    width: 1672,
    height: 941,
    detail: "Evening ceremony",
  },
  {
    number: "04",
    title: "Canopy Village",
    caption: "Elevated treehouses for a weekend that does not need to end.",
    image: "woodland-treehouse",
    alt: "Elevated woodland treehouse of glass and wood among pine trees with a distant lake view.",
    width: 1672,
    height: 941,
    detail: "15 residences",
  },
  {
    number: "05",
    title: "Lakeside bungalow",
    caption: "Low, quiet architecture at the water's edge.",
    image: "lakeside-bungalow",
    alt: "Lakeside bungalow with glass walls, a stone foundation and a deck overlooking the lake at dusk.",
    width: 1672,
    height: 941,
    detail: "Private stay",
  },
  {
    number: "06",
    title: "The table",
    caption: "The smallest details carry the largest sense of occasion.",
    image: "wedding-table",
    alt: "Editorial wedding table setting with linen, crystal glassware, silver cutlery and white roses.",
    width: 1536,
    height: 1024,
    detail: "Culinary & Bar",
  },
];

const STEP = 360 / ITEMS.length;
const DRAG_DEGREES_PER_PIXEL = 0.16;

function wrap(index: number): number {
  return ((index % ITEMS.length) + ITEMS.length) % ITEMS.length;
}

export function SpatialRotunda() {
  const [active, setActive] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);
  const activeRef = useRef(0);
  const draggingRef = useRef(false);
  const dragRef = useRef(0);
  const startX = useRef(0);
  const moved = useRef(false);

  useEffect(() => {
    function onMove(event: PointerEvent) {
      if (!draggingRef.current) return;
      const delta = event.clientX - startX.current;
      if (Math.abs(delta) > 4) moved.current = true;
      dragRef.current = delta * DRAG_DEGREES_PER_PIXEL;
      setRotation(-(activeRef.current * STEP + dragRef.current));
    }

    function onUp() {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setDragging(false);
      if (moved.current) {
        const next = wrap(Math.round((activeRef.current * STEP + dragRef.current) / STEP));
        activeRef.current = next;
        setActive(next);
        setRotation(-next * STEP);
      } else {
        setRotation(-activeRef.current * STEP);
      }
      dragRef.current = 0;
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const item = ITEMS[active]!;

  function goTo(index: number) {
    const next = wrap(index);
    activeRef.current = next;
    dragRef.current = 0;
    setActive(next);
    setRotation(-next * STEP);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startX.current = event.clientX;
    moved.current = false;
    dragRef.current = 0;
    draggingRef.current = true;
    setDragging(true);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(active - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(active + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(ITEMS.length - 1);
    }
  }

  return (
    <div className="rotunda">
      <div
        id="rotor-stage"
        className={`rotor-stage ${dragging ? "rotor-stage--dragging" : ""}`}
        role="group"
        aria-roledescription="3D carousel"
        aria-label="Spatial walkthrough of the estate. Drag, or use the arrow keys, to turn."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
      >
        <div className="rotor-stage__glow" aria-hidden="true" />
        <div className="rotor" style={{ transform: `rotateY(${rotation.toFixed(2)}deg)` }}>
          {ITEMS.map((panel, index) => (
            <button
              key={panel.number}
              type="button"
              className={`rotor-panel ${index === active ? "rotor-panel--active" : ""}`}
              style={{
                transform: `translate(-50%, -50%) rotateY(${(index * STEP).toFixed(3)}deg) translateZ(var(--rotor-radius))`,
              }}
              aria-label={`${panel.number} — ${panel.title}`}
              aria-pressed={index === active}
              tabIndex={index === active ? 0 : -1}
              onClick={() => {
                if (!moved.current) goTo(index);
              }}
            >
              <EstateImage
                name={panel.image}
                alt={panel.alt}
                width={panel.width}
                height={panel.height}
                sizes="(max-width: 760px) 70vw, 30vw"
              />
              <span className="rotor-panel__number">{panel.number}</span>
              <span className="rotor-panel__title">{panel.title}</span>
            </button>
          ))}
        </div>
        <div className="rotor-stage__hint" aria-hidden="true">
          Drag to turn the estate
        </div>
      </div>

      <div className="rotor-controls">
        <button
          type="button"
          className="rotor-arrow"
          onClick={() => goTo(active - 1)}
          aria-label="Previous space"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
        <p className="rotor-count" aria-live="polite">
          <span>{String(active + 1).padStart(2, "0")}</span>
          <em>/ {String(ITEMS.length).padStart(2, "0")}</em>
        </p>
        <button
          type="button"
          className="rotor-arrow"
          onClick={() => goTo(active + 1)}
          aria-label="Next space"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>

      <div className="rotor-caption" aria-live="polite">
        <span>{item.number}</span>
        <div>
          <h3>{item.title}</h3>
          <p>{item.caption}</p>
        </div>
        <em>{item.detail}</em>
      </div>

      <div className="rotor-index" aria-label="Estate spaces index">
        {ITEMS.map((entry, index) => (
          <button
            key={entry.number}
            type="button"
            aria-pressed={index === active}
            className={index === active ? "is-active" : ""}
            onClick={() => goTo(index)}
          >
            <span>{entry.number}</span>
            <strong>{entry.title}</strong>
            <small>{entry.detail}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
