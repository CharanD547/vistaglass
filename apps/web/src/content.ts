export interface EstateSpace {
  number: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  size: "wide" | "standard";
  width: number;
  height: number;
  capacity: string;
}

export const SPACES: EstateSpace[] = [
  {
    number: "01",
    title: "The Glass Pavilion",
    caption: "A ceremony room held by glass, timber and the lake beyond.",
    image: "glass-chapel",
    alt: "Glass chapel interior with floor-to-ceiling glass walls, wooden pews and warm ambient light.",
    size: "wide",
    width: 1672,
    height: 941,
    capacity: "Indoor rain backup",
  },
  {
    number: "02",
    title: "Lakeside Hall",
    caption: "Long tables, crystal and golden-hour light for the reception.",
    image: "lakeside-reception",
    alt: "Lakeside reception hall with long wooden tables, crystal glassware and lake-facing windows at golden hour.",
    size: "standard",
    width: 1536,
    height: 1024,
    capacity: "225 guests",
  },
  {
    number: "03",
    title: "The evening chapel",
    caption: "After dark, the architecture becomes the light source.",
    image: "glass-chapel-evening",
    alt: "Glass chapel at evening, illuminated by warm uplighting beneath a twilight sky.",
    size: "standard",
    width: 1672,
    height: 941,
    capacity: "Evening ceremony",
  },
  {
    number: "04",
    title: "Canopy Village",
    caption: "Elevated treehouses for a weekend that does not need to end.",
    image: "woodland-treehouse",
    alt: "Elevated woodland treehouse of glass and wood among pine trees with a distant lake view.",
    size: "standard",
    width: 1672,
    height: 941,
    capacity: "15 residences",
  },
  {
    number: "05",
    title: "Lakeside bungalow",
    caption: "Low, quiet architecture at the water's edge.",
    image: "lakeside-bungalow",
    alt: "Lakeside bungalow with glass walls, a stone foundation and a deck overlooking the lake at dusk.",
    size: "standard",
    width: 1672,
    height: 941,
    capacity: "Private stay",
  },
  {
    number: "06",
    title: "The table",
    caption: "The smallest details carry the largest sense of occasion.",
    image: "wedding-table",
    alt: "Editorial wedding table setting with linen, crystal glassware, silver cutlery and white roses.",
    size: "wide",
    width: 1536,
    height: 1024,
    capacity: "Culinary & Bar",
  },
];

export interface StayOption {
  name: string;
  image: string;
  alt: string;
  detail: string;
  caption: string;
}

export const STAYS: StayOption[] = [
  {
    name: "Canopy Village",
    image: "woodland-treehouse",
    alt: "Elevated woodland treehouse of glass and wood among pine trees with a distant lake view.",
    detail: "Fifteen elevated residences · 12-unit minimum for the 3-Day Estate",
    caption: "A weekend in residence among the pines.",
  },
  {
    name: "The Lakeside Bungalow",
    image: "lakeside-bungalow",
    alt: "Lakeside bungalow with glass walls, a stone foundation and a deck overlooking the lake at dusk.",
    detail: "Water's-edge privacy for the couple or immediate family",
    caption: "The lake, held at the edge of the room.",
  },
];

export const CONCEPT_NOTE = "Conceptual architectural visualization · fictional estate";

export const ESTATE_FACTS = [
  {
    label: "Setting",
    value: "20 lakeside acres",
    detail: "Glass, timber and water composed as one continuous landscape.",
  },
  {
    label: "Capacity",
    value: "225 guests",
    detail: "Lakeside Hall maximum. Micro-Weddings are capped at 50.",
  },
  {
    label: "Stay",
    value: "15 residences",
    detail: "Canopy Village treehouses, with a 12-unit minimum for full-weekend buyouts.",
  },
  {
    label: "Rhythm",
    value: "Three days",
    detail: "Welcome, rehearsal dinner, wedding day and farewell brunch space.",
  },
];
