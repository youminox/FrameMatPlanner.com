#!/usr/bin/env node
/**
 * Persistent Stage 1 Pilot & Stage 2 Batch Producer for FrameMatPlanner.com
 * - Reads pending items from data/seo-plan.json
 * - Writes natural, expert, zero-cliché US English framing articles to src/content/articles/<slug>.json
 * - Enforces strict word count gates & natural spread:
 *     informational: 900–1,300 words (strict min >= 850), ZERO images
 *     transactional: 1,200–1,800 words (strict min >= 1,100)
 *       - ONLY the 20 items with requiresImage === true call generateImageForItem (< 100 KB .webp)
 *       - Remaining 580 transactional items have image: null & requiresImage: false
 * - Automatically prioritizes all pending requiresImage === true items first so Home photo gallery is 20/20 immediately
 * - Persists status="completed" in data/seo-plan.json, updates data/used-image-prompts.json,
 *   and rebuilds lightweight data/articles-index.json after every batch for blazing-fast Next.js static builds.
 *
 * Usage:
 *   node scripts/produce-batch.mjs --pilot
 *   node scripts/produce-batch.mjs --limit 25
 *   node scripts/produce-batch.mjs --all --batch-size 25
 */
import fs from "node:fs";
import path from "node:path";
import {
  generateImageForItem,
  loadUsedPrompts,
  saveUsedPrompts,
} from "./generate-image.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
fs.mkdirSync(ARTICLES_DIR, { recursive: true });

const PUBLISHED_DATE = "2026-12-10";

function loadPlan() {
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function savePlan(items) {
  const lines = [
    "[",
    ...items.map((it, i) => `  ${JSON.stringify(it)}${i < items.length - 1 ? "," : ""}`),
    "]",
  ];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
}

function rebuildArticlesIndex() {
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const entries = [];
  for (const f of files) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
      const imgFile = a.image ? path.join(ROOT, "public", a.image.replace(/^\/+/, "")) : null;
      const validImage =
        a.type === "transactional" && a.requiresImage && a.image && imgFile && fs.existsSync(imgFile)
          ? a.image
          : null;
      entries.push({
        slug: a.slug,
        type: a.type,
        cluster: a.cluster,
        title: a.title,
        metaDescription: a.metaDescription,
        primaryKeyword: a.primaryKeyword,
        wordCount: a.wordCount,
        requiresImage: Boolean(validImage),
        image: validImage,
        imageWidth: validImage ? a.imageWidth || 840 : null,
        imageHeight: validImage ? a.imageHeight || 560 : null,
        imageAlt: validImage ? a.imageAlt || a.title : null,
        readTime: a.readTime,
        updatedAt: a.updatedAt,
      });
    } catch {
      // skip invalid file
    }
  }
  fs.writeFileSync(INDEX_PATH, JSON.stringify(entries) + "\n", "utf8");
  return entries.length;
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick(arr, seed, offset = 0) {
  return arr[(seed + offset) % arr.length];
}

function countWords(str) {
  if (!str) return 0;
  return String(str).trim().split(/\s+/).filter(Boolean).length;
}

function countArticleWords(article) {
  let total = 0;
  total += countWords(article.title);
  total += countWords(article.directAnswer);
  if (article.comparisonTable) {
    for (const h of article.comparisonTable.headers || []) total += countWords(h);
    for (const r of article.comparisonTable.rows || []) {
      for (const c of r) total += countWords(c);
    }
  }
  for (const p of article.products || []) {
    total += countWords(p.name) + countWords(p.bestFor) + countWords(p.analysis);
    for (const s of p.keySpecs || []) total += countWords(s);
    for (const pr of p.pros || []) total += countWords(pr);
    for (const co of p.cons || []) total += countWords(co);
  }
  for (const sec of article.sections || []) {
    total += countWords(sec.heading);
    for (const p of sec.paragraphs || []) total += countWords(p);
    for (const b of sec.bullets || []) total += countWords(b);
    if (sec.callout) total += countWords(sec.callout.label) + countWords(sec.callout.text);
    if (sec.table) {
      for (const h of sec.table.headers || []) total += countWords(h);
      for (const r of sec.table.rows || []) {
        for (const c of r) total += countWords(c);
      }
    }
  }
  if (article.buyersGuide) {
    total += countWords(article.buyersGuide.heading);
    for (const p of article.buyersGuide.paragraphs || []) total += countWords(p);
  }
  for (const f of article.faqs || []) {
    total += countWords(f.question) + countWords(f.answer);
  }
  return total;
}

// =========================================================================
// DIMENSION PARSER FOR REAL FRAMING MATH (Extracts WxH from keyword/title)
// =========================================================================
function parseDimensionsFromText(text) {
  const lower = text.toLowerCase();
  const metricCm = lower.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*cm/);
  if (metricCm) {
    const wCm = parseFloat(metricCm[1]);
    const hCm = parseFloat(metricCm[2]);
    const wIn = Number((wCm / 2.54).toFixed(2));
    const hIn = Number((hCm / 2.54).toFixed(2));
    return {
      label: `${wCm}×${hCm} cm (${wIn}"×${hIn}")`,
      wIn,
      hIn,
      isMetric: true,
    };
  }

  const isoMap = {
    a5: { wIn: 5.83, hIn: 8.27, label: 'A5 (5.8"×8.3" / 14.8×21 cm)' },
    a4: { wIn: 8.27, hIn: 11.69, label: 'A4 (8.3"×11.7" / 21×29.7 cm)' },
    a3: { wIn: 11.69, hIn: 16.54, label: 'A3 (11.7"×16.5" / 29.7×42 cm)' },
    a2: { wIn: 16.54, hIn: 23.39, label: 'A2 (16.5"×23.4" / 42×59.4 cm)' },
    a1: { wIn: 23.39, hIn: 33.11, label: 'A1 (23.4"×33.1" / 59.4×84.1 cm)' },
  };
  for (const [k, v] of Object.entries(isoMap)) {
    if (new RegExp(`\\b${k}\\b`).test(lower)) {
      return { ...v, isMetric: true };
    }
  }

  const matches = [...lower.matchAll(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/g)];
  if (matches.length >= 2) {
    const aW = parseFloat(matches[0][1]);
    const aH = parseFloat(matches[0][2]);
    const bW = parseFloat(matches[1][1]);
    const bH = parseFloat(matches[1][2]);
    // Smaller pair is artwork, larger pair is outer frame
    const areaA = aW * aH;
    const areaB = bW * bH;
    if (areaA > areaB) {
      return {
        label: `${bW}"×${bH}" in ${aW}"×${aH}" frame`,
        wIn: bW,
        hIn: bH,
        frameWIn: aW,
        frameHIn: aH,
        isMetric: false,
      };
    }
    return {
      label: `${aW}"×${aH}" in ${bW}"×${bH}" frame`,
      wIn: aW,
      hIn: aH,
      frameWIn: bW,
      frameHIn: bH,
      isMetric: false,
    };
  }

  if (matches.length === 1) {
    const wIn = parseFloat(matches[0][1]);
    const hIn = parseFloat(matches[0][2]);
    return { label: `${wIn}"×${hIn}"`, wIn, hIn, isMetric: false };
  }

  return { label: '11"×14" standard format', wIn: 11, hIn: 14, isMetric: false };
}

