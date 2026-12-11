export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  clusterType: string;
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
  priceRange?: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - USA & Americas / Global EN (US): amazon.com with tag=charlielingan-20
 * - Spain & Europe (ES): amazon.es with tag=charlielingan-21
 */
export function buildAmazonUrl(
  product: Pick<AmazonProductRecommendation, "asinUS" | "asinES" | "queryUS" | "queryES">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the visitor is browsing from Spain/Europe or USA/Americas
 * based on browser timezone and language locale.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();

    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es" ||
      tz.startsWith("Europe/")
    ) {
      return "ES";
    }

    return "US";
  } catch {
    return "US";
  }
}

export const FRAMING_CATALOG: Record<string, AmazonProductRecommendation> = {
  FRAME_16X20_MAT_11X14: {
    id: "frame-16x20-mat-11x14",
    badge: "Most Popular Gallery Pairing",
    title: "16x20 Solid Wood Picture Frame with 11x14 Acid-Free Bevel Mat",
    subtitle:
      "Balanced 2.5\" side / 3.0\" top-bottom proportions with a precision 10.5\" x 13.5\" mat window opening that securely overlaps 11x14 art prints.",
    features: [
      "Pre-cut 4-ply acid-free white-core bevel mat with 10.5\" x 13.5\" reveal opening",
      "Real tempered glass or optical UV acrylic front with rigid backing board",
      "Pre-installed D-ring hangers for horizontal or vertical wall mounting",
    ],
    clusterType: "print-to-frame-mat-sizing",
    queryUS: "16x20 solid wood picture frame matted to 11x14 acid free",
    queryES: "marco fotos madera 40x50 paspartu 28x35 sin acido",
    ctaLabel: "Check 16x20 Matted Frames on Amazon",
    priceRange: "$29–$54",
  },
  CUSTOM_REPLACEMENT_MAT_PACK: {
    id: "custom-replacement-mat-pack",
    badge: "Best for Existing Frames",
    title: "Pre-Cut 4-Ply Acid-Free Replacement Mat Board Variety Pack (With Backing)",
    subtitle:
      "Refresh thrift, vintage, or IKEA frames you already own with crisp 45-degree bevel cuts, archival backing boards, and clear sleeves.",
    features: [
      "Buffered acid-free alpha-cellulose core prevents yellowing along the bevel",
      "Standard 1/4-inch per-side artwork overlap stops prints from slipping",
      "Available in 8x10, 11x14, 16x20, 18x24, and metric 50x70 cm outer dimensions",
    ],
    clusterType: "existing-frame-mat-fit",
    queryUS: "acid free pre-cut picture mat board 4-ply bevel cut backing pack",
    queryES: "paspartu precortado libre de acido biselado 45 grados pack",
    ctaLabel: "View Pre-Cut Replacement Mats on Amazon",
    priceRange: "$18–$34",
  },
  GALLERY_WALL_FRAME_SET: {
    id: "gallery-wall-frame-set",
    badge: "Best Photo & Gallery Set",
    title: "Coordinated Matted Gallery Wall Picture Frame Set (Walnut, Oak & Matte Black)",
    subtitle:
      "Uniform molding depth and matching white-core bevel mats sized for 5x7, 8x10, and 11x14 DSLR photography and giclée art prints.",
    features: [
      "Consistent 0.75-inch face profile aligns cleanly across multi-frame grids",
      "Includes hanging template, swivel turn-buttons, and acid-free beveled mats",
      "Fits both full-bleed photos and matted archival prints without cropping",
    ],
    clusterType: "photo-fine-art-framing",
    queryUS: "gallery wall picture frame set with acid free mats wood",
    queryES: "set marcos fotos pared galeria con paspartu madera",
    ctaLabel: "Compare Gallery Frame Sets on Amazon",
    priceRange: "$45–$89",
  },
  DIPLOMA_DOUBLE_MAT_FRAME: {
    id: "diploma-double-mat-frame",
    badge: "Archival Graduation Display",
    title: "Hardwood Diploma Frame with Acid-Free Double Mat (8.5x11 & 11x14)",
    subtitle:
      "Museum-grade mahogany or cherry molding paired with a 3/16-inch accent inner mat reveal and UV-filtering glazing to protect embossed seals.",
    features: [
      "Double acid-free bevel matting adds formal contrast around university seals",
      "Generous rabbet depth accommodates heavy parchment and thick foil stamps",
      "UV-blocking acrylic protects ink signatures from office window fading",
    ],
    clusterType: "diploma-certificate-document-framing",
    queryUS: "mahogany diploma frame double mat acid free 8.5x11 11x14 UV",
    queryES: "marco titulo universitario diploma doble paspartu madera",
    ctaLabel: "Browse Diploma Frames on Amazon",
    priceRange: "$36–$72",
  },
  POSTER_FRAME_24X36_ALUMINUM: {
    id: "poster-frame-24x36-aluminum",
    badge: "Zero-Bow Large Format",
    title: "24x36 Anodized Aluminum & Solid Wood Poster Frame with Shatterproof Acrylic",
    subtitle:
      "Engineered with rigid corner hardware and spring clips so large 18x24, 24x36, and 27x40 posters stay flat without frame rail bowing.",
    features: [
      "Reinforced miter corners prevent side-rail sag on oversized prints",
      "Lightweight 0.080\"–0.118\" optical acrylic cuts wall weight by over 50%",
      "Supports optional 2-inch to 3-inch concert poster mat upgrades",
    ],
    clusterType: "poster-movie-concert-art-framing",
    queryUS: "24x36 aluminum wood poster frame shatterproof acrylic rigid backing",
    queryES: "marco poster 60x90 aluminio madera metacrilato irrompible",
    ctaLabel: "Check Large Poster Frames on Amazon",
    priceRange: "$38–$78",
  },
  MUSEUM_RAG_8PLY_MATS: {
    id: "museum-rag-8ply-mats",
    badge: "Conservation Grade",
    title: "100% Cotton Museum Rag 8-Ply & 4-Ply Uncut Archival Mat Boards",
    subtitle:
      "Naturally acid-free and lignin-free cotton linters deliver a dramatic deep 8-ply bevel shadow and centuries of yellowing resistance.",
    features: [
      "Zero wood pulp or optical brighteners—safe for watercolors and signed prints",
      "8-ply (1/8-inch) thickness adds built-in glazing clearance over textured paper",
      "Clean white-through-core cut for studio mat cutters and custom sizing",
    ],
    clusterType: "pre-cut-mats-archival-boards",
    queryUS: "100 percent cotton museum rag mat board 4-ply 8-ply acid free",
    queryES: "carton paspartu museo 100 algodon libre de acido",
    ctaLabel: "Compare Museum Rag Boards on Amazon",
    priceRange: "$26–$58",
  },
  LOGAN_MAT_CUTTER_SYSTEM: {
    id: "logan-mat-cutter-system",
    badge: "Top DIY Framing Tool",
    title: "Logan Compact Classic 301-1 Board-Mounted 45° Bevel Mat Cutter",
    subtitle:
      "32-inch hinged guide rail with parallel mat guide, start/stop indicators, and pull-style bevel head for clean corner cuts at home.",
    features: [
      "Cuts exact non-standard window openings from 0.75\" to 4.5\" borders",
      "Includes both 45-degree bevel head and 90-degree straight sizing cutter",
      "Uses standard Logan 270 replacement blades for razor-sharp 4-ply edges",
    ],
    clusterType: "mat-cutters-blades-cutting-tools",
    queryUS: "Logan 301-1 Compact Classic mat cutter 45 degree bevel 270 blades",
    queryES: "cortadora paspartu Logan 301-1 bisel 45 grados cuchillas 270",
    ctaLabel: "See Logan Mat Cutters on Amazon",
    priceRange: "$99–$165",
  },
  UV_ACRYLIC_GLAZING_SHEET: {
    id: "uv-acrylic-glazing-sheet",
    badge: "99% UV Glazing Upgrade",
    title: "Framer-Grade UV-Filtering & Non-Glare Acrylic Glazing Replacement Sheets",
    subtitle:
      "Drop-in shatterproof acrylic sheets cut to 11x14, 16x20, 18x24, and 24x36 frames to replace broken glass and cut sunlight fading.",
    features: [
      "Optical cast clarity blocks harmful UV wavelengths without green glass tint",
      "Half the weight of soda-lime glass for safer hanging above beds and sofas",
      "Available in crystal clear or fine matte anti-reflective finish",
    ],
    clusterType: "glazing-acrylic-uv-glass",
    queryUS: "UV protective framer acrylic glazing sheet replacement 16x20 18x24",
    queryES: "lamina metacrilato acrilico anti reflejos proteccion UV marcos",
    ctaLabel: "View UV Acrylic Sheets on Amazon",
    priceRange: "$16–$44",
  },
  CANVAS_FLOATER_FRAME: {
    id: "canvas-floater-frame",
    badge: "Gallery Wrap Essential",
    title: "1.5-Inch Deep Hardwood Canvas Floater Frame (Clean 1/4\" Shadow Reveal)",
    subtitle:
      "Mounts stretched gallery canvases from behind with included offset hardware so every painted edge stays visible inside a crisp floating gap.",
    features: [
      "Engineered for 1.25\" to 1.5\" deep gallery-wrap stretcher bars",
      "Uniform 1/4-inch perimeter shadow channel frames art without covering edges",
      "Pre-drilled back mounting slots and screws included for fast centering",
    ],
    clusterType: "canvas-shadowbox-specialty-framing",
    queryUS: "1.5 inch deep wood canvas floater frame gallery wrap 16x20 24x36",
    queryES: "marco flotante caja americana lienzo 4 cm profundidad madera",
    ctaLabel: "Browse Canvas Floater Frames on Amazon",
    priceRange: "$32–$68",
  },
  ARCHIVAL_HINGING_HARDWARE_KIT: {
    id: "archival-hinging-hardware-kit",
    badge: "Conservation Mounting Kit",
    title: "Acid-Free Linen Hinging Tape, Framer Point Driver & Heavy-Duty D-Ring Kit",
    subtitle:
      "Everything required to T-hinge fine art reversibly to archival backing, seal dust covers, and hang heavy frames flush on drywall.",
    features: [
      "pH-neutral self-adhesive or water-activated linen tape won't stain art paper",
      "Manual point driver fires rigid or flexible framing points cleanly into wood",
      "Braided picture wire and heavy-duty D-rings rated from 20 lb to 100 lb",
    ],
    clusterType: "mounting-hinging-hanging-hardware",
    queryUS: "acid free linen hinging tape framer point driver D-ring hanging kit",
    queryES: "cinta lino libre acido grapadora puntas marcos colgadores D-ring",
    ctaLabel: "Shop Archival Mounting Kits on Amazon",
    priceRange: "$15–$59",
  },
};

