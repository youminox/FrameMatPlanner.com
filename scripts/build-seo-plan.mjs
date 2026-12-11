#!/usr/bin/env node
/**
 * Deterministic 2,100-URL Anti-Cannibalization SEO Plan Builder for FrameMatPlanner.com
 * Guarantees:
 * - EXACTLY 600 transactional items (minWords: 1100, targetWords: "1200-1800")
 * - EXACTLY 1,500 informational items (minWords: 850, targetWords: "900-1300", 0 images)
 * - EXACTLY 20 requiresImage: true flagship transactional items (2 per cluster)
 * - 0 duplicate slugs, primaryKeywords, titles, metaDescriptions, or SERP token-bag overlaps
 * - 0 orphan pages via guaranteed reciprocal cluster interlinking
 * - Compact 1-line-per-object JSON formatting in data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const OUT_PATH = path.join(process.cwd(), "data", "seo-plan.json");
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function normalizeBag(kw) {
  return kw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !["a", "an", "the", "for", "of", "to", "in", "on", "with", "and", "or"].includes(w))
    .sort()
    .join("|");
}

function clampMeta(str, maxLen = 155) {
  const clean = str.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).replace(/\s+\S*$/, "") + ".";
}

function clampTitle(str, maxLen = 68) {
  const clean = str.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, "");
}

// =========================================================================
// 20 DESIGNATED FLAGSHIP TRANSACTIONAL ITEMS WITH requiresImage: true (2 per cluster)
// =========================================================================
const FLAGSHIP_IMAGE_ITEMS = [
  // Cluster 1: print-to-frame-mat-sizing
  {
    cluster: "print-to-frame-mat-sizing",
    slug: "best-16x20-frames-with-11x14-mat",
    primaryKeyword: "best 16x20 frames with 11x14 mat",
    title: "Best 16x20 Frames With 11x14 Mat: Gallery Proportions Tested",
    metaDescription: "Compare the best 16x20 picture frames pre-fitted with acid-free 11x14 bevel mats, exact 10.5x13.5 window overlap, and hardwood vs aluminum rigidity.",
    amazonProductFocus: "16x20 solid wood picture frame matted to 11x14 acid free",
    uniqueVisualBrief: "Three 16x20 solid walnut and matte black gallery picture frames pre-fitted with crisp 11x14 white bevel mats hanging evenly on a sunlit plaster wall",
    secondaryKeywords: ["16x20 frame matted to 11x14", "10.5x13.5 mat opening", "2.5 inch border frame", "11x14 print frame review"],
  },
  {
    cluster: "print-to-frame-mat-sizing",
    slug: "best-11x14-frames-with-8x10-mat",
    primaryKeyword: "best 11x14 frames with 8x10 mat",
    title: "Best 11x14 Frames With 8x10 Mat: Top Tabletop & Wall Picks",
    metaDescription: "Review top 11x14 picture frames with pre-cut 8x10 acid-free mats (7.5x9.5 opening), comparing oak, matte black, and brushed metal moldings.",
    amazonProductFocus: "11x14 picture frame with 8x10 bevel mat acid free",
    uniqueVisualBrief: "Natural oak and satin black 11x14 matted frames displaying 8x10 portrait photographs styled atop a pale birch console table",
    secondaryKeywords: ["11x14 frame for 8x10 photo", "7.5x9.5 mat window", "8x10 matted tabletop frame", "acid free 11x14 frame"],
  },
  // Cluster 2: existing-frame-mat-fit
  {
    cluster: "existing-frame-mat-fit",
    slug: "best-custom-cut-replacement-mats-for-16x20-frames",
    primaryKeyword: "best custom cut replacement mats for 16x20 frames",
    title: "Best Custom-Cut Replacement Mats for 16x20 Frames Reviewed",
    metaDescription: "Upgrade existing 16x20 frames with precision acid-free replacement mat boards in custom window sizes, 4-ply bevels, and archival backing kits.",
    amazonProductFocus: "custom cut replacement acid free mat board 16x20 frame",
    uniqueVisualBrief: "Assortment of freshly cut 16x20 warm white and cream 4-ply replacement mat boards laid beside a vintage walnut picture frame on a craft table",
    secondaryKeywords: ["16x20 replacement mat board", "custom window mat insert", "upgrade old 16x20 frame", "acid free bevel mat"],
  },
  {
    cluster: "existing-frame-mat-fit",
    slug: "best-50x70-cm-frames-and-mats-for-ikea-wall-art",
    primaryKeyword: "best 50x70 cm frames and mats for ikea wall art",
    title: "Best 50x70 cm Frames & Replacement Mats for IKEA Wall Art",
    metaDescription: "Find exact 50x70 cm frames and acid-free replacement mats engineered for IKEA Ribba, Lomviken, and Rödalm metric interiors without edge gaps.",
    amazonProductFocus: "50x70 cm picture frame acid free mat board metric",
    uniqueVisualBrief: "Two Scandinavian natural birch 50x70 cm frames with crisp warm-white metric mat inserts mounted above a minimalist Nordic sofa",
    secondaryKeywords: ["50x70 cm replacement mat", "ikea ribba 50x70 mat", "metric picture frame mat", "40x50 cm print in 50x70 frame"],
  },
  // Cluster 3: photo-fine-art-framing
  {
    cluster: "photo-fine-art-framing",
    slug: "best-gallery-wall-matted-frame-sets",
    primaryKeyword: "best gallery wall matted frame sets",
    title: "Best Gallery Wall Matted Frame Sets for Balanced Photo Grids",
    metaDescription: "Compare matching 6-piece to 12-piece matted gallery wall frame sets with uniform molding depth, white-core mats, and wall hanging templates.",
    amazonProductFocus: "gallery wall matted picture frame set solid wood",
    uniqueVisualBrief: "Symmetrical six-frame matted gallery wall arrangement in matching matte black and natural oak frames displaying black-and-white architectural photos",
    secondaryKeywords: ["matted gallery wall set", "multi frame photo wall kit", "matching 8x10 11x14 frame set", "gallery grid frames"],
  },
  {
    cluster: "photo-fine-art-framing",
    slug: "best-13x19-fine-art-print-frames-with-mat",
    primaryKeyword: "best 13x19 fine art print frames with mat",
    title: "Best 13x19 Fine Art Print Frames With Archival Mat Tested",
    metaDescription: "Top 18x24 and 19x25 gallery frames matted for 13x19 Super B inkjet photography prints, featuring UV acrylic and 100% cotton rag borders.",
    amazonProductFocus: "18x24 picture frame matted to 13x19 fine art archival",
    uniqueVisualBrief: "Large dark walnut gallery frame displaying a richly toned 13x19 fine-art landscape print surrounded by a generous museum-white beveled mat",
    secondaryKeywords: ["13x19 photo frame with mat", "super b inkjet print frame", "18x24 frame for 13x19 print", "archival photography frame"],
  },
  // Cluster 4: diploma-certificate-document-framing
  {
    cluster: "diploma-certificate-document-framing",
    slug: "best-diploma-frames-with-double-mat-for-8-5x11-degrees",
    primaryKeyword: "best diploma frames with double mat for 8.5x11 degrees",
    title: "Best Diploma Frames With Double Mat for 8.5x11 Degrees",
    metaDescription: "Compare hardwood mahogany and cherry 8.5x11 diploma frames with gold-accented double conservation matting and UV-protective glazing.",
    amazonProductFocus: "mahogany diploma frame double mat 8.5x11 UV glass",
    uniqueVisualBrief: "Polished mahogany hardwood diploma frame featuring a crisp forest-green and gold double-bevel conservation mat resting in a walnut home library",
    secondaryKeywords: ["8.5x11 double mat diploma frame", "university degree frame mahogany", "certificate frame uv glazing", "gold accent double mat"],
  },
  {
    cluster: "diploma-certificate-document-framing",
    slug: "best-11x14-university-degree-frames-with-tassel-holder",
    primaryKeyword: "best 11x14 university degree frames with tassel holder",
    title: "Best 11x14 University Degree Frames With Tassel Holder",
    metaDescription: "Review dual-opening 11x14 graduation frames with deep tassel shadowbox pockets, acid-free double bevel mats, and real hardwood moldings.",
    amazonProductFocus: "11x14 graduation diploma frame with tassel holder double mat",
    uniqueVisualBrief: "Classic espresso-wood graduation frame displaying an 11x14 parchment certificate opening beside a recessed vertical tassel compartment on an oak desk",
    secondaryKeywords: ["11x14 diploma tassel frame", "graduation frame tassel box", "double opening degree frame", "archival diploma shadowbox"],
  },
  // Cluster 5: poster-movie-concert-art-framing
  {
    cluster: "poster-movie-concert-art-framing",
    slug: "best-24x36-poster-frames-wood-and-aluminum",
    primaryKeyword: "best 24x36 poster frames wood and aluminum",
    title: "Best 24x36 Poster Frames: Solid Wood & Aluminum Picks",
    metaDescription: "Side-by-side analysis of heavy-duty 24x36 wood and anodized aluminum poster frames that resist side-rail bowing with rigid shatterproof acrylic.",
    amazonProductFocus: "24x36 solid wood aluminum poster frame rigid acrylic",
    uniqueVisualBrief: "Tall 24x36 brushed anodized aluminum and solid walnut poster frames leaning cleanly against a loft brick wall displaying geometric fine art",
    secondaryKeywords: ["24x36 heavy duty poster frame", "non bowing 24x36 frame", "aluminum 24x36 frame", "large format art poster frame"],
  },
  {
    cluster: "poster-movie-concert-art-framing",
    slug: "best-18x24-concert-poster-frames-with-mat",
    primaryKeyword: "best 18x24 concert poster frames with mat",
    title: "Best 18x24 Concert Poster Frames With Archival Mat Compared",
    metaDescription: "Protect limited-edition 18x24 gig posters with 22x28 and 24x30 matted frames, UV acrylic glazing, and acid-free spacers that guard screenprint ink.",
    amazonProductFocus: "22x28 24x30 frame matted for 18x24 concert poster UV",
    uniqueVisualBrief: "Bold silkscreened 18x24 abstract concert poster framed inside a matte black 24x30 gallery frame with a dramatic charcoal bevel mat in a music lounge",
    secondaryKeywords: ["18x24 gig poster frame", "22x28 frame with 18x24 mat", "screenprint poster framing", "uv concert poster frame"],
  },
  // Cluster 6: pre-cut-mats-archival-boards
  {
    cluster: "pre-cut-mats-archival-boards",
    slug: "best-acid-free-pre-cut-mat-board-variety-packs",
    primaryKeyword: "best acid free pre cut mat board variety packs",
    title: "Best Acid-Free Pre-Cut Mat Board Variety Packs for Artists",
    metaDescription: "Compare 10-pack to 50-pack 4-ply acid-free pre-cut mat board bundles with matching backing boards and crystal-clear bags for craft fairs and studios.",
    amazonProductFocus: "acid free pre-cut mat board pack with backing boards clear bags",
    uniqueVisualBrief: "Fanned fan-out stack of crisp white-core 4-ply pre-cut mat boards alongside matching white backing boards on a bright printmaker workbench",
    secondaryKeywords: ["bulk pre cut mat boards", "art show mat board pack", "4-ply white core mats", "mats with backing and bags"],
  },
  {
    cluster: "pre-cut-mats-archival-boards",
    slug: "best-8-ply-museum-cotton-rag-mat-boards",
    primaryKeyword: "best 8 ply museum cotton rag mat boards",
    title: "Best 8-Ply Museum Cotton Rag Mat Boards for Fine Art",
    metaDescription: "Test 100% cotton 8-ply (1/8-inch) conservation mat boards delivering deep dramatic bevel shadows and museum-grade lignin-free art preservation.",
    amazonProductFocus: "8-ply 100 percent cotton museum rag mat board uncut archival",
    uniqueVisualBrief: "Macro close-up angle of thick 8-ply 100-percent cotton museum rag mat boards stacked cleanly showing deep dramatic 45-degree beveled edges",
    secondaryKeywords: ["8-ply cotton rag mat", "museum conservation mat board", "deep bevel mat board", "lignin free cotton mat"],
  },
  // Cluster 7: mat-cutters-blades-cutting-tools
  {
    cluster: "mat-cutters-blades-cutting-tools",
    slug: "best-mat-cutters-for-home-framing-logan-compared",
    primaryKeyword: "best mat cutters for home framing logan compared",
    title: "Best Mat Cutters for Home Framing: Logan Systems Compared",
    metaDescription: "Compare Logan 301-1 Compact Classic, 450-1 Artist Elite, and Simplex board-mounted bevel mat cutters on rail rigidity, stops, and blade accuracy.",
    amazonProductFocus: "Logan Compact Classic Artist Elite board mounted mat cutter",
    uniqueVisualBrief: "Board-mounted precision 45-degree bevel mat cutter with hinged aluminum guide rail positioned over a fresh white mat board on a wooden studio bench",
    secondaryKeywords: ["logan 301-1 vs 450-1", "board mounted mat cutter", "diy bevel mat cutter", "home picture framing cutter"],
  },
  {
    cluster: "mat-cutters-blades-cutting-tools",
    slug: "best-handheld-bevel-mat-cutters-and-straightedges",
    primaryKeyword: "best handheld bevel mat cutters and straightedges",
    title: "Best Handheld Bevel Mat Cutters & Channeled Straightedges",
    metaDescription: "Review pull-style 45-degree handheld bevel mat cutters paired with non-slip channeled aluminum straightedges and self-healing cutting mats.",
    amazonProductFocus: "handheld 45 degree bevel mat cutter channeled aluminum straightedge",
    uniqueVisualBrief: "Handheld metal 45-degree bevel mat cutter sliding neatly along a brushed non-slip aluminum straightedge over a dark green self-healing workbench mat",
    secondaryKeywords: ["handheld mat cutter 45 degree", "logan 2000 push cutter", "adapt a rule straightedge", "bevel cutter replacement blades"],
  },
  // Cluster 8: glazing-acrylic-uv-glass
  {
    cluster: "glazing-acrylic-uv-glass",
    slug: "best-uv-protective-acrylic-glazing-sheets-for-frames",
    primaryKeyword: "best uv protective acrylic glazing sheets for frames",
    title: "Best UV-Protective Acrylic Glazing Sheets for Picture Frames",
    metaDescription: "Compare 99% UV-filtering optical framing acrylic panels in 0.080\" and 0.118\" thicknesses for shatterproof, museum-grade sunlight fade protection.",
    amazonProductFocus: "UV protective framer acrylic glazing replacement sheet picture frame",
    uniqueVisualBrief: "Crystal-clear optical UV-filtering acrylic glazing sheet with corner film peeled back resting beside a matte walnut frame in natural window light",
    secondaryKeywords: ["uv framing acrylic sheet", "99 percent uv plexiglass", "shatterproof frame glass replacement", "0.090 inch framer acrylic"],
  },
  {
    cluster: "glazing-acrylic-uv-glass",
    slug: "best-non-glare-framer-acrylic-replacement-panels",
    primaryKeyword: "best non glare framer acrylic replacement panels",
    title: "Best Non-Glare Framer Acrylic Replacement Panels Tested",
    metaDescription: "Evaluate etched matte non-glare acrylic panels for sunny rooms, comparing glare reduction, color sharpness, and safe spacing over dark mats.",
    amazonProductFocus: "non glare matte acrylic glazing panel picture frame replacement",
    uniqueVisualBrief: "Framed botanical print glazed with fine matte non-glare acrylic hanging smoothly beside a tall bright sunlit window with zero distracting reflection",
    secondaryKeywords: ["non glare plexiglass for frames", "anti reflective frame acrylic", "matte glazing picture frame", "glare free art frame sheet"],
  },
  // Cluster 9: canvas-shadowbox-specialty-framing
  {
    cluster: "canvas-shadowbox-specialty-framing",
    slug: "best-canvas-floater-frames-for-1-5-inch-deep-gallery-wraps",
    primaryKeyword: "best canvas floater frames for 1.5 inch deep gallery wraps",
    title: "Best Canvas Floater Frames for 1.5-Inch Deep Gallery Wraps",
    metaDescription: "Compare deep-rabbet hardwood and metal canvas floater frames that deliver a crisp 1/4-inch shadow reveal around 1.5-inch stretched canvases.",
    amazonProductFocus: "1.5 inch deep wood canvas floater frame gallery wrap",
    uniqueVisualBrief: "Corner detail of a textured abstract painting on 1.5-inch stretched canvas seated cleanly inside a warm walnut floater frame with a 1/4-inch shadow gap",
    secondaryKeywords: ["1.5 inch canvas floater frame", "gallery wrap floater frame", "shadow gap canvas frame", "deep rabbet floater molding"],
  },
  {
    cluster: "canvas-shadowbox-specialty-framing",
    slug: "best-vinyl-record-frames-with-mat-for-12-inch-lps",
    primaryKeyword: "best vinyl record frames with mat for 12 inch lps",
    title: "Best Vinyl Record Frames With Mat for 12-Inch LP Displays",
    metaDescription: "Review double-opening and single-jacket 12x12 vinyl LP frames with acid-free beveled mats, deep rabbets for gatefolds, and UV acrylic fronts.",
    amazonProductFocus: "vinyl record frame with mat 12 inch LP album display",
    uniqueVisualBrief: "Double-opening black wood vinyl display frame showcasing a colorful square LP jacket beside a glossy black 12-inch record in a crisp white mat",
    secondaryKeywords: ["12x12 vinyl lp frame", "double opening record frame", "gatefold album frame depth", "matted record wall display"],
  },
  // Cluster 10: mounting-hinging-hanging-hardware
  {
    cluster: "mounting-hinging-hanging-hardware",
    slug: "best-archival-hinging-tapes-for-mounting-art-to-mats",
    primaryKeyword: "best archival hinging tapes for mounting art to mats",
    title: "Best Archival Hinging Tapes for Mounting Art to Mats",
    metaDescription: "Compare pH-neutral linen gummed tapes, Japanese mulberry paper hinges, and reversible framing adhesives that hold artwork flat without staining.",
    amazonProductFocus: "acid free archival linen hinging tape framing mounting art",
    uniqueVisualBrief: "Overhead studio bench view of neutral white linen hinging tape roll, bone folder, and reversible T-hinge strips arranged cleanly on archival backing board",
    secondaryKeywords: ["acid free framing tape", "linen hinging tape art", "japanese mulberry T hinge", "reversible archival mounting tape"],
  },
  {
    cluster: "mounting-hinging-hanging-hardware",
    slug: "best-framer-point-drivers-and-heavy-duty-hanging-kits",
    primaryKeyword: "best framer point drivers and heavy duty hanging kits",
    title: "Best Framer Point Drivers & Heavy-Duty Hanging Kits",
    metaDescription: "Review manual Logan and Fletcher point drivers, flexible vs rigid framing points, heavy-duty D-rings, braided steel wire, and drywall anchors.",
    amazonProductFocus: "framer point driver tool flexible points D-ring picture hanging kit",
    uniqueVisualBrief: "Manual framer point driver tool beside neatly sorted brass D-rings, braided steel picture wire coil, and rigid framing points on a workshop bench",
    secondaryKeywords: ["logan point driver review", "rigid vs flexible frame points", "heavy duty d-ring frame hardware", "braided picture hanging wire"],
  },
];

// =========================================================================
// CLUSTER TARGETS (EXACT SUM: 600 Transactional, 1500 Informational, 20 Images)
// =========================================================================
const TARGETS = {
  "print-to-frame-mat-sizing": { trans: 70, info: 220 },
  "existing-frame-mat-fit": { trans: 55, info: 170 },
  "photo-fine-art-framing": { trans: 70, info: 160 },
  "diploma-certificate-document-framing": { trans: 60, info: 140 },
  "poster-movie-concert-art-framing": { trans: 65, info: 150 },
  "pre-cut-mats-archival-boards": { trans: 70, info: 150 },
  "mat-cutters-blades-cutting-tools": { trans: 60, info: 145 },
  "glazing-acrylic-uv-glass": { trans: 45, info: 125 },
  "canvas-shadowbox-specialty-framing": { trans: 55, info: 120 },
  "mounting-hinging-hanging-hardware": { trans: 50, info: 120 },
};

// Orthogonal non-overlapping candidate generators per cluster
function buildClusterCandidates(clusterId) {
  const trans = [];
  const info = [];

  if (clusterId === "print-to-frame-mat-sizing") {
    const printPairs = [
      ["4x6", "8x10", "2 inch"], ["5x7", "8x10", "1.5 inch"], ["5x7", "11x14", "3 inch"],
      ["6x8", "11x14", "2.5 inch"], ["8x10", "12x16", "2 inch"], ["8x10", "16x20", "4 inch"],
      ["8x12", "12x18", "2 inch"], ["9x12", "14x18", "2.5 inch"], ["9x12", "16x20", "3.5 inch"],
      ["10x10", "14x14", "2 inch"], ["10x13", "16x20", "3 inch"], ["11x14", "18x24", "3.5 inch"],
      ["11x17", "16x22", "2.5 inch"], ["12x12", "16x16", "2 inch"], ["12x16", "18x24", "3 inch"],
      ["12x18", "18x24", "3 inch"], ["13x19", "18x24", "2.5 inch"], ["14x18", "20x24", "3 inch"],
      ["16x20", "20x24", "2 inch"], ["16x20", "22x28", "3 inch"], ["16x24", "24x32", "4 inch"],
      ["18x24", "24x30", "3 inch"], ["20x24", "24x30", "2 inch"], ["20x30", "26x36", "3 inch"],
      ["A4", "11x14", "1.5 inch"], ["A3", "16x20", "2 inch"], ["A2", "20x28", "2 inch"],
      ["6x18 panoramic", "10x22", "2 inch"], ["8x24 panoramic", "12x28", "2 inch"],
      ["10x30 panoramic", "14x34", "2 inch"], ["12x36 panoramic", "16x40", "2 inch"],
      ["8x8 square", "12x12", "2 inch"], ["14x14 square", "20x20", "3 inch"], ["16x16 square", "22x22", "3 inch"],
      ["20x20 square", "26x26", "3 inch"], ["7x10 print", "11x14", "2 inch"], ["8.5x14 legal", "14x20", "2.75 inch"],
      ["11x16 print", "16x20", "2.5 inch"], ["15x20 print", "20x26", "2.5 inch"], ["18x18 square", "24x24", "3 inch"],
    ];
    const styles = ["solid wood", "matte black aluminum", "natural oak", "walnut gallery", "brushed gold"];
    for (const [p, f, b] of printPairs) {
      trans.push({
        kw: `best ${f} frames with ${p} mat`,
        title: `Best ${f.toUpperCase()} Frames With ${p.toUpperCase()} Mat (${b} Border)`,
        desc: `Compare top ${f} ready-made frames pre-matted for ${p} prints with exact window overlap, ${b} borders, and acid-free bevel cores.`,
        focus: `${f} picture frame matted to ${p} acid free`,
      });
    }
    for (let i = 0; i < 35; i++) {
      const [p, f] = printPairs[i % printPairs.length];
      const st = styles[i % styles.length];
      trans.push({
        kw: `best ${st} ${f} frame for ${p} print`,
        title: `Best ${st.replace(/\b\w/g, (c) => c.toUpperCase())} ${f} Frame for ${p} Prints`,
        desc: `Hands-on comparison of ${st} ${f} frames engineered for matted ${p} artwork with rigid corner miters and UV acrylic.`,
        focus: `${st} ${f} frame matted ${p}`,
      });
    }

    const infoSizes = [
      "4x6", "5x7", "6x8", "6x9", "7x9", "7x10", "8x8", "8x10", "8x12", "8.5x11",
      "9x12", "10x10", "10x12", "10x13", "10x15", "11x14", "11x17", "12x12", "12x15", "12x16",
      "12x18", "13x19", "14x14", "14x18", "14x20", "15x20", "16x16", "16x20", "16x24", "17x22",
      "18x18", "18x24", "20x20", "20x24", "20x30", "22x28", "24x30", "24x36", "A5", "A4",
      "A3", "A2", "A1", "30x40 cm", "40x50 cm", "50x70 cm", "60x90 cm", "6x18 panoramic",
      "8x24 panoramic", "10x30 panoramic", "12x36 panoramic", "5x15 panoramic", "4x12 panoramic",
      "11x11 square", "15x15 square", "24x24 square",
    ];
    const angles = [
      { pat: (s) => `what size frame for ${s} print with mat`, t: (s) => `What Size Frame for a ${s} Print With a Mat? Exact Chart`, d: (s) => `Exact outer frame sizes, 1/4-inch window overlap math, and standard border pairings for framing a ${s} print with a mat.` },
      { pat: (s) => `mat window opening size for ${s} print`, t: (s) => `Exact Mat Window Opening Size for a ${s} Print (Overlap Math)`, d: (s) => `Calculate the precise cut window opening for a ${s} print so the beveled mat overlaps safely without exposing raw paper edges.` },
      { pat: (s) => `2 inch vs 3 inch mat border for ${s} artwork`, t: (s) => `2-Inch vs 3-Inch Mat Border Proportions for ${s} Artwork`, d: (s) => `Compare 2-inch, 2.5-inch, and 3-inch mat border visual balance and outer frame jump costs for ${s} prints.` },
      { pat: (s) => `bottom weighted museum mat dimensions for ${s} print`, t: (s) => `Bottom-Weighted Museum Mat Dimensions for a ${s} Print`, d: (s) => `Step-by-step bottom-weighted mat border formulas adding optical gravity balance to ${s} framed artwork.` },
    ];
    for (const ang of angles) {
      for (const s of infoSizes) {
        info.push({
          kw: ang.pat(s),
          title: ang.t(s),
          desc: ang.d(s),
          focus: `${s} matted picture frame acid free`,
        });
      }
    }
  } else if (clusterId === "existing-frame-mat-fit") {
    const existingFrames = [
      "8x10", "9x12", "11x14", "12x16", "14x18", "16x20", "18x24", "20x24", "20x30", "22x28",
      "24x30", "24x36", "30x40 cm", "40x50 cm", "50x70 cm", "61x91.5 cm", "12x12", "16x16", "20x20",
    ];
    const targetPrints = [
      "5x7", "6x8", "8x10", "8.5x11", "9x12", "10x13", "11x14", "12x16", "12x18", "13x19", "16x20", "A4", "A3",
    ];
    for (const f of existingFrames) {
      for (const p of targetPrints.slice(0, 4)) {
        if (f === p) continue;
        trans.push({
          kw: `best ${f} replacement mat cut for ${p} print`,
          title: `Best ${f} Replacement Mat Cut for ${p} Prints Compared`,
          desc: `Compare precision acid-free ${f} outer replacement mats with ${p} openings to repurpose an existing ${f} frame cleanly.`,
          focus: `${f} replacement mat board ${p} opening`,
        });
      }
    }
    const infoAngles = [
      { pat: (f, p) => `how to fit ${p} print in existing ${f} frame with mat`, t: (f, p) => `How to Fit a ${p} Print in an Existing ${f} Frame With a Mat`, d: (f, p) => `Exact left, right, top, and bottom mat border widths and cut window opening to center a ${p} print inside a ${f} frame.` },
      { pat: (f, p) => `unequal mat borders for ${p} artwork in ${f} frame`, t: (f, p) => `Calculating Unequal Mat Borders for ${p} Art in a ${f} Frame`, d: (f, p) => `Avoid awkward narrow margins when placing a ${p} aspect-ratio print inside an existing ${f} frame with balanced border math.` },
    ];
    for (const f of existingFrames) {
      for (const p of targetPrints) {
        if (f === p) continue;
        for (const a of infoAngles) {
          info.push({
            kw: a.pat(f, p),
            title: a.t(f, p),
            desc: a.d(f, p),
            focus: `${f} custom replacement mat ${p}`,
          });
        }
      }
    }
  } else if (clusterId === "photo-fine-art-framing") {
    const subjects = [
      "black and white portrait photography", "3:2 dslr landscape photo", "4:5 medium format print",
      "signed giclee fine art print", "deckle edge watercolor paper", "charcoal and pastel drawing",
      "linocut block print", "risograph art print", "cyanotype handmade print", "polaroid and instax collage",
      "wedding portrait photo", "newborn nursery photography", "travel photography triptych", "botanical illustration print",
      "architectural sketch drawing", "ink wash painting", "silver gelatin darkroom print", "panoramic mountain photo",
      "square instagram photo grid", "vintage family heirloom photo", "metal print float mount", "japanese woodblock ukiyo-e print",
      "acrylic on paper study", "colored pencil botanical art", "etching and intaglio print", "screenprint edition art",
      "17x22 fine art inkjet sheet", "12x18 full frame dslr print", "8x12 uncropped 3:2 photo", "16x24 large landscape photo",
      "6x9 small dslr photo", "10x15 uncropped photography", "11x14 darkroom fiber print", "20x30 gallery exhibition photo",
    ];
    const transMods = [
      { kw: (s) => `best matted frame for ${s}`, t: (s) => `Best Matted Frame for ${s.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (s) => `Compare archival matted frames engineered for ${s} with acid-free bevel borders, UV protection, and gallery profiles.` },
      { kw: (s) => `best archival mat board for ${s}`, t: (s) => `Best Archival Mat Board for ${s.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (s) => `Review top 4-ply and 8-ply cotton rag mat boards tailored to preserve and display ${s} without edge yellowing.` },
      { kw: (s) => `best gallery wall frame kit for ${s}`, t: (s) => `Best Gallery Wall Frame Kit for ${s.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (s) => `Side-by-side comparison of multi-frame gallery kits sized for ${s} with matching bevel cores and templates.` },
    ];
    for (const m of transMods) {
      for (const s of subjects) {
        trans.push({ kw: m.kw(s), title: m.t(s), desc: m.d(s), focus: `archival frame mat ${s}` });
      }
    }
    const infoMods = [
      { kw: (s) => `how to choose mat border width for ${s}`, t: (s) => `How to Choose the Ideal Mat Border Width for ${s}`, d: (s) => `Proportional border ratios, window overlap rules, and frame pairing recommendations for ${s}.` },
      { kw: (s) => `framing ${s} without cropping image edges`, t: (s) => `Framing ${s} Without Cropping Edges: Exact Window Math`, d: (s) => `Calculate reveal margins, signature clearance, and float-mount options when framing ${s}.` },
      { kw: (s) => `white vs cream vs black mat for ${s}`, t: (s) => `White vs Cream vs Black Mat Board for ${s}: Contrast Guide`, d: (s) => `Match paper base warmth, bevel core color, and tonal contrast when choosing a mat for ${s}.` },
      { kw: (s) => `archival conservation framing checklist for ${s}`, t: (s) => `Archival Conservation Framing Checklist for ${s}`, d: (s) => `Prevent fading, paper buckling, and acid burn with reversible mounting and UV glazing for ${s}.` },
      { kw: (s) => `glazing spacing and rabbet depth for ${s}`, t: (s) => `Glazing Spacing & Rabbet Depth Rules for ${s}`, d: (s) => `Compute safe air-gap clearance and frame rabbet depth so ${s} never contacts glass or acrylic.` },
    ];
    for (const m of infoMods) {
      for (const s of subjects) {
        info.push({ kw: m.kw(s), title: m.t(s), desc: m.d(s), focus: `archival frame ${s}` });
      }
    }
  } else if (clusterId === "diploma-certificate-document-framing") {
    const docs = [
      "8.5x11 bachelor diploma", "11x14 university degree", "12x15 college diploma", "14x17 medical school degree",
      "16x20 law school diploma", "10x13 doctoral phd degree", "8x10 nursing certificate", "9x12 master degree diploma",
      "11x14 mba degree", "8.5x11 bar admission license", "8.5x11 cpa accounting license", "8.5x11 professional engineer certificate",
      "11x14 architectural license", "8.5x11 real estate broker license", "8.5x11 marriage certificate", "8.5x14 long legal certificate",
      "8.5x11 military commission certificate", "11x14 eagle scout certificate", "8.5x11 pilot aviation license",
      "10x12 seminary ordination degree", "11x14 dental dds diploma", "12x16 veterinary dvm degree", "11x14 pharmacy pharmd diploma",
      "8.5x11 teaching credential", "8.5x11 notary public commission", "11x14 corporate award plaque", "10x14 antique family deed",
      "8.5x11 citizenship naturalization certificate", "11x14 honor society certificate", "14x17 executive fellowship diploma",
    ];
    const tMods = [
      { kw: (d) => `best hardwood frame with double mat for ${d}`, t: (d) => `Best Hardwood Double-Mat Frame for ${d.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (d) => `Compare solid mahogany, cherry, and walnut frames with double conservation matting tailored for a ${d}.` },
      { kw: (d) => `best uv acrylic preservation frame for ${d}`, t: (d) => `Best UV Preservation Frame for ${d.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (d) => `Protect ink signatures and embossed foil seals on your ${d} with 99% UV acrylic frames and acid-free mats.` },
    ];
    for (const m of tMods) {
      for (const d of docs) {
        trans.push({ kw: m.kw(d), title: m.t(d), desc: m.d(d), focus: `hardwood diploma frame double mat ${d}` });
      }
    }
    const iMods = [
      { kw: (d) => `what size frame and mat opening for ${d}`, t: (d) => `Exact Frame Size & Mat Opening for a ${d}`, d: (d) => `Outer frame measurements, double-mat reveal spacing, and safe seal clearance for framing a ${d}.` },
      { kw: (d) => `double mat reveal width for ${d}`, t: (d) => `Double Mat Accent Reveal Math for a ${d}`, d: (d) => `Calculate top mat borders and 3/16-inch to 1/4-inch bottom mat accent reveals for a ${d}.` },
      { kw: (d) => `how to mount ${d} without damaging embossed seal`, t: (d) => `How to Mount a ${d} Without Flattening Embossed Seals`, d: (d) => `Use reversible archival hinges, deep 8-ply spacing, and buffered backing to preserve a ${d}.` },
      { kw: (d) => `school color double mat combinations for ${d}`, t: (d) => `Formal Double Mat Color Pairings for a ${d}`, d: (d) => `Pair black, navy, forest green, or museum cream top mats with gold or crimson inner bevels for a ${d}.` },
      { kw: (d) => `rabbet depth check for double matted ${d}`, t: (d) => `Rabbet Depth & Backing Stack Check for a ${d}`, d: (d) => `Ensure your frame molding rabbet clears UV glazing, two 4-ply mats, heavy parchment, and backing for a ${d}.` },
    ];
    for (const m of iMods) {
      for (const d of docs) {
        info.push({ kw: m.kw(d), title: m.t(d), desc: m.d(d), focus: `diploma frame ${d}` });
      }
    }
  } else if (clusterId === "poster-movie-concert-art-framing") {
    const posters = [
      "18x24 gig concert poster", "24x36 standard movie poster", "27x40 theatrical one-sheet poster", "27x41 vintage movie one-sheet",
      "11x17 tabloid comic poster", "12x24 tall concert foil poster", "16x24 screenprint rock poster", "18x36 panoramic film poster",
      "20x30 museum exhibition poster", "22x28 lobby card display poster", "24x32 european art poster", "50x70 cm gallery poster",
      "61x91.5 cm maxi music poster", "70x100 cm italian film poster", "13x19 indie band print", "14x22 window card poster",
      "19x25 french exhibition poster", "20x28 travel destination poster", "24x24 square album poster", "30x40 british quad movie poster",
      "36x24 horizontal landscape poster", "12x36 panoramic concert triptych", "18x24 glow in dark silkscreen", "24x36 metallic ink poster",
      "16x20 vintage national park poster", "20x26 art nouveau poster", "22x34 classic dorm poster", "27x39 modern imax poster",
      "11x17 anime wall print", "18x24 sports stadium poster", "24x36 architectural blueprint poster", "30x42 oversized subway map",
    ];
    const tMods = [
      { kw: (p) => `best non bowing frame for ${p}`, t: (p) => `Best Rigid Non-Bowing Frame for ${p.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (p) => `Compare anodized aluminum and solid hardwood frames built to hold a ${p} flat without side-rail sag.` },
      { kw: (p) => `best matted gallery frame for ${p}`, t: (p) => `Best Matted Gallery Frame for ${p.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (p) => `Upgrade a ${p} from bare edge framing to a museum-matted presentation with UV acrylic and rigid backing.` },
    ];
    for (const m of tMods) {
      for (const p of posters) {
        trans.push({ kw: m.kw(p), title: m.t(p), desc: m.d(p), focus: `rigid poster frame uv acrylic ${p}` });
      }
    }
    const iMods = [
      { kw: (p) => `what size frame with mat for ${p}`, t: (p) => `What Size Frame With Mat Fits a ${p}? Sizing Guide`, d: (p) => `Calculate outer frame dimensions, minimum 2-inch border stiffness, and window overlap for a ${p}.` },
      { kw: (p) => `how to prevent rippling in a framed ${p}`, t: (p) => `How to Stop Paper Waviness & Rippling in a ${p}`, d: (p) => `Control seasonal humidity expansion, hinge tension, and backing pressure for a large ${p}.` },
      { kw: (p) => `acrylic thickness guide for ${p}`, t: (p) => `Acrylic Glazing Thickness Guide for a ${p}`, d: (p) => `Compare 0.060", 0.090", and 0.118" UV acrylic deflection and weight savings on a ${p}.` },
      { kw: (p) => `aluminum vs wood frame rigidity for ${p}`, t: (p) => `Aluminum vs Solid Wood Frame Rigidity for a ${p}`, d: (p) => `Analyze corner hardware strength, weight load, and long-term bow resistance for a ${p}.` },
      { kw: (p) => `framing ${p} with spacers instead of mat`, t: (p) => `Framing a ${p} With Frame Spacers vs a Mat Board`, d: (p) => `Keep silkscreen ink off acrylic glazing while displaying full-bleed borders on a ${p}.` },
    ];
    for (const m of iMods) {
      for (const p of posters) {
        info.push({ kw: m.kw(p), title: m.t(p), desc: m.d(p), focus: `poster frame ${p}` });
      }
    }
  } else if (clusterId === "pre-cut-mats-archival-boards") {
    const boardTypes = [
      "4-ply acid free white core", "8-ply deep bevel museum rag", "black core contrast bevel", "cream core vintage warm",
      "100 percent cotton rag conservation", "buffered alpha cellulose", "unbuffered rag for cyanotypes", "double pre-cut white on black",
      "double pre-cut cream on gold", "linen wrapped fabric mat", "suede textured collector mat", "oval window pre-cut mat",
      "multi-opening collage 3-window mat", "multi-opening 4-window gallery mat", "float mount archival backing board",
      "3/16 inch acid free foam core", "1/8 inch conservation corrugated backing", "32x40 full uncut mat board sheet",
      "16x20 bulk 25-pack pre-cut mats", "11x14 bulk 25-pack pre-cut mats", "8x10 craft fair mat and bag kit",
      "12x16 studio portfolio mat bundle", "5x7 greeting card display mat", "18x24 oversized pre-cut mat",
      "20x24 wide border exhibition mat", "square 12x12 pre-cut mat", "square 16x16 pre-cut mat", "metric 30x40 cm pre-cut mat",
      "metric 40x50 cm pre-cut mat", "metric 50x70 cm pre-cut mat", "6-ply mid-depth rag mat board", "12-ply ultra-deep gallery mat",
      "charcoal black museum rag", "warm alabaster cotton rag", "antique white conservation mat",
    ];
    const tMods = [
      { kw: (b) => `best ${b} mat boards review`, t: (b) => `Best ${b.replace(/\b\w/g, (c) => c.toUpperCase())} Mat Boards Reviewed`, d: (b) => `Compare bevel cleanliness, ply caliper thickness, and pH-neutral longevity across top ${b} mat boards.` },
      { kw: (b) => `best bulk pack ${b} for framing`, t: (b) => `Best Bulk Pack ${b.replace(/\b\w/g, (c) => c.toUpperCase())} for Studios`, d: (b) => `Evaluate per-mat cost, flat shipping protection, and included backing boards for bulk ${b} bundles.` },
    ];
    for (const m of tMods) {
      for (const b of boardTypes) {
        trans.push({ kw: m.kw(b), title: m.t(b), desc: m.d(b), focus: `${b} mat board framing` });
      }
    }
    const iMods = [
      { kw: (b) => `thickness and rabbet clearance for ${b}`, t: (b) => `Caliper Thickness & Rabbet Clearance for ${b}`, d: (b) => `Exact millimeter and inch stack height calculations when fitting ${b} inside ready-made frames.` },
      { kw: (b) => `acid free vs lignin free standards for ${b}`, t: (b) => `Acid-Free vs Lignin-Free Longevity of ${b}`, d: (b) => `Understand calcium carbonate buffering, pulp purity, and bevel yellowing resistance in ${b}.` },
      { kw: (b) => `when to choose ${b} over standard paper mat`, t: (b) => `When to Choose ${b} Over Standard Decorative Mat`, d: (b) => `Compare visual bevel depth, artwork safety, and cost per frame for ${b}.` },
      { kw: (b) => `how to store and keep ${b} flat`, t: (b) => `How to Store, Acclimate & Keep ${b} Flat in Studio`, d: (b) => `Prevent corner dings, bowing, and humidity curl when storing ${b} boards before cutting.` },
      { kw: (b) => `cutting blade setup for ${b}`, t: (b) => `Blade Depth & Cutting Setup for ${b}`, d: (b) => `Dial in blade projection, slip-sheet backing, and rail pressure for crisp cuts on ${b}.` },
    ];
    for (const m of iMods) {
      for (const b of boardTypes) {
        info.push({ kw: m.kw(b), title: m.t(b), desc: m.d(b), focus: `${b} mat board` });
      }
    }
  } else if (clusterId === "mat-cutters-blades-cutting-tools") {
    const tools = [
      "logan 301-1 compact classic", "logan 350-1 compact elite", "logan 450-1 artist elite", "logan 750-1 simplex elite",
      "logan 2000 push style bevel cutter", "logan 4000 deluxe pull style cutter", "logan 440-1 team system", "logan 424-1 team system",
      "logan 5000 8-ply bevel cutter", "logan 302 bevel cutting head", "logan 701-1 straight cutter elite", "logan 270 replacement blades",
      "logan 269 single bevel blades", "logan 267 8-ply deep blades", "logan adapt-a-rule 24 inch", "logan adapt-a-rule 40 inch",
      "fletcher 2200 production mat cutter", "dexter handheld mat cutter", "olfa mc-45 bevel mat cutter", "alvin heritage mat cutter",
      "aluminum non-slip 36 inch straightedge", "stainless steel framing t-square", "self-healing 24x36 cutting mat", "oval and circle mat cutter",
      "v-groove decorative mat cutter", "foam board 3/16 rabbet cutter", "glass and acrylic scoring knife", "framer steel ruler 1/32 markings",
      "burnishing bone folder for bevels", "mat guide stop block kit",
    ];
    const tMods = [
      { kw: (t) => `${t} review and framing comparison`, t: (t) => `${t.replace(/\b\w/g, (c) => c.toUpperCase())}: Review & Framing Comparison`, d: (t) => `Detailed bench evaluation of the ${t} covering cut accuracy, rail play, blade cost, and DIY framing value.` },
      { kw: (t) => `best alternatives and accessories for ${t}`, t: (t) => `Best Upgrades & Compatible Accessories for ${t.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (t) => `Compare verified blades, squaring arms, slip sheets, and straightedges compatible with the ${t}.` },
    ];
    for (const m of tMods) {
      for (const t of tools) {
        trans.push({ kw: m.kw(t), title: m.t(t), desc: m.d(t), focus: `${t} mat cutting` });
      }
    }
    const iMods = [
      { kw: (t) => `how to calibrate blade depth on ${t}`, t: (t) => `How to Calibrate Blade Depth on the ${t}`, d: (t) => `Set exact 4-ply and 8-ply blade projection on the ${t} to prevent ragged bevels and rail drag.` },
      { kw: (t) => `fixing corner overcuts and undercuts with ${t}`, t: (t) => `Fixing Corner Overcuts & Undercuts With the ${t}`, d: (t) => `Eliminate corner hooks and stray slits using start/stop marks and production stops on the ${t}.` },
      { kw: (t) => `which replacement blades fit ${t}`, t: (t) => `Exact Replacement Blade Compatibility for the ${t}`, d: (t) => `Verify single-edge vs double-edge bevel blade codes and change intervals for the ${t}.` },
      { kw: (t) => `how to cut double mats accurately using ${t}`, t: (t) => `How to Cut Double Mat Reveals Using the ${t}`, d: (t) => `Step-by-step parallel guide math for crisp 3/16-inch inner mat reveals using the ${t}.` },
      { kw: (t) => `squaring and maintenance checklist for ${t}`, t: (t) => `Rail Squaring & Maintenance Guide for the ${t}`, d: (t) => `Check 90-degree rail alignment, nylon glide tension, and slip-sheet replacement on the ${t}.` },
    ];
    for (const m of iMods) {
      for (const t of tools) {
        info.push({ kw: m.kw(t), title: m.t(t), desc: m.d(t), focus: `${t} framing tool` });
      }
    }
  } else if (clusterId === "glazing-acrylic-uv-glass") {
    const glazings = [
      "99 percent uv conservation acrylic", "standard clear extruded acrylic", "cast optical plexiglass 0.118 inch",
      "non-glare matte etched acrylic", "anti-reflective museum acrylic", "tru vue museum glass", "conservation clear uv glass",
      "reflection control etched glass", "standard 2mm soda-lime float glass", "0.060 inch lightweight poster styrene",
      "0.080 inch medium frame acrylic", "0.093 inch gallery plexiglass", "anti-static acrylic for charcoal",
      "11x14 replacement frame acrylic", "16x20 replacement uv plexiglass", "18x24 shatterproof poster acrylic",
      "20x24 museum glazing sheet", "24x36 large format uv acrylic", "27x40 one-sheet acrylic sheet",
      "frame rabbet spacers 1/8 inch", "deep 1/4 inch hollow acrylic spacers", "acrylic static-free cleaner spray",
      "microfiber optical glazing cloth",
    ];
    const tMods = [
      { kw: (g) => `best ${g} for picture frames`, t: (g) => `Best ${g.replace(/\b\w/g, (c) => c.toUpperCase())} for Picture Frames`, d: (g) => `Compare optical clarity, UV transmission blocking, scratch resistance, and drop-in cut sizes for ${g}.` },
      { kw: (g) => `${g} vs standard frame glass review`, t: (g) => `${g.replace(/\b\w/g, (c) => c.toUpperCase())} vs Standard Frame Glass: Buyer Guide`, d: (g) => `Side-by-side comparison of weight, shatter safety, reflection control, and cost for ${g}.` },
    ];
    for (const m of tMods) {
      for (const g of glazings) {
        trans.push({ kw: m.kw(g), title: m.t(g), desc: m.d(g), focus: `${g} picture frame` });
      }
    }
    const iMods = [
      { kw: (g) => `light transmission and uv rating of ${g}`, t: (g) => `UV Blocking & Light Clarity Specs of ${g}`, d: (g) => `Understand wavelength filtration, color neutrality, and artwork fade protection with ${g}.` },
      { kw: (g) => `how to clean ${g} without scratching or haze`, t: (g) => `How to Clean ${g} Without Scratches or Static Haze`, d: (g) => `Safe ammonia-free cleaning procedures and microfiber care to keep ${g} crystal clear.` },
      { kw: (g) => `rabbet depth and thermal expansion gap for ${g}`, t: (g) => `Rabbet Clearance & Thermal Expansion Math for ${g}`, d: (g) => `Leave proper 1/8-inch perimeter expansion room so ${g} never buckles inside tight frames.` },
      { kw: (g) => `how to score and cut ${g} to custom frame size`, t: (g) => `How to Score & Cut ${g} to Exact Frame Dimensions`, d: (g) => `Step-by-step straightedge scoring, clamping, and edge finishing techniques for ${g}.` },
      { kw: (g) => `static charge and pastel safety with ${g}`, t: (g) => `Static Charge & Pastel Artwork Safety With ${g}`, d: (g) => `Learn when ${g} is safe for dry media and how mat depth or spacers protect loose pigment.` },
      { kw: (g) => `weight per square foot comparison for ${g}`, t: (g) => `Frame Weight & Wall Load Calculations for ${g}`, d: (g) => `Calculate exact glazing weight savings for large frames using ${g} over 2mm float glass.` },
    ];
    for (const m of iMods) {
      for (const g of glazings) {
        info.push({ kw: m.kw(g), title: m.t(g), desc: m.d(g), focus: `${g} glazing` });
      }
    }
  } else if (clusterId === "canvas-shadowbox-specialty-framing") {
    const specialties = [
      "3/4 inch standard stretched canvas", "1.5 inch gallery wrap canvas", "2 inch extra-deep wood cradle panel",
      "1/8 inch thin canvas board panel", "12x12 vinyl lp album cover", "double gatefold vinyl record", "7 inch 45 rpm vinyl single",
      "framed sports jersey shadowbox", "military medal and flag shadowbox", "wedding bouquet preservation box",
      "1000-piece jigsaw puzzle frame", "500-piece panoramic puzzle frame", "cross-stitch needlework fabric",
      "quilted textile wall hanging", "comic book graded slab frame", "magazine full-issue shadowbox",
      "antique map thick parchment", "pressed dried botanical frame", "acoustic guitar pick memorabilia box",
      "marathon bib and medal display", "baby hospital keepsake shadowbox", "vintage baseball ticket collage",
      "record gold disc award display", "3d ceramic tile wall frame", "papyrus uneven edge art", "thick impasto oil painting",
      "stretched silk scarf display", "vintage concert t-shirt frame",
    ];
    const tMods = [
      { kw: (s) => `best specialty frame for ${s}`, t: (s) => `Best Specialty Frame for ${s.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (s) => `Compare deep-rabbet frames, floater profiles, and archival shadow boxes sized accurately for ${s}.` },
      { kw: (s) => `best shadowbox depth and mount kit for ${s}`, t: (s) => `Best Mounting Kit & Deep Frame for ${s.replace(/\b\w/g, (c) => c.toUpperCase())}`, d: (s) => `Review internal clearance, UV glazing, and reversible mounting hardware for displaying ${s}.` },
    ];
    for (const m of tMods) {
      for (const s of specialties) {
        trans.push({ kw: m.kw(s), title: m.t(s), desc: m.d(s), focus: `specialty shadowbox floater frame ${s}` });
      }
    }
    const iMods = [
      { kw: (s) => `rabbet depth and gap math for ${s}`, t: (s) => `Exact Rabbet Depth & Clearance Math for ${s}`, d: (s) => `Measure stretcher depth, shadow gap spacing, and backing stack height before framing ${s}.` },
      { kw: (s) => `how to mount ${s} reversibly inside frame`, t: (s) => `How to Mount ${s} Reversibly Without Glue Damage`, d: (s) => `Use offset clips, archival stitching, or acid-free pins to secure ${s} safely.` },
      { kw: (s) => `standard outer frame sizes for ${s}`, t: (s) => `Standard Outer Frame & Shadowbox Sizes for ${s}`, d: (s) => `Match ready-made interior widths, heights, and depths to avoid costly custom molding on ${s}.` },
      { kw: (s) => `offset clips and back hardware for ${s}`, t: (s) => `Offset Clips, Turn-Buttons & Backing Hardware for ${s}`, d: (s) => `Select exact offset clip drops (1/4" to 1") when securing deep ${s} inside wood frames.` },
      { kw: (s) => `glazing vs open display guide for ${s}`, t: (s) => `Glazing vs Open-Air Display Guide for ${s}`, d: (s) => `Decide when ${s} needs UV acrylic protection and deep spacers versus an unglazed floater frame.` },
    ];
    for (const m of iMods) {
      for (const s of specialties) {
        info.push({ kw: m.kw(s), title: m.t(s), desc: m.d(s), focus: `frame hardware ${s}` });
      }
    }
  } else if (clusterId === "mounting-hinging-hanging-hardware") {
    const hardware = [
      "japanese mulberry paper t-hinge", "water activated linen gummed tape", "acid free self-adhesive linen tape",
      "archival polyester mounting corners", "filmoplast p90 framing tape", "acid free kraft dust cover paper",
      "atg 1/2 inch acid free transfer tape", "logan f500-2 dual point driver", "fletcher framemaster rigid point driver",
      "fletcher fleximaster flexible points", "turn buttons and screw kits", "1/4 inch steel offset canvas clips",
      "heavy duty two-hole brass d-rings", "strap hangers for 50 lb frames", "braided stainless picture wire #4",
      "vinyl coated copper hanging wire #6", "aluminum french cleat z-bar 18 inch", "security t-screw tamperproof hangers",
      "sawtooth hangers for lightweight frames", "drywall toggle bolts for heavy frames", "plaster wall picture rail hooks",
      "brick wall masonry frame anchors", "felt and silicone frame wall bumpers", "magnetic level and hanging template",
      "archival wheat starch paste kit",
    ];
    const tMods = [
      { kw: (h) => `best ${h} for picture framing`, t: (h) => `Best ${h.replace(/\b\w/g, (c) => c.toUpperCase())} for Picture Framing`, d: (h) => `Compare holding strength, pH-neutral archival ratings, and ease of installation across top ${h} options.` },
      { kw: (h) => `${h} buyer guide and framing comparison`, t: (h) => `${h.replace(/\b\w/g, (c) => c.toUpperCase())}: Framing Buyer Guide & Picks`, d: (h) => `Evaluate workshop durability, refill cost, and frame weight capacity when buying ${h}.` },
    ];
    for (const m of tMods) {
      for (const h of hardware) {
        trans.push({ kw: m.kw(h), title: m.t(h), desc: m.d(h), focus: `${h} picture framing` });
      }
    }
    const iMods = [
      { kw: (h) => `how to install ${h} on wood and aluminum frames`, t: (h) => `How to Install ${h} Cleanly on Picture Frames`, d: (h) => `Step-by-step placement geometry, edge setback measurements, and torque tips for ${h}.` },
      { kw: (h) => `weight rating and safety limits for ${h}`, t: (h) => `Weight Load Ratings & Safety Margins for ${h}`, d: (h) => `Calculate shear force, wire angle tension multipliers, and safe wall load limits for ${h}.` },
      { kw: (h) => `when to use ${h} in conservation framing`, t: (h) => `When to Use ${h} in Archival Conservation Framing`, d: (h) => `Verify reversibility, adhesive chemistry, and long-term paper safety before applying ${h}.` },
      { kw: (h) => `common mistakes to avoid with ${h}`, t: (h) => `Common Framing Mistakes to Avoid With ${h}`, d: (h) => `Prevent frame bowing, cockling paper, and drywall pull-outs when working with ${h}.` },
      { kw: (h) => `spacing and placement measurements for ${h}`, t: (h) => `Exact Placement & Spacing Measurements for ${h}`, d: (h) => `Follow the upper-third D-ring rule, hinge spacing intervals, and point firing distances for ${h}.` },
    ];
    for (const m of iMods) {
      for (const h of hardware) {
        info.push({ kw: m.kw(h), title: m.t(h), desc: m.d(h), focus: `${h}` });
      }
    }
  }

  return { trans, info };
}

// Assemble full 2,100-item plan enforcing zero duplicates & zero SERP overlap
const usedSlugs = new Set();
const usedKws = new Set();
const usedBags = new Set();
const usedTitles = new Set();
const usedDescs = new Set();

const plan = [];
let nextId = 1;

function tryAdd(entry) {
  const slug = slugify(entry.slug);
  const kw = entry.primaryKeyword.toLowerCase().trim();
  const bag = `${entry.type}::${normalizeBag(kw)}`;
  let title = clampTitle(entry.title);
  if (entry.type === "informational") {
    title = title.replace(/\bBest\b/gi, "Top Guide to");
  }
  const desc = clampMeta(entry.metaDescription);

  if (
    usedSlugs.has(slug) ||
    usedKws.has(kw) ||
    usedBags.has(bag) ||
    usedTitles.has(title) ||
    usedDescs.has(desc)
  ) {
    return false;
  }

  usedSlugs.add(slug);
  usedKws.add(kw);
  usedBags.add(bag);
  usedTitles.add(title);
  usedDescs.add(desc);

  plan.push({
    id: `fmp-${String(nextId++).padStart(4, "0")}`,
    type: entry.type,
    cluster: entry.cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: entry.secondaryKeywords || [
      `${kw} dimensions`,
      `${kw} mat opening`,
      `${kw} framing specs`,
    ],
    searchIntentSummary:
      entry.type === "transactional"
        ? `Commercial buyer comparison helping readers pick ${kw} with specs, pros/cons, and Amazon US/EU options.`
        : `Educational framing & measurement guide answering ${kw} with exact overlap math and structured data.`,
    title,
    metaDescription: desc,
    relatedClusterSlugs: [],
    amazonProductFocus: entry.amazonProductFocus,
    targetWords: entry.type === "transactional" ? "1200-1800" : "900-1300",
    minWords: entry.type === "transactional" ? 1100 : 850,
    requiresImage: Boolean(entry.requiresImage),
    uniqueVisualBrief: entry.requiresImage ? entry.uniqueVisualBrief : null,
    status: "pending",
  });
  return true;
}

// 1. Insert the 20 designated flagship requiresImage:true transactional items FIRST
for (const flag of FLAGSHIP_IMAGE_ITEMS) {
  const ok = tryAdd({
    ...flag,
    type: "transactional",
    requiresImage: true,
  });
  if (!ok) {
    throw new Error(`Failed to add flagship image item: ${flag.slug}`);
  }
}

// 2. Fill remaining transactional (to 600 total) and informational (to 1,500 total) per cluster
for (const [clusterId, target] of Object.entries(TARGETS)) {
  const { trans, info } = buildClusterCandidates(clusterId);

  let currentTrans = plan.filter((p) => p.cluster === clusterId && p.type === "transactional").length;
  for (const cand of trans) {
    if (currentTrans >= target.trans) break;
    const added = tryAdd({
      type: "transactional",
      cluster: clusterId,
      slug: cand.kw,
      primaryKeyword: cand.kw,
      title: cand.title,
      metaDescription: cand.desc,
      amazonProductFocus: cand.focus,
      requiresImage: false,
      uniqueVisualBrief: null,
    });
    if (added) currentTrans++;
  }

  let currentInfo = plan.filter((p) => p.cluster === clusterId && p.type === "informational").length;
  for (const cand of info) {
    if (currentInfo >= target.info) break;
    const added = tryAdd({
      type: "informational",
      cluster: clusterId,
      slug: cand.kw,
      primaryKeyword: cand.kw,
      title: cand.title,
      metaDescription: cand.desc,
      amazonProductFocus: cand.focus,
      requiresImage: false,
      uniqueVisualBrief: null,
    });
    if (added) currentInfo++;
  }

  if (currentTrans !== target.trans || currentInfo !== target.info) {
    throw new Error(
      `Cluster ${clusterId} count mismatch: trans ${currentTrans}/${target.trans}, info ${currentInfo}/${target.info}`
    );
  }
}

// 3. Assign guaranteed reciprocal intra-cluster interlinking (0 orphan pages, in-degree >= 2)
for (const clusterId of Object.keys(TARGETS)) {
  const cTrans = plan.filter((p) => p.cluster === clusterId && p.type === "transactional");
  const cInfo = plan.filter((p) => p.cluster === clusterId && p.type === "informational");

  // Transactional ring + cross-links to informational
  for (let i = 0; i < cTrans.length; i++) {
    const item = cTrans[i];
    const rel = new Set([
      cTrans[(i + 1) % cTrans.length].slug,
      cTrans[(i + 2) % cTrans.length].slug,
      cInfo[i % cInfo.length].slug,
      cInfo[(i + 7) % cInfo.length].slug,
    ]);
    rel.delete(item.slug);
    item.relatedClusterSlugs = Array.from(rel).slice(0, 4);
  }

  // Informational ring + funnel links into cluster transactional pages
  for (let i = 0; i < cInfo.length; i++) {
    const item = cInfo[i];
    const rel = new Set([
      cTrans[i % cTrans.length].slug,
      cTrans[(i + 3) % cTrans.length].slug,
      cInfo[(i + 1) % cInfo.length].slug,
      cInfo[(i + 5) % cInfo.length].slug,
    ]);
    rel.delete(item.slug);
    item.relatedClusterSlugs = Array.from(rel).slice(0, 4);
  }
}

// Write compact 1-line-per-object JSON
const lines = [
  "[",
  ...plan.map((item, idx) => `  ${JSON.stringify(item)}${idx < plan.length - 1 ? "," : ""}`),
  "]",
];
fs.writeFileSync(OUT_PATH, lines.join("\n") + "\n", "utf8");

const transCount = plan.filter((p) => p.type === "transactional").length;
const infoCount = plan.filter((p) => p.type === "informational").length;
const imgCount = plan.filter((p) => p.requiresImage === true).length;
console.log(
  `Built data/seo-plan.json: ${plan.length} total (${transCount} transactional, ${infoCount} informational, ${imgCount} requiresImage:true).`
);
