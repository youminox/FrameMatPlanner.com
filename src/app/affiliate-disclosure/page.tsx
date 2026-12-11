import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Official FTC and Amazon Associates Affiliate Disclosure for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="wrap max-w-4xl py-16">
      <span className="eyebrow">FTC &amp; Amazon Associates Compliance</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820]">
        Amazon Affiliate Disclosure — {SITE_DOMAIN}
      </h1>
      <div className="mt-8 space-y-5 rounded-3xl border border-[#e2ddd2] bg-white p-7 text-sm leading-relaxed text-[#334155] sm:p-10">
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 font-semibold text-[#0b1820]">
          As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.
        </p>
        <p>
          <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong> (domiciled in{" "}
          <strong>{LEGAL_OWNER.location}</strong>, email:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>
          ), participates in the Amazon Services LLC Associates Program (United States, tracking ID{" "}
          <code>charlielingan-20</code>) and the Amazon EU Associates Program (Spain/Europe,
          tracking ID <code>charlielingan-21</code>), affiliate advertising programs designed to
          provide a means for independent editorial sites to earn advertising fees by linking to
          Amazon.com and Amazon.es.
        </p>
        <p>
          Clicking an affiliate link and making a purchase never increases the price you pay.
          Editorial recommendations, sizing formulas, and archival material evaluations are written
          independently based on structural framing tolerances, bevel-core chemistry, and hardware
          compatibility. Every outbound Amazon affiliate link on this site is explicitly tagged with{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code> in full compliance with Google Search
          Essentials.
        </p>
      </div>
    </div>
  );
}