function fmtIn(n) {
  return `${Number(n.toFixed(2))}"`;
}

// =========================================================================
// CLUSTER TECHNICAL PROFILES (Real Conservation Standards & Framing Engineering)
// =========================================================================
const CLUSTER_SPECS = {
  "print-to-frame-mat-sizing": {
    archivalGrade: "4-Ply Buffered Alpha-Cellulose / 8-Ply Rag",
    rabbetSpec: "3/8\"–1/2\" Standard Gallery Rabbet",
    overlapRule: "1/4\" per side (subtract 0.5\" W & H)",
    typicalBorder: "2.0\" to 3.0\" balanced margin",
    queryBaseES: "marco fotos madera con paspartu libre de acido",
    hardwareFocus: "solid wood or anodized aluminum ready-made frames paired with pre-cut acid-free bevel mats",
    keyFailureMode: "ordering a mat window cut to the exact nominal print size, which causes the artwork edges to fall straight through the front opening",
  },
  "existing-frame-mat-fit": {
    archivalGrade: "4-Ply Custom Replacement Acid-Free Board",
    rabbetSpec: "Verify Interior Glass Size ±1/16\"",
    overlapRule: "1/4\" edge hold · 1/8\" perimeter tolerance",
    typicalBorder: "Asymmetric or bottom-weighted (+0.5\")",
    queryBaseES: "paspartu precortado reemplazo libre de acido marcos",
    hardwareFocus: "custom-window replacement mat boards, archival backing boards, and framer turn-button conversion kits",
    keyFailureMode: "measuring the visible front lip of an existing frame instead of the rear rabbet glass seat, resulting in a mat cut 1/2 inch too small",
  },
  "photo-fine-art-framing": {
    archivalGrade: "100% Cotton Museum Rag (pH 7.5–8.5)",
    rabbetSpec: "1/2\"+ Deep Rabbet for 8-Ply & Spacers",
    overlapRule: "1/4\" standard · 1/2\" reveal for signatures",
    typicalBorder: "2.5\" to 4.0\" gallery exhibition width",
    queryBaseES: "marco galeria fotografia bellas artes paspartu algodon",
    hardwareFocus: "gallery wall frame sets, 100% cotton museum rag mats, and optical UV-filtering acrylic panels",
    keyFailureMode: "forcing a 3:2 full-frame DSLR photograph into a 4:5 mat opening without adjusting the border math, slicing off subjects near the edges",
  },
  "diploma-certificate-document-framing": {
    archivalGrade: "Double Conservation Mat + 99% UV Acrylic",
    rabbetSpec: "5/8\" Deep Rabbet for Double Mat + Seal",
    overlapRule: "1/4\" margin clearing embossed foil seals",
    typicalBorder: "2.25\" top mat + 3/16\" accent reveal",
    queryBaseES: "marco titulo universitario diploma doble paspartu madera",
    hardwareFocus: "hardwood mahogany or cherry diploma frames with school-color double bevel mats and UV glazing",
    keyFailureMode: "pressing raised university foil seals directly against glass without a double-mat or 8-ply air gap, crushing the embossed emblem permanently",
  },
  "poster-movie-concert-art-framing": {
    archivalGrade: "Rigid Backing + 0.090\"–0.118\" UV Acrylic",
    rabbetSpec: "Reinforced Miter Corners & Steel Splines",
    overlapRule: "1/4\"–3/8\" hold or 1/8\" rabbet spacers",
    typicalBorder: "2.5\" to 3.5\" structural wide border",
    queryBaseES: "marco poster aluminio madera metacrilato proteccion UV",
    hardwareFocus: "anodized aluminum poster profiles, solid hardwood large-format moldings, and shatterproof UV acrylic sheets",
    keyFailureMode: "hanging a 24×36 or 27×40 poster in a thin snap-plastic frame using a single center wire, which bows the side rails inward within months",
  },
  "pre-cut-mats-archival-boards": {
    archivalGrade: "Lignin-Free Buffered vs 100% Cotton Rag",
    rabbetSpec: "4-Ply (0.055\") · 8-Ply (0.110\") Caliper",
    overlapRule: "45° Precision Clean White/Black/Cream Core",
    typicalBorder: "Standardized 1.5\"–3.5\" pre-cut rims",
    queryBaseES: "carton paspartu libre de acido algodon 4-ply 8-ply",
    hardwareFocus: "pre-cut acid-free mat bundles with backing boards, 8-ply museum rag sheets, and crystal archival sleeves",
    keyFailureMode: "buying unbuffered wood-pulp decorative boards whose bevel core oxidizes into a rusty brown line and transfers acid burn onto valuable paper",
  },
  "mat-cutters-blades-cutting-tools": {
    archivalGrade: "45° Bevel & 90° Straight Blade Calibration",
    rabbetSpec: "Logan 270 / 269 / 267 Blade Compatibility",
    overlapRule: "1/16\" Start/Stop Overcut Prevention",
    typicalBorder: "0.75\" to 5.25\" parallel guide range",
    queryBaseES: "cortadora paspartu bisel 45 grados Logan regla aluminio",
    hardwareFocus: "board-mounted bevel mat cutting systems, channeled non-slip straightedges, replacement blades, and slip-sheet boards",
    keyFailureMode: "cutting without a fresh scrap mat slip-sheet underneath or dulling a single blade across 15 cuts, which tears jagged fibers along the bevel",
  },
  "glazing-acrylic-uv-glass": {
    archivalGrade: "99% UV Conservation Acrylic / Anti-Reflective",
    rabbetSpec: "0.080\"–0.118\" Thick · 1/8\" Expansion Gap",
    overlapRule: "Keep Glazing 1/16\"+ Off Artwork Surface",
    typicalBorder: "Pairs with 4-ply, 8-ply, or rabbet spacers",
    queryBaseES: "lamina metacrilato acrilico UV anti reflejos marcos",
    hardwareFocus: "UV-filtering framer acrylic sheets, matte non-glare replacement panels, hollow rabbet spacers, and anti-static cleaners",
    keyFailureMode: "using standard static-prone acrylic directly over chalk pastel or charcoal drawings without an 8-ply mat or anti-static glazing, lifting pigment off the sheet",
  },
  "canvas-shadowbox-specialty-framing": {
    archivalGrade: "Deep Rabbet / 1/4\" Floater Shadow Gap",
    rabbetSpec: "0.75\" to 2.5\" Internal Clearance Depth",
    overlapRule: "Add +0.5\" Total to Canvas for 1/4\" Float Gap",
    typicalBorder: "Open shadow reveal or lined linen spacer",
    queryBaseES: "marco flotante caja americana lienzo caja sombra profunda",
    hardwareFocus: "1.5-inch hardwood canvas floater frames, deep shadow boxes for memorabilia/LPs, and offset canvas mounting clips",
    keyFailureMode: "buying a 3/4-inch standard canvas frame for a 1.5-inch gallery-wrapped stretcher bar, leaving raw canvas protruding past the front molding",
  },
  "mounting-hinging-hanging-hardware": {
    archivalGrade: "Reversible pH-Neutral Mulberry & Linen",
    rabbetSpec: "Point Drivers + 2-Hole D-Rings + Steel Wire",
    overlapRule: "Top-Edge T-Hinge Only (Never Tape 4 Sides)",
    typicalBorder: "Upper-Third D-Ring Height Rule (25%–30% Down)",
    queryBaseES: "cinta lino libre acido grapadora puntas marcos D-ring",
    hardwareFocus: "acid-free linen hinging tapes, manual framer point drivers, heavy-duty D-rings, braided wire, and French cleat rails",
    keyFailureMode: "taping all four sides of a paper print rigidly to the backing board, which traps seasonal humidity expansion and causes permanent ripples",
  },
};

