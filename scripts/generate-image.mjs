#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for FrameMatPlanner.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `framematplanner-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/framematplanner-images";
const TOKEN = process.env.FMP_IMG_TOKEN || "fmp-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm documentary eye-level architectural view of a sunlit gallery wall",
  "50mm shallow depth-of-field close-up highlighting the crisp 45-degree mat board bevel",
  "three-quarter studio editorial framing across a custom framer wooden workbench",
  "clean 45-degree tabletop perspective displaying neatly arranged archival mat boards and frames",
  "40mm diagonal interior shot showing framed art above a warm mid-century console",
  "85mm crisp macro detail capturing thick 8-ply cotton rag bevel shadow and wood grain corner miter",
  "low-angle architectural shot looking up along a symmetrically arranged gallery wall",
  "side-profile workshop perspective capturing a metal bevel mat cutter gliding along an aluminum rail",
  "overhead flat-lay arrangement on a birch framing table with archival linen tape and steel T-square",
  "three-quarter close perspective capturing crystal-clear UV acrylic glazing and deep rabbet joinery",
];

const LIGHTINGS = [
  "soft diffused morning sunlight streaming through tall north-facing gallery windows",
  "crisp neutral 4800K museum skylight illumination with clean soft shadows",
  "warm late-afternoon golden-hour light angled gently across textured plaster walls",
  "bright overcast studio daylight illuminating matte wood molding and white rag mat boards",
  "balanced architectural interior ambient lighting reflecting cleanly off brushed aluminum",
  "clean Scandinavian natural side-lighting emphasizing crisp cotton paper fibers",
  "warm workshop task lighting balanced with soft daylight from an adjacent window",
  "soft directional gallery track light creating subtle relief on deep bevel shadows",
];

const SETTINGS = [
  "contemporary gallery living room with warm limestone plaster wall and pale oak credenza",
  "minimalist Nordic studio apartment beside a natural birch bench and ceramic vase",
  "bright fine-art printmaker studio with wide butcher-block framing workbench",
  "refined home library study with walnut shelving and warm brass accents",
  "sunlit residential entryway hallway with wainscoting and soft linen curtains",
  "clean custom framing workshop corner with organized vertical mat board racks",
  "modern architectural loft with matte white brick wall and warm concrete floor",
  "quiet university office wall beside oak bookshelves and leather desk pad",
  "collector music listening room with warm walnut sideboard and clean plaster wall",
  "airy sunlit conservatory room with muted sage wall and natural linen textures",
];

const PALETTES = [
  "gallery matte black, crisp warm white mat, walnut wood, soft sandstone plaster",
  "natural white oak, museum cream rag mat, brushed brass accent, muted slate",
  "deep mahogany wood, forest green double-mat accent, cream bevel, warm ivory",
  "anodized brushed silver aluminum, charcoal black mat, crisp white bevel, cool gray",
  "warm honey walnut, alabaster 8-ply cotton rag, muted terracotta art tones, soft linen",
  "matte charcoal frame, bright optical acrylic sheen, pale birch workbench, steel silver",
  "natural maple wood, soft warm gray wall, crisp snow-white mat, subtle emerald botanical accent",
  "classic dark espresso wood, cream archival linen tape, raw brass hardware, warm beige",
];

export function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