const CLUSTER_DEFAULT_KEY: Record<string, keyof typeof FRAMING_CATALOG> = {
  "print-to-frame-mat-sizing": "FRAME_16X20_MAT_11X14",
  "existing-frame-mat-fit": "CUSTOM_REPLACEMENT_MAT_PACK",
  "photo-fine-art-framing": "GALLERY_WALL_FRAME_SET",
  "diploma-certificate-document-framing": "DIPLOMA_DOUBLE_MAT_FRAME",
  "poster-movie-concert-art-framing": "POSTER_FRAME_24X36_ALUMINUM",
  "pre-cut-mats-archival-boards": "MUSEUM_RAG_8PLY_MATS",
  "mat-cutters-blades-cutting-tools": "LOGAN_MAT_CUTTER_SYSTEM",
  "glazing-acrylic-uv-glass": "UV_ACRYLIC_GLAZING_SHEET",
  "canvas-shadowbox-specialty-framing": "CANVAS_FLOATER_FRAME",
  "mounting-hinging-hanging-hardware": "ARCHIVAL_HINGING_HARDWARE_KIT",
};

export function getContextualProductForCluster(
  cluster: string,
  focus?: string
): AmazonProductRecommendation {
  const key = CLUSTER_DEFAULT_KEY[cluster] || "FRAME_16X20_MAT_11X14";
  const base = FRAMING_CATALOG[key];
  if (!focus) return base;
  return {
    ...base,
    queryUS: `${focus} framing`,
    queryES: `${base.queryES}`,
  };
}
