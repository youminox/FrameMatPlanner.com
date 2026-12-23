import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Official Site Owner",
  description:
    "Official ownership and editorial profile of FrameMatPlanner.com: Carlos Eden Lingan Borja (Charlie Lingan), founder, publisher, and director of our picture frame and mat board sizing platform.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_DOMAIN,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Official Owner of FrameMatPlanner.com",
    description:
      "Meet Carlos Eden Lingan Borja (Charlie Lingan), legal owner and editorial director of FrameMatPlanner.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_URL}#profilepage`,
  url: PAGE_URL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Official Owner of FrameMatPlanner.com",
  inLanguage: "en",
  isPartOf: {
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  },
  mainEntity: {
    "@type": "Person",
    "@id": `${PAGE_URL}#person`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    jobTitle: "Founder, Legal Owner, and Editorial Director of FrameMatPlanner.com",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    knowsAbout: [
      "Picture frame outer dimension math and rabbet tolerances",
      "Mat board window overlap and 4-ply vs 8-ply cotton rag specs",
      "Archival glazing, UV acrylic, and DIY framing hardware",
      "Independent digital publishing and brand building",
    ],
  },
};

const BRAND_PORTFOLIO = [
  {
    name: "You Minox",
    tag: "Digital Ventures",
    summary:
      "Independent online publishing, interactive utility tools, and specialty consumer platforms built for measurable usefulness.",
  },
  {
    name: "Venzzio",
    tag: "Consumer Brand",
    summary:
      "Brand creation and product-driven commerce grounded in clean visual standards and long-term buyer trust.",
  },
  {
    name: "Proflimsa",
    tag: "Commercial Operations",
    summary:
      "Structured business execution and professional supply operations emphasizing reliability and disciplined quality control.",
  },
];

export default function CarlosEdenLinganBorjaPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      {/* Layout Variant 3: Dark Architectural Hero + Modular Bento Blueprint */}
      <section className="hero border-b border-white/10 py-14 sm:py-20">
        <div className="hero-aurora" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div className="wrap max-w-5xl">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-400">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-slate-200 font-medium">Carlos Eden Lingan Borja</li>
            </ol>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
            Official Publisher Profile · E-E-A-T Verified
          </span>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            CARLOS EDEN LINGAN BORJA{" "}
            <span className="text-gradient">(Charlie Lingan)</span>
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Founder, legal owner, and editorial director behind{" "}
            <strong className="text-white">FrameMatPlanner.com</strong> — our interactive picture
            frame and mat board size simulator, window overlap reference, and archival framing guide.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="glass px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                Registered Domain
              </div>
              <div className="mt-1 text-sm font-bold text-white">framematplanner.com</div>
            </div>
            <div className="glass px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Editorial Role
              </div>
              <div className="mt-1 text-sm font-bold text-white">Founder &amp; Legal Owner</div>
            </div>
            <div className="glass px-4 py-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                Direct Contact
              </div>
              <div className="mt-1 text-sm font-bold text-white">{LEGAL_OWNER.email}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap max-w-5xl py-12 space-y-8">
        {/* Tier 1: Two-Column Bento Grid (Ownership + Framing Purpose) */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="card card-static p-7 sm:p-8">
            <span className="eyebrow">01 · Ownership &amp; Compliance</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0b1820]">
              FrameMatPlanner.com Legal Ownership &amp; E-E-A-T Disclosure
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              For full transparency toward readers, search engines, and commercial partners, we
              officially state that <strong>framematplanner.com</strong> is owned and directed by{" "}
              <strong>CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan</strong>, who serves
              as founder, legal owner, and editorial director responsible for the calculators,
              dimension tables, and product specifications published across this site.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              Maintaining a clear publisher identity aligns FrameMatPlanner.com with{" "}
              <strong>Google AdSense</strong> publisher policies, the{" "}
              <strong>Amazon Associates Operating Agreement</strong>, and Google&apos;s{" "}
              <strong>E-E-A-T</strong> (Experience, Expertise, Authoritativeness, and
              Trustworthiness) standards — ensuring every framing measurement and hardware comparison
              carries clear human accountability.
            </p>
          </section>

          <section className="card card-static p-7 sm:p-8">
            <span className="eyebrow">02 · Framing Mission</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0b1820]">
              Why FrameMatPlanner.com Was Built for Accurate Picture Framing &amp; Mat Sizing
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              Custom framing mistakes are surprisingly costly: miscalculating a 1/4-inch mat window
              overlap can let an art print slip straight through the opening, while ignoring rabbet
              depth or metric-to-inch conversions leaves expensive 8-ply museum rag mats unable to
              seat behind UV acrylic glazing.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              FrameMatPlanner.com was created to eliminate that guesswork before you order a frame
              or score a single sheet of mat board. Whether you are matting a 3:2 photograph, a
              university diploma, a 24×36 concert poster, or a stretched canvas floater, our
              simulator and framing guides deliver clear proportions, verifiable conservation specs,
              and honest comparisons that save both time and materials.
            </p>
          </section>
        </div>

        {/* Tier 2: Full-Width Entrepreneurial Track Record Card */}
        <section className="card card-static p-7 sm:p-9">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">03 · Business Credentials</span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0b1820]">
                Charlie Lingan&apos;s Entrepreneurial Track Record Supporting FrameMatPlanner
              </h2>
            </div>
            <span className="inline-flex w-fit rounded-full bg-[#f8f7f4] border border-[#e2ddd2] px-3 py-1 font-mono text-[11px] font-semibold text-[#475569]">
              {LEGAL_OWNER.location}
            </span>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#334155]">
            Beyond building interactive framing calculators and technical reference libraries,
            Charlie Lingan is a digital entrepreneur and builder of established brands across
            publishing, e-commerce, and commercial operations. His hands-on track record includes
            ventures such as <strong>You Minox</strong>, <strong>Venzzio</strong>, and{" "}
            <strong>Proflimsa</strong> — reflecting a long-term commitment to durable, reader-first
            and customer-first businesses.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {BRAND_PORTFOLIO.map((venture) => (
              <div
                key={venture.name}
                className="rounded-2xl border border-[#e2ddd2] bg-[#f8f7f4] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold text-[#0b1820]">
                    {venture.name}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#b45309]">
                    {venture.tag}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">{venture.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tier 3: Two-Column Bottom Row (Official Founder Site + Direct Contact) */}
        <div className="grid gap-6 md:grid-cols-12">
          <section className="card card-static p-7 sm:p-8 md:col-span-5 flex flex-col justify-between">
            <div>
              <span className="eyebrow">04 · Founder Profile</span>
              <h2 className="mt-2 font-display text-xl font-extrabold text-[#0b1820]">
                Official Personal Hub of FrameMatPlanner&apos;s Founder
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#334155]">
                To explore additional digital publications, brand-building insights, and
                entrepreneurial work led by the owner of FrameMatPlanner.com, visit the official
                personal website of{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#b45309] underline decoration-amber-500 underline-offset-4 hover:text-[#0b1820]"
                >
                  Charlie Lingan
                </a>
                .
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-[#e2ddd2] text-xs font-semibold">
              <Link
                href="/#simulator"
                className="rounded-full bg-[#0b1820] px-4 py-2 text-white hover:bg-[#b45309] transition-colors"
              >
                Open Frame Simulator →
              </Link>
              <Link
                href="/about/"
                className="rounded-full border border-[#e2ddd2] bg-[#f8f7f4] px-4 py-2 text-[#0b1820] hover:border-[#b45309] transition-colors"
              >
                Framing Methodology
              </Link>
            </div>
          </section>

          <section className="rounded-3xl bg-[#0b1820] text-slate-200 p-7 sm:p-8 md:col-span-7 border border-[#1d3545]">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-300">
              05 · Direct Editorial Desk
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
              Reach FrameMatPlanner&apos;s Publisher for Framing Corrections &amp; Inquiries
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Have a question about an unusual print proportion, spotted a mat board thickness or
              blade compatibility detail we should refine, or want to discuss commercial
              collaborations with FrameMatPlanner.com? Write directly to our official publisher
              inbox:
            </p>
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Official Owner Email
                </div>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-lg font-extrabold text-amber-300 underline decoration-amber-300/50 underline-offset-4 hover:text-white"
                >
                  info@charlielingan.com
                </a>
              </div>
              <div className="text-xs text-slate-400">
                <div className="font-semibold text-white">{LEGAL_OWNER.name}</div>
                <div>{LEGAL_OWNER.location}</div>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-400">
              <Link href="/affiliate-disclosure/" className="hover:text-amber-300 underline">
                Amazon Affiliate Disclosure
              </Link>
              <Link href="/privacy-policy/" className="hover:text-amber-300 underline">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service/" className="hover:text-amber-300 underline">
                Terms of Service
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