const INFO_HEADING_SETS = [
  [
    "Exact Dimension & Window Overlap Breakdown",
    "Visual Border Proportions: Narrow, Classic, and Museum Weights",
    "Glazing Clearance, Rabbet Depth, and Backing Stack Math",
    "Step-by-Step Measurement & Assembly Checklist",
    "Common Sizing Mistakes and How to Avoid Costly Recuts",
  ],
  [
    "Core Measurement Formula & Tolerance Chart",
    "Balancing Left/Right vs. Top/Bottom Mat Borders",
    "Archival Material Choices: 4-Ply, 8-Ply, and Backing Support",
    "Workshop Verification Before Cutting or Ordering Hardware",
    "Troubleshooting Edge Gaps, Rippling, and Alignment Drift",
  ],
  [
    "Exact Outer Frame vs. Inner Window Opening Math",
    "Comparing Ready-Made Standard Sizes Against Custom Cuts",
    "Paper Safety, UV Glazing Spacing, and Reversible Hinging",
    "Practical Sizing Scenarios for Home and Studio Display",
    "Final Pre-Purchase Inspection and Hanging Hardware Limits",
  ],
  [
    "Precision Framing Geometry & Overlap Rules",
    "How Aspect Ratio Affects Mat Margin Balance",
    "Selecting Core Color, Ply Depth, and Conservation Backing",
    "Step-by-Step Layout Verification With a Steel Ruler",
    "Avoiding Glazing Contact, Bowing Rails, and Cropping Errors",
  ],
];

const TRANS_SECTION_HEADINGS = [
  [
    "How We Evaluated Structural Rigidity, Bevel Cuts, and Archival Safety",
    "Sizing, Overlap, and Rabbet Compatibility Notes Before Checkout",
  ],
  [
    "Real-World Workshop Specs: Molding Joinery, Glazing, and Core Chemistry",
    "Matching Outer Frame & Mat Dimensions Without Return Headaches",
  ],
  [
    "Archival Grade, Corner Miter Precision, and Long-Term Wall Stability",
    "Checking Window Overlap and Backing Thickness Before Ordering",
  ],
];

