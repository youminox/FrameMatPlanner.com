import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About FrameMatPlanner.com & Editorial Framing Methodology",
  description:
    "How FrameMatPlanner.com calculates picture frame outer sizes, mat window overlap tolerances, archival cotton rag specifications, and product comparisons.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <div className="wrap max-w-4xl py-16">
      <span className="eyebrow">E-E-A-T &amp; Testing Standards</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820] sm:text-4xl">
        About {SITE_DOMAIN} &amp; How We Research Framing Products
      </h1>

      <div className="mt-8 space-y-6 rounded-3xl border border-[#e2ddd2] bg-white p-7 text-sm leading-relaxed text-[#334155] sm:p-10">
        <p>
          <strong>{SITE_DOMAIN}</strong> was built to solve one of the most expensive everyday
          frustrations in home decor and studio art display: ordering a picture frame or cutting a
          mat board only to discover the artwork falls through the window or collides with the inner
          rabbet.
        </p>

        <h2 className="pt-2 font-display text-xl font-extrabold text-[#0b1820]">
          How We Research &amp; Evaluate Framing Hardware
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Exact Overlap &amp; Tolerance Verification:</strong> Every sizing table enforces
            the Fine Art Trade Guild standard 1/4-inch per-side window overlap (subtracting 0.5&quot;
            total from artwork width and height) unless float-mounting or deckle-edge reveals are
            explicitly specified.
          </li>
          <li>
            <strong>Archival Material Chemistry:</strong> We distinguish clearly between wood-pulp
            decorative mats, calcium-carbonate buffered alpha-cellulose conservation boards, and
            100% cotton museum rag in 4-ply (0.055&quot;) and 8-ply (0.110&quot;) thicknesses.
          </li>
          <li>
            <strong>Structural &amp; Rabbet Engineering:</strong> Commercial frame reviews evaluate
            miter corner joinery, rail rigidity on 18×24 to 27×40 posters, glazing thickness
            (0.060&quot;–0.118&quot; UV acrylic vs glass), and usable rabbet depth for double mats.
          </li>
          <li>
            <strong>Zero Fabricated Ratings:</strong> We never invent fake star ratings or synthetic
            review aggregates. Every comparison focuses on verifiable physical specifications,
            blade compatibility, and clear pros and limitations.
          </li>
        </ul>

        <h2 className="pt-2 font-display text-xl font-extrabold text-[#0b1820]">
          Publisher &amp; Ownership
        </h2>
        <p>
          {SITE_DOMAIN} is independently owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciled in <strong>{LEGAL_OWNER.location}</strong>.
          For editorial corrections, specification inquiries, or partnerships, contact{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>

        <div className="pt-4">
          <Link href="/#simulator" className="btn btn-primary">
            Try the Frame &amp; Mat Simulator →
          </Link>
        </div>
      </div>
    </div>
  );
}