export function countExistingImagesOnDisk() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, index, usedPrompts) {
  const usedSignatures = new Set(usedPrompts.map((u) => u.signature));
  let chosen = null;

  for (let offset = 0; offset < 64; offset++) {
    const aIdx = (index + offset) % CAMERA_ANGLES.length;
    const lIdx = (index * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (index * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (index * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSignatures.has(signature) || offset === 63) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.amazonProductFocus || item.title;
  const actionByCluster = {
    "print-to-frame-mat-sizing": "matted picture frames displaying fine botanical and architectural art prints with wide crisp white bevel margins",
    "existing-frame-mat-fit": "replacement custom-cut acid-free mat boards aligned neatly beside classic wooden and metric picture frames",
    "photo-fine-art-framing": "coordinated gallery wall of matted fine-art photography frames arranged symmetrically in natural light",
    "diploma-certificate-document-framing": "formal hardwood diploma frames featuring crisp double-bevel conservation mats with subtle metallic inner accent",
    "poster-movie-concert-art-framing": "large-format solid wood and brushed aluminum poster frames displaying bold geometric abstract art prints",
    "pre-cut-mats-archival-boards": "fanned stack of 4-ply and deep 8-ply cotton museum rag mat boards showcasing clean 45-degree bevel edges",
    "mat-cutters-blades-cutting-tools": "board-mounted precision bevel mat cutter and aluminum straightedge resting cleanly beside freshly cut mat windows",
    "glazing-acrylic-uv-glass": "crystal-clear UV-filtering framer acrylic glazing sheets being fitted cleanly inside a dark wooden frame rabbet",
    "canvas-shadowbox-specialty-framing": "gallery-wrapped abstract canvas seated inside a walnut floater frame with crisp shadow reveal and framed vinyl record display",
    "mounting-hinging-hanging-hardware": "framer workshop layout showing archival linen hinging tape, manual point driver, brass D-rings, and braided hanging wire",
  };
  const action =
    actionByCluster[item.cluster] ||
    "precision picture frames and beveled archival mat boards arranged cleanly in a bright studio";
  const prompt = `${subject}, ${action}, ${chosen.angle}, set in a ${chosen.setting}, ${chosen.lighting}, color palette of ${chosen.palette}`;

  return {
    slug: item.slug,
    subject,
    action,
    setting: chosen.setting,
    lighting: chosen.lighting,
    palette: chosen.palette,
    angle: chosen.angle,
    signature: chosen.signature,
    prompt,
  };
}

async function optimizeWebpUnder100KB(buffer) {
  let width = 840;
  let quality = 74;
  let out = await sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (out.length >= MAX_BYTES && quality > 28) {
    quality -= 8;
    if (quality <= 46 && width > 680) width = 680;
    out = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (out.length >= MAX_BYTES) {
    out = await sharp(buffer)
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 28, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  return {
    buffer: out,
    bytes: out.length,
    width: meta.width || width,
    height: meta.height || Math.round((width * 2) / 3),
  };
}

export async function generateImageForItem(item, index, usedPrompts) {
  if (!item || item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(
      `FORBIDDEN: Image generation is strictly prohibited unless type==="transactional" && requiresImage===true (${item?.slug})`
    );
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      return {
        slug: item.slug,
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: stat.size,
        width: meta.width || 840,
        height: meta.height || 560,
        cached: true,
      };
    }
  }

  // HARD PROJECT-WIDE IMAGE CAP GUARD (MAX_TOTAL_IMAGES = 20)
  const existingDiskCount = countExistingImagesOnDisk();
  const existingLoggedSlugs = new Set(usedPrompts.map((u) => u.slug));
  if (
    existingDiskCount >= MAX_TOTAL_IMAGES ||
    (!existingLoggedSlugs.has(item.slug) && existingLoggedSlugs.size >= MAX_TOTAL_IMAGES)
  ) {
    throw new Error(
      `STRICT IMAGE CAP REACHED (${existingDiskCount}/${MAX_TOTAL_IMAGES} on disk, ${existingLoggedSlugs.size}/${MAX_TOTAL_IMAGES} logged): Blocking API call for ${item.slug}`
    );
  }

  const parts = buildUniquePromptParts(item, index, usedPrompts);

  let data = null;
  let lastErr = null;
  const delays = [3000, 8000, 15000, 25000, 40000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-fmp-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt: parts.prompt,
          size: "landscape",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.b64_json) {
        data = json;
        break;
      }
      const errText = String(json.error || res.status);
      lastErr = new Error(`Image API failed for ${item.slug}: ${errText}`);
      if (/billing|insufficient_quota|invalid_api_key|model_not_found/i.test(errText)) {
        throw lastErr;
      }
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      lastErr = err;
      if (/billing|insufficient_quota|invalid_api_key|model_not_found/i.test(String(err))) throw err;
    }
    if (attempt < delays.length) {
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }

  if (!data?.b64_json) {
    throw lastErr || new Error(`Image API failed for ${item.slug}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const opt = await optimizeWebpUnder100KB(rawBuf);
  if (opt.bytes >= MAX_BYTES) {
    throw new Error(`Optimized image still >= 100 KB (${opt.bytes} bytes) for ${item.slug}`);
  }

  fs.writeFileSync(outPath, opt.buffer);

  const record = {
    slug: item.slug,
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    signature: parts.signature,
    prompt: parts.prompt,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedPrompts.findIndex((u) => u.slug === item.slug);
  if (existingIdx >= 0) usedPrompts[existingIdx] = record;
  else usedPrompts.push(record);

  return {
    slug: item.slug,
    imagePath: `/images/articles/${item.slug}.webp`,
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    cached: false,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const slug = process.argv[2];
  if (!slug) {
    console.error("Usage: node scripts/generate-image.mjs <transactional-slug>");
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const idx = plan.findIndex((i) => i.slug === slug);
  if (idx < 0) {
    console.error(`Slug not found in data/seo-plan.json: ${slug}`);
    process.exit(1);
  }
  const used = loadUsedPrompts();
  const result = await generateImageForItem(plan[idx], idx, used);
  saveUsedPrompts(used);
  console.log(JSON.stringify(result, null, 2));
}