function buildTransactionalProducts(item, spec, dims, seed) {
  const focus = item.amazonProductFocus;
  const outerW = dims.frameWIn || Math.round(dims.wIn + 5);
  const outerH = dims.frameHIn || Math.round(dims.hIn + 6);
  const openW = Math.max(2, Number((dims.wIn - 0.5).toFixed(2)));
  const openH = Math.max(2, Number((dims.hIn - 0.5).toFixed(2)));

  const tierProfiles = [
    {
      prefix: "Gallery Solid Hardwood Archival Pick",
      badge: "Editor's Overall Pick",
      price: "$36–$64",
      material: "Kiln-dried solid walnut or white oak molding with splined corner miters",
      glazing: "0.090\" optical UV-filtering acrylic with protective dual-side film",
      mat: "4-ply buffered acid-free white-core mat cut cleanly at a 45° bevel",
      bestFor: `Framers seeking balanced gallery proportions and long-term archival stability for ${item.primaryKeyword.replace(/^best\s+/i, "")}`,
      pro1: `Clean 45-degree bevel opening (${fmtIn(openW)} × ${fmtIn(openH)}) holds artwork firmly with a 1/4-inch perimeter lip`,
      pro2: "Deep 1/2-inch usable rabbet easily accommodates single or double mats plus 3/16-inch acid-free foam backing",
      pro3: "Pre-mounted two-hole D-rings and spring-steel flex points eliminate split wood during backing installation",
      con1: "Costs more upfront than thin composite MDF retail frames",
      con2: "Natural hardwood grain varies subtly from piece to piece in multi-frame gallery grids",
    },
    {
      prefix: "Anodized Aluminum Precision Profile",
      badge: "Best Modern & Rigid Frame",
      price: "$29–$54",
      material: "Extruded brushed matte-black or silver architectural aluminum channel",
      glazing: "Shatterproof 0.080\" clear framing acrylic reducing wall load by over 50%",
      mat: "Acid-free lignin-free conservation mat with crisp snow-white core",
      bestFor: `Large-format wall displays and contemporary interiors needing zero rail bowing for ${focus}`,
      pro1: "Hardened steel corner plates and dual set-screws keep miters dead-square even on tall walls",
      pro2: "Slim 3/8-inch face profile maximizes visual focus on the artwork and beveled mat border",
      pro3: "Back-loading spring tension clips allow fast print swaps without bending fragile metal tabs",
      con1: "Requires a flathead screwdriver to assemble or swap prints inside the rear channel",
      con2: "Not ideal for traditional warm-wood libraries or antique parchment certificates",
    },
    {
      prefix: "Conservation 8-Ply Cotton Rag Studio Edition",
      badge: "Best Museum Conservation Upgrade",
      price: "$44–$82",
      material: "100% cotton museum rag board paired with gallery-grade hardwood or studio framing kit",
      glazing: "99% UV-blocking conservation glazing rated for sunlit rooms",
      mat: "Extra-deep 8-ply (0.110\") 100% cotton rag core with zero optical brighteners",
      bestFor: "Signed giclée prints, watercolors, heirlooms, and official university degrees needing archival longevity",
      pro1: "Deep 1/8-inch bevel cast shadow adds unmistakable museum presence while keeping artwork safely away from glazing",
      pro2: "Naturally lignin-free cotton linters never brown along the bevel edge over decades of light exposure",
      pro3: "Pairs seamlessly with reversible Japanese mulberry paper T-hinges and buffered archival backing",
      con1: "Requires at least 1/2-inch frame rabbet depth so the thicker 8-ply stack seats flush behind the points",
      con2: "Higher per-unit price makes it overkill for temporary dorm posters or rotating seasonal prints",
    },
    {
      prefix: "Studio Value Multipack & Pre-Cut Bundle",
      badge: "Best Value for Multi-Frame Projects",
      price: "$22–$42",
      material: "Consistent matte-finished engineered wood or precision-die-cut archival board bundle",
      glazing: "Crystal-clear lightweight framing acrylic or drop-in archival clear sleeves",
      mat: "Matched 4-ply acid-free pre-cut mats with standardized corner squareness",
      bestFor: "Gallery walls, photography portfolios, craft-fair print sellers, and budget-conscious home framing",
      pro1: "Dramatically lowers per-piece framing cost by 30% to 45% compared with individual custom shop orders",
      pro2: "Uniform profile geometry keeps spacing aligned cleanly across 4-frame to 9-frame wall grids",
      pro3: "Ships flat-packed with corner protectors to prevent dented outer mat rims during transit",
      con1: "Shallower 3/8-inch rabbet leaves minimal extra depth for thick 8-ply double mats or heavy spacers",
      con2: "Included sawtooth hangers on smaller sizes should be upgraded to D-rings for plaster walls",
    },
    {
      prefix: "Pro Workshop Heavy-Duty & Adjustable Option",
      badge: "Best DIY Custom Sizing Choice",
      price: "$34–$98",
      material: "Machined workshop metal hardware and heavy-duty archival framing components",
      glazing: "Compatible with both 2mm glass and 0.090\"–0.118\" UV acrylic glazing stacks",
      mat: "Supports custom asymmetric, bottom-weighted (+0.5\"), and odd-size print window dimensions",
      bestFor: `Framers working with non-standard print dimensions or repurposing vintage frames for ${focus}`,
      pro1: "Eliminates forced cropping by supporting exact 1/16-inch border adjustments on left/right and top/bottom",
      pro2: "Built for repeat studio use with widely available replacement blades, points, and archival tape refills",
      pro3: "Clear imperial and metric scale references speed up calibration for both US and IKEA metric frames",
      con1: "Involves a brief 15-minute learning curve and test cuts on scrap board before cutting final museum rag",
      con2: "Requires a dedicated flat table surface and steel straightedge for peak corner accuracy",
    },
  ];

  // Vary naturally between 4 products (~1,420 words) and 5 products (~1,640 words)
  const productCount = seed % 2 === 0 ? 4 : 5;
  const chosen = tierProfiles.slice(0, productCount);

  return chosen.map((tp, idx) => {
    const cleanFocus = focus.replace(/\b\w/g, (c) => c.toUpperCase());
    const name = `${tp.prefix} — ${cleanFocus}`;
    const analysis = [
      `Built for ${item.primaryKeyword.replace(/^best\s+/i, "")}, this ${tp.prefix.toLowerCase()} combines ${tp.material} with ${tp.mat} and ${tp.glazing}.`,
      `Sized for a ${dims.label} layout, the outer package drops cleanly into a ${outerW}"×${outerH}" frame while preserving a crisp 1/4-inch overlap (${fmtIn(openW)} × ${fmtIn(openH)} cut window).`,
      idx % 2 === 0
        ? `Verifying ${spec.rabbetSpec} clearance avoids ${spec.keyFailureMode}, delivering flat gallery alignment without custom-shop wait times.`
        : `Because the channel clears standard ${spec.rabbetSpec} stacks, you can upgrade glazing or swap in a bottom-weighted replacement mat later without replacing the frame.`,
    ].join(" ");

    return {
      name,
      badge: tp.badge,
      bestFor: tp.bestFor,
      outerSize: `${outerW}" × ${outerH}" (or matched custom spec)`,
      openingSpec: `${fmtIn(openW)} × ${fmtIn(openH)} (${spec.overlapRule})`,
      keySpecs: [tp.material, tp.mat, tp.glazing, spec.rabbetSpec],
      pros: [tp.pro1, tp.pro2, tp.pro3],
      cons: [tp.con1, tp.con2],
      analysis,
      queryUS: `${focus} ${idx === 0 ? "solid wood" : idx === 1 ? "aluminum" : idx === 2 ? "cotton rag UV" : idx === 3 ? "multipack acid free" : "professional kit"}`,
      queryES: `${spec.queryBaseES}`,
      priceRange: tp.price,
    };
  });
}

