import Link from "next/link";
import FrameMatSimulator from "@/components/FrameMatSimulator";
import SplitHeading from "@/components/SplitHeading";
import AmazonProductCard from "@/components/AmazonProductCard";
import { FRAMING_CATALOG } from "@/lib/amazon";
import {
  getAllArticleIndex,
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const TICKER_ROW_1 = [
  '11×14 Print → 16×20 Frame (2.5" Side / 3" T-B Mat)',
  '8×10 Photo → 11×14 Frame (7.5" × 9.5" Window)',
  '1/4" Standard Per-Side Artwork Overlap Rule',
  "8.5×11 Diploma → 14×17 Double-Matted Frame",
  '18×24 Concert Poster → 22×28 or 24×30 Frame',
  "4-Ply (0.055\") vs 8-Ply (0.110\") Cotton Rag",
  "Logan 301-1 & 450-1 · 45° Bevel Cut Math",
  "50×70 cm IKEA Metric Mat Conversions",
];

const TICKER_ROW_2 = [
  "Zero-Guesswork Outer Frame Sizing",
  "Bottom-Weighted Museum Mat Proportions",
  "99% UV Acrylic vs Non-Glare Glazing",
  "Archival Mulberry Paper T-Hinge Guides",
  "1.5\" Deep Canvas Floater Frame Gaps",
  "Rabbet Depth & Backing Board Clearance",
  "Amazon US & EU Verified Framing Hardware",
];

const HOME_FAQS = [
  {
    q: "What size frame do I need for an 11×14 print with a mat?",
    a: "For an 11×14 print with a balanced gallery mat, the most popular ready-made frame size is 16×20 inches. That pairing gives you a 2.5-inch border on the left and right, a 3-inch border on the top and bottom, and a cut mat window opening of 10.5×13.5 inches so the mat overlaps the print edges by 1/4 inch on all four sides.",
  },
  {
    q: "Why should the mat window opening be smaller than my print size?",
    a: "If you cut a mat window to the exact width and height of your artwork, the print will fall straight through the opening. Professional framers subtract 1/2 inch total (1/4 inch per side) from the print size—meaning an 8×10 photo needs a 7.5×9.5 inch window opening, and an 11×14 print needs a 10.5×13.5 inch opening.",
  },
  {
    q: "How do I fit an odd-size print into a picture frame I already own?",
    a: "Switch our simulator above to Mode 2 ('Start from Existing Frame'), enter the frame's interior glass size (for example 16×20 or 50×70 cm), and enter your exact print measurements. The simulator calculates your exact left/right and top/bottom mat margins—including bottom-weighted museum balance—so you can order or cut a single replacement mat board.",
  },
  {
    q: "What is the difference between acid-free alpha-cellulose and 100% cotton museum rag mat board?",
    a: "Standard paper mats contain lignin that turns brown along the bevel and stains artwork over time. Acid-free alpha-cellulose mats are chemically purified and calcium-carbonate buffered for 20+ years of clean display, while 100% cotton museum rag boards contain zero wood pulp and meet archival library standards for signed watercolors, fine-art giclées, and irreplaceable diplomas.",
  },
];

export default function HomePage() {
  const allArticles = getAllArticleIndex();
  // STRICT RULE: ONLY transactional articles with verified local .webp < 100 KB images
  const photoComparisons = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfo = getFeaturedInformationalArticles(6);

  const clusterCounts = new Map<string, { trans: number; info: number }>();
  for (const a of allArticles) {
    const cur = clusterCounts.get(a.cluster) || { trans: 0, info: 0 };
    if (a.type === "transactional") cur.trans++;
    else cur.info++;
    clusterCounts.set(a.cluster, cur);
  }

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    description:
      "Interactive picture frame and mat board simulator calculating outer frame sizes, mat window openings, and archival framing recommendations.",
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    email: LEGAL_OWNER.email,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* 1. HERO AURORA + LIVE INTERACTIVE FRAME & MAT SIMULATOR (prunex1.com 60fps Engine) */}
      <section className="hero pb-16 pt-12 sm:pt-16">
        <div className="hero-aurora" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div className="wrap">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#10b981]" />
              Exact Outer Frame Size · 1/4&quot; Window Overlap Math · Existing Frame Mode
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Plan Your Exact Frame &amp; Mat.{" "}
              <span className="text-gradient">Preview Proportions Before You Buy or Cut.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Enter your print dimensions—or start from a frame you already own—to calculate exact
              outer mat dimensions, inner window opening overlap, and nearest standard ready-made
              frames in inches or centimeters.
            </p>
          </div>

          <div className="mt-10">
            <FrameMatSimulator />
          </div>

          {/* Precision Metrics Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { stat: '1/4" Overlap', label: "Archival Window Hold Math" },
              { stat: "600 Reviews", label: "Frames, Mats & Cutters" },
              { stat: "1,500 Guides", label: "Exact Print-to-Frame Specs" },
              { stat: "Inches & cm", label: "US & IKEA Metric Ready" },
            ].map((m) => (
              <div
                key={m.label}
                data-reveal
                className="rounded-2xl border border-white/12 bg-white/8 p-4 text-center backdrop-blur-md"
              >
                <div className="font-display text-2xl font-extrabold text-white">{m.stat}</div>
                <div className="mt-1 text-xs font-medium text-slate-300">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. DUAL MARQUEE TICKER (prunex1.com 60fps Engine) */}
      <div className="border-b border-[#e2ddd2] bg-white py-5">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track font-display text-base font-bold text-[#0b1820]/85"
              aria-hidden={k === 1}
            >
              {TICKER_ROW_1.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#d97706] to-[#10b981]" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="marquee reverse mt-3" aria-hidden="true">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track text-xs font-semibold uppercase tracking-[0.14em] text-[#b45309]"
            >
              {TICKER_ROW_2.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. OBLIGATORY HOME VISUAL GALLERY — STRICTLY ONLY THE 20 TRANSACTIONAL ARTICLES WITH VERIFIED < 100 KB .WEBP IMAGES */}
      {photoComparisons.length > 0 && (
        <section id="featured-comparisons" className="wrap py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow" data-reveal>
                Illustrated Buyer&apos;s Comparisons · Real Studio Photography
              </span>
              <SplitHeading
                text="Top-Tested Frames, Pre-Cut Mats &"
                accent={{ text: "Cutting Tools", className: "text-[#b45309]" }}
                className="section-title mt-2"
              />
              <p className="mt-3 text-base text-[#475569]" data-reveal>
                Explore our {photoComparisons.length} flagship photo-illustrated commercial reviews
                covering ready-made matted frames, 8-ply cotton rag boards, Logan bevel cutters, UV
                acrylic glazing, and archival mounting hardware.
              </p>
            </div>
            <Link href="/guides/" className="btn btn-ghost text-sm" data-magnetic>
              Browse All 600 Comparisons →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {photoComparisons.map((art, idx) => (
              <Link
                key={art.slug}
                href={`/${art.slug}/`}
                data-reveal
                data-reveal-delay={String(idx % 4)}
                className="card spot group flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#0b1820]">
                  <img
                    src={art.image!}
                    alt={art.imageAlt || art.title}
                    width={art.imageWidth || 840}
                    height={art.imageHeight || 560}
                    loading={idx < 4 ? "eager" : "lazy"}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0b1820]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
                    Buyer&apos;s Guide
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-base font-extrabold leading-snug text-[#0b1820] group-hover:text-[#b45309]">
                    {art.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                    {art.metaDescription}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-4 text-xs font-bold text-[#0b1820]">
                    <span>Compare Top Picks</span>
                    <span className="text-[#b45309] transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. ANATOMY OF CONSERVATION FRAMING (Dark High-Contrast Section from prunex1.com) */}
      <section className="relative isolate overflow-hidden bg-[#0b1820] py-20 text-white">
        <div className="hero-grid opacity-45" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow !text-amber-300" data-reveal>
              The Framing Stack Explained
            </span>
            <SplitHeading
              text="Five Precision Layers That Keep"
              accent={{ text: "Prints Flat & Acid-Free", className: "text-gradient" }}
              className="section-title mt-3 !text-white"
            />
            <p className="mt-4 text-base leading-relaxed text-slate-300" data-reveal>
              Great picture framing is not just picking a pretty border. Every layer inside the
              frame rabbet controls glazing clearance, humidity buffering, and structural support
              over decades of wall display.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                {
                  step: "01",
                  title: "UV Glazing Layer",
                  desc: "99% UV acrylic or glass keeps ink pigments from fading while adding 0.080\"–0.118\" to rabbet stack.",
                },
                {
                  step: "02",
                  title: "45° Bevel Mat Board",
                  desc: "4-ply (0.055\") or 8-ply (0.110\") board creates an air gap so art never sticks to glazing.",
                },
                {
                  step: "03",
                  title: "Reversible T-Hinge",
                  desc: "Japanese mulberry paper or acid-free linen hinges let artwork expand naturally without rippling.",
                },
                {
                  step: "04",
                  title: "Rigid Archival Backing",
                  desc: "3/16\" acid-free foam core plus rigid framer points lock the entire package flat inside the rabbet.",
                },
              ].map((layer) => (
                <div key={layer.step} className="glass p-4" data-reveal>
                  <span className="font-mono text-xs font-extrabold text-amber-300">
                    LAYER {layer.step}
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-white">{layer.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{layer.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <AmazonProductCard product={FRAMING_CATALOG.FRAME_16X20_MAT_11X14} />
            <AmazonProductCard product={FRAMING_CATALOG.LOGAN_MAT_CUTTER_SYSTEM} compact />
          </div>
        </div>
      </section>

      {/* 5. BENTO GRID OF ALL 10 FRAMING SILOS (<= 3 Clicks Crawl Architecture) */}
      <section className="wrap py-20">
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow" data-reveal>
            10 Specialized Framing Hubs · 0 Orphan Pages
          </span>
          <SplitHeading
            text="Every Print, Diploma, Poster &"
            accent={{ text: "Mat Cutting Topic Indexed", className: "text-[#b45309]" }}
            className="section-title mt-2"
          />
        </div>

        <div className="grid auto-rows-[minmax(190px,auto)] gap-5 md:grid-cols-2 lg:grid-cols-4">
          {CLUSTERS.map((c, idx) => {
            const counts = clusterCounts.get(c.id) || {
              trans: c.transactionalTarget,
              info: c.informationalTarget,
            };
            const isHeroTile = idx === 0;
            const isWide = idx === 1 || idx === 5 || idx === 6;
            return (
              <Link
                key={c.id}
                href={`/category/${c.id}/`}
                data-reveal
                data-reveal-delay={String(idx % 4)}
                className={`card spot group flex flex-col p-6 ${
                  isHeroTile
                    ? "spot-dark border-transparent bg-gradient-to-br from-[#0b1820] via-[#132c3d] to-[#5c3a21] text-white md:col-span-2 lg:row-span-2"
                    : ""
                } ${isWide ? "lg:col-span-2" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                      isHeroTile
                        ? "bg-white/15 text-amber-300"
                        : "bg-[#f3efe7] text-[#b45309]"
                    }`}
                  >
                    {c.eyebrow}
                  </span>
                  <span
                    className={`font-mono text-xs font-bold ${
                      isHeroTile ? "text-[#34d399]" : "text-[#475569]"
                    }`}
                  >
                    {counts.trans + counts.info} guides
                  </span>
                </div>
                <h3
                  className={`mt-4 font-display font-extrabold ${
                    isHeroTile ? "text-2xl sm:text-3xl text-white" : "text-xl text-[#0b1820]"
                  }`}
                >
                  {c.name}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    isHeroTile ? "text-slate-200" : "text-[#475569]"
                  }`}
                >
                  {c.description}
                </p>
                <div
                  className={`mt-auto flex items-center justify-between pt-5 text-xs font-bold ${
                    isHeroTile ? "text-amber-300" : "text-[#b45309]"
                  }`}
                >
                  <span>
                    {counts.trans} Reviews · {counts.info} How-To Guides
                  </span>
                  <span className="transition-transform group-hover:translate-x-1">Explore →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. FEATURED INFORMATIONAL GUIDES (Clean Typographic Cards, 0 Images) */}
      {featuredInfo.length > 0 && (
        <section className="border-y border-[#e2ddd2] bg-white py-20">
          <div className="wrap">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow" data-reveal>
                  Measurement &amp; Overlap Formulas
                </span>
                <SplitHeading
                  text="Popular Framing &"
                  accent={{ text: "Sizing Guides", className: "text-[#b45309]" }}
                  className="section-title mt-2"
                />
              </div>
              <Link href="/guides/" className="btn btn-ghost text-sm">
                View All 1,500 Guides →
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredInfo.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  data-reveal
                  className="card spot flex flex-col justify-between p-6"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#f3efe7] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#b45309]">
                      Technical Guide · {art.readTime}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#0b1820]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                      {art.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-bold text-[#b45309]">
                    Read exact measurements →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQ ACCORDION */}
      <section className="wrap py-20">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.4fr]">
          <div>
            <span className="eyebrow" data-reveal>
              Quick Framing Answers
            </span>
            <SplitHeading
              text="Common Frame & Mat"
              accent={{ text: "Sizing Questions", className: "text-[#b45309]" }}
              className="section-title mt-2"
            />
            <p className="mt-4 text-sm leading-relaxed text-[#475569]" data-reveal>
              Still deciding between a 2-inch or 3-inch mat border, or trying to rescue an unusual
              vintage frame? Ask our Framing AI assistant in the bottom corner for instant window
              math.
            </p>
          </div>
          <div className="space-y-3">
            {HOME_FAQS.map((f) => (
              <details
                key={f.q}
                className="card card-static group rounded-2xl border border-[#e2ddd2] bg-white p-5"
                data-reveal
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-[#0b1820]">
                  <span>{f.q}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f3efe7] text-[#b45309] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="wrap pb-4">
        <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0b1820] via-[#132c3d] to-[#7c370d] px-6 py-14 text-white sm:px-14">
          <div className="hero-grid opacity-50" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Zero Mis-Cuts · Zero Wrong Frame Returns
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                Verify Your Print-to-Frame Proportions in Seconds
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Test single mats, bottom-weighted museum borders, and existing frame margins live
                before ordering frames, pre-cut mats, or cutting blades.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/#simulator" className="btn btn-primary shine" data-magnetic>
                Open Live Simulator
              </Link>
              <Link href="/guides/" className="btn btn-glass" data-magnetic>
                Browse 2,100 Guides
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
