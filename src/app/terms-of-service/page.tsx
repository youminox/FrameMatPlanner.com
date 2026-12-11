import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing access to ${SITE_DOMAIN}, framing sizing calculators, editorial guides, and third-party affiliate links.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  return (
    <div className="wrap max-w-4xl py-16">
      <span className="eyebrow">Legal Documentation</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820]">
        Terms of Service — {SITE_DOMAIN}
      </h1>
      <div className="mt-8 space-y-5 rounded-3xl border border-[#e2ddd2] bg-white p-7 text-sm leading-relaxed text-[#334155] sm:p-10">
        <p>
          By accessing or using <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.location}, email:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>
          ), you agree to these Terms of Service.
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          1. Informational &amp; Measurement Disclaimer
        </h2>
        <p>
          All frame dimension outputs, mat window opening calculations, rabbet clearance tables, and
          product guides on {SITE_DOMAIN} are provided for informational and planning purposes.
          Manufacturing tolerances vary slightly by frame maker; always verify your physical frame
          interior rabbet and print dimensions with a steel ruler before cutting custom mat board
          or ordering custom glazing.
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          2. Third-Party Retailers &amp; Pricing
        </h2>
        <p>
          Outbound commercial links direct visitors to Amazon storefronts (`amazon.com` and
          `amazon.es`). Product pricing, stock availability, shipping policies, and warranties are
          governed exclusively by the respective retailer at the time of checkout.
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          3. Intellectual Property
        </h2>
        <p>
          All original calculator code, measurement guides, product analyses, and graphics published
          on {SITE_DOMAIN} are protected by copyright held by {LEGAL_OWNER.name}. Brand names such
          as Logan, Nielsen, Fletcher, or IKEA are referenced solely for compatibility and editorial
          identification and remain trademarks of their respective owners.
        </p>
      </div>
    </div>
  );
}