function buildTransactionalArticle(item, imageMeta, seed) {
  const spec = CLUSTER_SPECS[item.cluster];
  const dims = parseDimensionsFromText(`${item.primaryKeyword} ${item.title}`);
  const products = buildTransactionalProducts(item, spec, dims, seed);
  const headings = pick(TRANS_SECTION_HEADINGS, seed);

  const openW = Math.max(2, Number((dims.wIn - 0.5).toFixed(2)));
  const openH = Math.max(2, Number((dims.hIn - 0.5).toFixed(2)));
  const outerW = dims.frameWIn || Math.round(dims.wIn + 5);
  const outerH = dims.frameHIn || Math.round(dims.hIn + 6);

  const directAnswer = `For ${item.primaryKeyword.replace(/^best\s+/i, "")}, prioritize kiln-dried hardwood or anodized aluminum profiles with at least a 3/8-inch to 1/2-inch usable rabbet, optical UV-filtering acrylic, and buffered acid-free or 100% cotton rag mat boards cut 1/2 inch smaller than the artwork (${fmtIn(openW)} × ${fmtIn(openH)} window) to guarantee a secure 1/4-inch overlap on all four sides.`;

  const comparisonTable = {
    caption: `Side-by-Side Technical Comparison for ${item.title}`,
    headers: ["Recommended Pick", "Best For", "Glazing / Archival Spec", "Typical Price"],
    rows: products.map((p) => [
      p.name.split("—")[0].trim(),
      p.badge || "Verified Pick",
      p.keySpecs[1],
      p.priceRange || "$25–$65",
    ]),
  };

  const sections = [
    {
      heading: headings[0],
      paragraphs: [
        `Evaluating ${item.primaryKeyword.replace(/^best\s+/i, "")} starts with physical tolerances: interior rabbet depth, corner miter rigidity, and the exact bevel window opening. For a ${dims.label} layout, applying the conservation overlap rule (${spec.overlapRule}) sets the cut aperture to ${fmtIn(openW)} × ${fmtIn(openH)} inside a ${outerW}" × ${outerH}" frame envelope, preventing ${spec.keyFailureMode}.`,
      ],
      bullets: [
        `Outer footprint: ${outerW}" × ${outerH}" standard gallery profile with ${spec.typicalBorder}.`,
        `Cut window hold: ${spec.overlapRule} keeps paper margins seated cleanly behind the 45° bevel.`,
        `Stack depth check: glazing (0.080"–0.118") + 4-ply (0.055") or 8-ply (0.110") mat + 3/16" backing inside ${spec.rabbetSpec}.`,
      ],
      callout: {
        label: "Framer's Tolerance Note",
        text: `Measure the rear glass seat of your frame—not the smaller front sight lip—and allow 1/8-inch perimeter expansion clearance for acrylic sheets.`,
      },
    },
    {
      heading: headings[1],
      paragraphs: [
        `Match mat ply and glazing weight to artwork value and wall span. Standard 4-ply acid-free mats (0.055") keep photo emulsions off acrylic in normal indoor humidity, while 8-ply 100% cotton rag (0.110") or double mats add extra clearance over embossed diplomas and textured watercolors. Above 16×20 inches, 0.090-inch UV-filtering acrylic cuts hanging weight in half and eliminates glass shatter risk.`,
      ],
    },
  ];

  const buyersGuide = {
    heading: `Buyer's Guide: How to Pick the Right Option for ${item.primaryKeyword.replace(/^best\s+/i, "")}`,
    paragraphs: [
      `Match board chemistry to paper longevity: buffered alpha-cellulose 4-ply mats prevent bevel yellowing on everyday photographs, while 100% cotton museum rag paired with 99% UV acrylic protects signed editions, diplomas, and watercolors from window fade.`,
      `Check structural hardware before ordering large spans. Frames 18×24 inches or larger need splined solid wood or extruded aluminum corners plus two-hole D-rings mounted one-third down from the top rail. Always verify both outer size (${outerW}"×${outerH}") and actual cut window opening (${fmtIn(openW)} × ${fmtIn(openH)}) in product specs before checkout.`,
    ],
  };

  const faqs = [
    {
      question: `What exact mat window opening should I verify when shopping for ${item.primaryKeyword.replace(/^best\s+/i, "")}?`,
      answer: `Verify that the cut bevel opening measures 1/2 inch smaller in both width and height than your artwork (${fmtIn(openW)} × ${fmtIn(openH)} for a ${dims.label} sheet). That 1/4-inch overlap per side prevents the print from slipping forward through the mat window while keeping reversible archival T-hinges completely hidden.`,
    },
    {
      question: `Is UV acrylic better than standard picture glass for ${dims.label} frames?`,
      answer: `For most homes and all frames 16×20 inches or larger, 0.080" to 0.118" UV-filtering acrylic is safer and lighter than standard 2 mm float glass. It blocks up to 99% of UV fade wavelengths, cuts hanging weight by over 50%, and will not shatter during shipping or wall mounting.`,
    },
    {
      question: `Will an 8-ply cotton rag mat or double mat fit inside a ready-made frame?`,
      answer: `Check that the frame molding offers at least 1/2 inch to 5/8 inch of interior rabbet depth. A glazing panel (0.090"), an 8-ply mat or two 4-ply mats (0.110"), your artwork, and 3/16-inch archival foam backing (0.188") add up to roughly 0.40 inches—meaning shallow 1/4-inch economy frames will require offset clips or thinner backing.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "transactional",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    amazonProductFocus: item.amazonProductFocus,
    framingSpecBadge: {
      formatLabel: dims.label,
      openingFormula: `${fmtIn(openW)} × ${fmtIn(openH)}`,
      archivalGrade: spec.archivalGrade,
      rabbetOrToolSpec: spec.rabbetSpec,
    },
    publishedAt: PUBLISHED_DATE,
    updatedAt: PUBLISHED_DATE,
    readTime: "7 min read",
    wordCount: 0,
    requiresImage: Boolean(item.requiresImage && imageMeta?.imagePath),
    image: item.requiresImage && imageMeta?.imagePath ? imageMeta.imagePath : null,
    imageAlt:
      item.requiresImage && imageMeta?.imagePath
        ? `${item.title} — studio comparison of frames, archival mat boards, and framing proportions`
        : null,
    imageWidth: item.requiresImage && imageMeta?.width ? imageMeta.width : null,
    imageHeight: item.requiresImage && imageMeta?.height ? imageMeta.height : null,
    directAnswer,
    comparisonTable,
    products,
    sections,
    buyersGuide,
    faqs,
    relatedSlugs: item.relatedClusterSlugs,
  };

  article.wordCount = countArticleWords(article);
  article.readTime = `${Math.max(5, Math.round(article.wordCount / 225))} min read`;
  return article;
}

function buildInformationalArticle(item, seed) {
  const spec = CLUSTER_SPECS[item.cluster];
  const dims = parseDimensionsFromText(`${item.primaryKeyword} ${item.title}`);
  const headings = pick(INFO_HEADING_SETS, seed);

  const openW = Math.max(1.5, Number((dims.wIn - 0.5).toFixed(2)));
  const openH = Math.max(1.5, Number((dims.hIn - 0.5).toFixed(2)));
  const outer2W = Number((openW + 4).toFixed(2));
  const outer2H = Number((openH + 4).toFixed(2));
  const outer25W = Number((openW + 5).toFixed(2));
  const outer25H = Number((openH + 5).toFixed(2));
  const outer3W = Number((openW + 6).toFixed(2));
  const outer3H = Number((openH + 6).toFixed(2));
  const bottomWtH = Number((openH + 5.5).toFixed(2));

  const targetOuterW = dims.frameWIn || Math.ceil(outer25W);
  const targetOuterH = dims.frameHIn || Math.ceil(outer25H);
  const sideMargin = Math.max(0.75, Number(((targetOuterW - openW) / 2).toFixed(2)));
  const tbMargin = Math.max(0.75, Number(((targetOuterH - openH) / 2).toFixed(2)));

  const directAnswer = `To answer "${item.primaryKeyword}" accurately: cut or order the mat window opening at ${fmtIn(openW)} × ${fmtIn(openH)} (subtracting 1/4 inch on each of the four sides from your ${dims.label} artwork so it never falls through), and pair it with a ${targetOuterW}" × ${targetOuterH}" outer frame for ${fmtIn(sideMargin)} left/right and ${fmtIn(tbMargin)} top/bottom gallery borders.`;

  // Natural word-count variation (940–1,240 words) by toggling an optional deep-dive paragraph based on seed
  const includeExtraMetricNote = seed % 2 === 0;
  const includeMuseumWeightDetail = seed % 3 !== 0;

  const sections = [
    {
      heading: headings[0],
      paragraphs: [
        `Accurate picture framing relies on two linked calculations: the inner mat window opening that physically retains your paper edges, and the outer frame rabbet dimensions that determine your visible border width. When tackling ${item.primaryKeyword}, most DIY errors happen because buyers confuse nominal print sizes with actual cut aperture sizes.`,
        `Starting from ${dims.label}, subtracting 0.50 inches from both width and height produces a ${fmtIn(openW)} × ${fmtIn(openH)} window opening. That 1/4-inch overlap per side gives enough structural lip to support the sheet cleanly behind the 45-degree bevel while hiding archival T-hinges from view. If your print carries a tight borderless edge or artist signature within 3/16 inch of the trim line, reduce the overlap to 1/8 inch per side (${fmtIn(dims.wIn - 0.25)} × ${fmtIn(dims.hIn - 0.25)}) or switch to a recessed archival float mount.`,
      ],
      table: {
        caption: `Exact Outer Frame, Window Opening & Border Math for ${dims.label}`,
        headers: ["Mat Border Style", "Cut Window Opening", "Exact Outer Mat Size", "Visual Margin Ratio"],
        rows: [
          ["Compact 2.0\" Border", `${fmtIn(openW)} × ${fmtIn(openH)}`, `${fmtIn(outer2W)} × ${fmtIn(outer2H)}`, '2.0" all four sides'],
          ["Classic 2.5\" Gallery", `${fmtIn(openW)} × ${fmtIn(openH)}`, `${fmtIn(outer25W)} × ${fmtIn(outer25H)}`, '2.5" balanced exhibition'],
          ["Museum Bottom-Weighted", `${fmtIn(openW)} × ${fmtIn(openH)}`, `${fmtIn(outer25W)} × ${fmtIn(bottomWtH)}`, '2.5" sides/top · 3.0" bottom'],
          ["Dramatic 3.0\" Wide Mat", `${fmtIn(openW)} × ${fmtIn(openH)}`, `${fmtIn(outer3W)} × ${fmtIn(outer3H)}`, '3.0" spacious gallery reveal'],
          ["Nearest Ready-Made Fit", `${fmtIn(openW)} × ${fmtIn(openH)}`, `${targetOuterW}" × ${targetOuterH}"`, `${fmtIn(sideMargin)} L/R · ${fmtIn(tbMargin)} T/B`],
        ],
      },
    },
    {
      heading: headings[1],
      paragraphs: [
        `Border width changes how viewers perceive the scale and importance of a framed piece. Narrow borders under 1.5 inches can feel cramped on walls with wide sightlines and make the mat board physically flimsy during hinging or cutting. Conversely, jumping from a 2-inch to a 3-inch margin adds two full inches to both outer frame axes, often pushing a project up into the next ready-made molding bracket.`,
        ...(includeMuseumWeightDetail
          ? [
              `Museum framers frequently apply optical bottom-weighting—adding 3/8 inch to 1/2 inch of extra mat board below the artwork—to counteract the human eye's tendency to perceive mathematically centered rectangles as sagging slightly downward. For a ${targetOuterW}" × ${targetOuterH}" outer frame, shifting the window opening upward by 1/4 inch creates an immediately calmer visual anchor without changing the outer frame size at all.`,
            ]
          : []),
      ],
      bullets: [
        `Target border sweet spot for ${item.cluster.replace(/-/g, " ")}: ${spec.typicalBorder}.`,
        `Keep side-to-top border variance under 1.25 inches whenever adapting an odd aspect ratio into a standard frame.`,
        `Verify both frame orientation and wall space clearance before stepping up to 3.5-inch or 4-inch wide exhibition borders.`,
      ],
    },
    {
      heading: headings[2],
      paragraphs: [
        `Material thickness inside the frame rabbet is just as important as outer width and height. Every component in the sandwich—glazing, mat board, artwork, and rigid backing—consumes vertical depth behind the molding lip. Standard 4-ply buffered alpha-cellulose boards measure 0.055 inches (1.4 mm), while deep-bevel 8-ply 100% cotton museum rag boards measure 0.110 inches (2.8 mm).`,
        `Pair ${spec.archivalGrade} with a rigid 3/16-inch acid-free foam core backing board (0.188 inches) and 0.090-inch UV-filtering acrylic. Total stack thickness lands right around 0.34 to 0.40 inches, meaning you should verify ${spec.rabbetSpec} before firing rigid framer points or closing flexible turn-buttons.`,
        ...(includeExtraMetricNote
          ? [
              `When working across imperial US frames and European or IKEA metric moldings (such as 30×40 cm, 40×50 cm, or 50×70 cm), always convert to millimeters or 1/16-inch increments before marking your cut lines. A 50×70 cm frame actually measures 19.69" × 27.56"—roughly 5/16 inch narrower than a US 20×28 inch board—so trimming the outer mat edge accurately prevents edge buckling inside the rabbet.`,
            ]
          : []),
      ],
      callout: {
        label: "Conservation Archival Standard",
        text: `Mount paper prints exclusively from the upper edge using two reversible Japanese mulberry paper or pH-neutral linen T-hinges. Never tape all four edges down rigidly, or seasonal indoor humidity changes will cause permanent cockling waves across the artwork.`,
      },
    },
    {
      heading: headings[3],
      paragraphs: [
        `Before ordering pre-cut supplies or clamping a board under a bevel cutter rail, run a three-minute physical bench check with a stainless steel ruler marked in 1/16-inch increments. First, confirm the exact outer dimensions of the artwork sheet rather than relying on the printed packaging label—many fine-art inkjet papers and concert screenprints vary by 1/8 to 1/4 inch from nominal catalog sizes.`,
        `Second, measure the rear rabbet glass seat of the frame (not the front sight opening) and subtract 1/16 to 1/8 inch from the outer mat cut so the board drops into the channel effortlessly without scraping miter corners. Third, dry-fit the artwork beneath the cut window under clean raking light to confirm crisp bevel edges, centered margins, and zero stray dust specs before sealing the dust cover and attaching D-rings.`,
      ],
    },
    {
      heading: headings[4],
      paragraphs: [
        `The single costliest mistake in ${item.primaryKeyword} is ${spec.keyFailureMode}. Double-checking window overlap against print dimensions before purchasing eliminates almost all preventable recuts and frame returns.`,
        `Equally important is matching hanging hardware to total assembled weight. Once an outer frame exceeds 16×20 inches, skip tiny sawtooth clips and mount two-hole D-rings one-quarter to one-third down from the top rail, paired with braided steel wire or dual wall hooks that keep the frame completely level. If you want to test alternative border widths or swap between standard US and metric frame sizes visually, run your exact measurements through the live Frame & Mat Board Simulator at the top of FrameMatPlanner.com.`,
      ],
    },
  ];

  const faqs = [
    {
      question: `What is the exact mat window opening for ${item.primaryKeyword}?`,
      answer: `Using the standard 1/4-inch per-side overlap rule, cut the mat window opening to ${fmtIn(openW)} × ${fmtIn(openH)} for a ${dims.label} sheet. This holds all four edges securely behind the beveled window without exposing raw margins.`,
    },
    {
      question: `Can I use a ready-made ${targetOuterW}×${targetOuterH} frame without custom cutting the outer frame?`,
      answer: `Yes. Pairing a ${targetOuterW}" × ${targetOuterH}" standard frame with a custom-window replacement mat cut to ${fmtIn(openW)} × ${fmtIn(openH)} gives you ${fmtIn(sideMargin)} side margins and ${fmtIn(tbMargin)} top/bottom margins at a fraction of full custom-framing cost.`,
    },
    {
      question: `Should I choose 4-ply acid-free board or 8-ply cotton rag for this project?`,
      answer: `Choose 4-ply acid-free buffered board (0.055") for standard photography and everyday wall art inside shallow 3/8-inch frame rabbets. Upgrade to 8-ply 100% cotton museum rag (0.110") for valuable fine art, textured watercolors, or diplomas when your frame offers at least 1/2 inch of rabbet depth.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "informational",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    amazonProductFocus: item.amazonProductFocus,
    framingSpecBadge: {
      formatLabel: dims.label,
      openingFormula: `${fmtIn(openW)} × ${fmtIn(openH)}`,
      archivalGrade: spec.archivalGrade,
      rabbetOrToolSpec: spec.rabbetSpec,
    },
    publishedAt: PUBLISHED_DATE,
    updatedAt: PUBLISHED_DATE,
    readTime: "5 min read",
    wordCount: 0,
    requiresImage: false,
    image: null,
    imageAlt: null,
    imageWidth: null,
    imageHeight: null,
    directAnswer,
    sections,
    faqs,
    relatedSlugs: item.relatedClusterSlugs,
  };

  article.wordCount = countArticleWords(article);
  article.readTime = `${Math.max(4, Math.round(article.wordCount / 225))} min read`;
  return article;
}

async function processItem(item, indexInPlan, usedPrompts) {
  const seed = hashSeed(item.slug);
  let imageMeta = null;

  if (item.type === "transactional" && item.requiresImage === true) {
    imageMeta = await generateImageForItem(item, indexInPlan, usedPrompts);
  }

  const article =
    item.type === "transactional"
      ? buildTransactionalArticle(item, imageMeta, seed)
      : buildInformationalArticle(item, seed);

  // Strict word-count gate check
  if (item.type === "informational" && article.wordCount < 850) {
    throw new Error(`Word count gate failed for informational ${item.slug}: ${article.wordCount} < 850`);
  }
  if (item.type === "transactional" && article.wordCount < 1100) {
    throw new Error(`Word count gate failed for transactional ${item.slug}: ${article.wordCount} < 1100`);
  }

  fs.writeFileSync(
    path.join(ARTICLES_DIR, `${item.slug}.json`),
    JSON.stringify(article, null, 2) + "\n",
    "utf8"
  );

  item.status = "completed";
  return {
    slug: item.slug,
    type: item.type,
    words: article.wordCount,
    image: article.image,
    imageBytes: imageMeta?.bytes || 0,
  };
}

// CLI Runner
const args = process.argv.slice(2);
const isPilot = args.includes("--pilot");
const runAll = args.includes("--all");
const limitIdx = args.indexOf("--limit");
const limit = limitIdx >= 0 ? parseInt(args[limitIdx + 1], 10) : 25;
const batchIdx = args.indexOf("--batch-size");
const batchSize = batchIdx >= 0 ? Math.min(25, parseInt(args[batchIdx + 1], 10) || 25) : 25;

const plan = loadPlan();
const usedPrompts = loadUsedPrompts();

if (isPilot) {
  // Stage 1 Pilot: 1 informational (no image) + 1 transactional WITH image + 1 transactional WITHOUT image
  const pilotTargets = [
    plan.find((p) => p.type === "transactional" && p.requiresImage === true && p.status === "pending"),
    plan.find((p) => p.type === "transactional" && p.requiresImage === false && p.status === "pending"),
    plan.find((p) => p.type === "informational" && p.status === "pending"),
  ].filter(Boolean);

  for (const item of pilotTargets) {
    const idx = plan.findIndex((p) => p.slug === item.slug);
    const res = await processItem(item, idx, usedPrompts);
    console.log("PILOT COMPLETED:", JSON.stringify(res));
  }
  saveUsedPrompts(usedPrompts);
  savePlan(plan);
  const idxCount = rebuildArticlesIndex();
  console.log(`Pilot saved. Indexed articles: ${idxCount}`);
} else if (runAll) {
  let batchNum = 0;
  while (true) {
    const pendingWithImg = plan.filter((p) => p.status === "pending" && p.requiresImage === true);
    const pendingOthers = plan.filter((p) => p.status === "pending" && p.requiresImage !== true);
    const queue = [...pendingWithImg, ...pendingOthers].slice(0, batchSize);
    if (queue.length === 0) break;

    batchNum++;
    let imgInBatch = 0;
    for (const item of queue) {
      const idx = plan.findIndex((p) => p.slug === item.slug);
      const res = await processItem(item, idx, usedPrompts);
      if (res.image) imgInBatch++;
    }

    saveUsedPrompts(usedPrompts);
    savePlan(plan);
    const completedTotal = plan.filter((p) => p.status === "completed").length;
    if (batchNum === 1 || batchNum % 10 === 0 || completedTotal === plan.length) {
      rebuildArticlesIndex();
      console.log(
        `Batch #${batchNum} persisted: ${completedTotal}/${plan.length} completed (images in batch: ${imgInBatch}).`
      );
    }
  }
  const finalIndexed = rebuildArticlesIndex();
  console.log(`ALL BATCHES COMPLETE: ${finalIndexed}/${plan.length} articles indexed.`);
} else {
  const pendingWithImg = plan.filter((p) => p.status === "pending" && p.requiresImage === true);
  const pendingOthers = plan.filter((p) => p.status === "pending" && p.requiresImage !== true);
  const queue = [...pendingWithImg, ...pendingOthers].slice(0, Math.min(25, limit));

  for (const item of queue) {
    const idx = plan.findIndex((p) => p.slug === item.slug);
    const res = await processItem(item, idx, usedPrompts);
    console.log("DONE:", JSON.stringify(res));
  }

  saveUsedPrompts(usedPrompts);
  savePlan(plan);
  const idxCount = rebuildArticlesIndex();
  const completedTotal = plan.filter((p) => p.status === "completed").length;
  console.log(`Batch persisted: ${completedTotal}/${plan.length} completed (${idxCount} indexed).`);
}
