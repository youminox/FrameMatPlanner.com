export const SITE_NAME = "FrameMatPlanner";
export const SITE_DOMAIN = "FrameMatPlanner.com";
export const SITE_URL = "https://framematplanner.com";
export const SITE_TAGLINE =
  "Picture Frame & Mat Board Size Simulator, Window Overlap Math & Framing Guides";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const INFO_PER_HUB_PAGE = 35;
export const MAX_PROJECT_IMAGES = 20;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  location: "Lima, Peru",
  email: "info@charlielingan.com",
};

export interface ClusterDef {
  id: string;
  name: string;
  shortName: string;
  eyebrow: string;
  description: string;
  transactionalTarget: number;
  informationalTarget: number;
  imageTarget: number;
}

export const CLUSTERS: ClusterDef[] = [
  {
    id: "print-to-frame-mat-sizing",
    name: "Print-to-Frame & Mat Border Sizing Guides",
    shortName: "Print-to-Frame Math",
    eyebrow: "Exact Outer Frame & Window Overlap",
    description:
      "Calculate exact outer frame sizes and mat window openings from any print dimension—standard inches, square, panoramic, and ISO A-series with 1/4-inch overlap math.",
    transactionalTarget: 70,
    informationalTarget: 220,
    imageTarget: 2,
  },
  {
    id: "existing-frame-mat-fit",
    name: "Existing Frame Mat Fit & Odd-Size Print Solutions",
    shortName: "Existing Frame Fit",
    eyebrow: "Reverse Border Math & Metric Conversions",
    description:
      "Start from a frame you already own—standard 16x20, 18x24, vintage thrifted frames, or IKEA metric frames—to compute unequal borders, bottom-weighted mats, and float gaps.",
    transactionalTarget: 55,
    informationalTarget: 170,
    imageTarget: 2,
  },
  {
    id: "photo-fine-art-framing",
    name: "Photography, Giclée, Watercolor & Fine Art Framing",
    shortName: "Photo & Fine Art",
    eyebrow: "3:2 DSLR, 13x19 Inkjet & Gallery Walls",
    description:
      "Archival matting formulas for DSLR 3:2 photos, 13x19 and 17x22 fine-art pigment sheets, signed deckle-edge watercolors, and balanced multi-frame gallery walls.",
    transactionalTarget: 70,
    informationalTarget: 160,
    imageTarget: 2,
  },
  {
    id: "diploma-certificate-document-framing",
    name: "Diploma, Degree, Certificate & Document Framing",
    shortName: "Diplomas & Degrees",
    eyebrow: "Double Mats, Tassel Boxes & Archival Specs",
    description:
      "Exact window formulas for 8.5x11, 11x14, 12x15, and 14x17 university degrees, professional licenses, school-color double mat reveals, and graduation tassel openings.",
    transactionalTarget: 60,
    informationalTarget: 140,
    imageTarget: 2,
  },
  {
    id: "poster-movie-concert-art-framing",
    name: "Poster, Concert Gig Print & Movie One-Sheet Framing",
    shortName: "Posters & Large Format",
    eyebrow: "18x24, 24x36 & 27x40 One-Sheet Specs",
    description:
      "Oversized framing engineering for 18x24 concert screenprints, 24x36 art posters, 27x40 theatrical one-sheets, rigid backing support, and warp-resistant aluminum profiles.",
    transactionalTarget: 65,
    informationalTarget: 150,
    imageTarget: 2,
  },
  {
    id: "pre-cut-mats-archival-boards",
    name: "Pre-Cut Mat Boards, Cotton Rag & Backing Boards",
    shortName: "Pre-Cut Mats & Rag",
    eyebrow: "4-Ply vs 8-Ply · Cotton Rag vs Acid-Free",
    description:
      "Technical comparisons of 4-ply vs 8-ply mat depth, 100% cotton museum rag vs buffered alpha-cellulose, white/black/cream bevel cores, and archival foam backing.",
    transactionalTarget: 70,
    informationalTarget: 150,
    imageTarget: 2,
  },
  {
    id: "mat-cutters-blades-cutting-tools",
    name: "Mat Cutters, 45° Bevel Blades & Straightedge Tools",
    shortName: "Mat Cutters & Blades",
    eyebrow: "Logan Systems, 270/269 Blades & Calibration",
    description:
      "Hands-on comparisons of board-mounted vs handheld 45-degree bevel mat cutters, Logan blade compatibility, production stops, corner overcut prevention, and straightedges.",
    transactionalTarget: 60,
    informationalTarget: 145,
    imageTarget: 2,
  },
  {
    id: "glazing-acrylic-uv-glass",
    name: "Frame Glazing: UV Acrylic, Plexiglass & Non-Glare Glass",
    shortName: "UV Acrylic & Glazing",
    eyebrow: "99% UV Filtering, Thickness & Spacers",
    description:
      "Compare conservation UV acrylic vs standard soda-lime glass, matte non-glare clarity loss, static safety for pastels, rabbet stack thickness, and shatterproof sizing.",
    transactionalTarget: 45,
    informationalTarget: 125,
    imageTarget: 2,
  },
  {
    id: "canvas-shadowbox-specialty-framing",
    name: "Canvas Floater Frames, Shadow Boxes & Vinyl LPs",
    shortName: "Canvas & Shadow Boxes",
    eyebrow: "1/4\" Float Gaps, Rabbet Depth & LP Displays",
    description:
      "Precision depth and clearance calculations for 3/4-inch and 1.5-inch stretched canvases, 12x12 vinyl LP jackets, sports jerseys, puzzles, medals, and deep shadow boxes.",
    transactionalTarget: 55,
    informationalTarget: 120,
    imageTarget: 2,
  },
  {
    id: "mounting-hinging-hanging-hardware",
    name: "Archival Hinging, Tapes, Point Drivers & Hanging Hardware",
    shortName: "Mounting & Hanging",
    eyebrow: "Mulberry T-Hinges, Point Drivers & Wire Load",
    description:
      "Reversible museum T-hinge and V-hinge mounting methods, acid-free linen tapes, point driver selection, D-ring geometry, steel wire gauge tension, and drywall anchor loads.",
    transactionalTarget: 50,
    informationalTarget: 120,
    imageTarget: 2,
  },
];

export function getClusterById(id: string): ClusterDef | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
