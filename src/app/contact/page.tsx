import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal Notice & Contact",
  description: `Legal ownership notice and direct editorial contact for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <div className="wrap max-w-4xl py-16">
      <span className="eyebrow">Legal Notice &amp; Publisher Contact</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820]">
        Contact &amp; Legal Notice — {SITE_DOMAIN}
      </h1>
      <div className="mt-8 space-y-5 rounded-3xl border border-[#e2ddd2] bg-white p-7 text-sm leading-relaxed text-[#334155] sm:p-10">
        <p>
          In accordance with digital publishing transparency standards, this website (
          <strong>{SITE_DOMAIN}</strong>) is owned and managed by:
        </p>
        <dl className="grid gap-3 rounded-2xl border border-[#ede9df] bg-[#faf8f4] p-5 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b]">
              Owner / Publisher
            </dt>
            <dd className="mt-1 font-display text-base font-bold text-[#0b1820]">
              {LEGAL_OWNER.name}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b]">
              Domicile
            </dt>
            <dd className="mt-1 font-display text-base font-bold text-[#0b1820]">
              {LEGAL_OWNER.location}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b]">
              Official Email
            </dt>
            <dd className="mt-1 font-mono text-sm font-bold text-[#b45309]">
              <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
                {LEGAL_OWNER.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b]">
              Domain
            </dt>
            <dd className="mt-1 font-mono text-sm font-bold text-[#0b1820]">{SITE_DOMAIN}</dd>
          </div>
        </dl>
        <p>
          Have a tricky framing measurement, custom museum mat inquiry, or factual correction for
          one of our sizing tables? Reach us directly at{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>{" "}
          or open the Framing AI Chat widget in the bottom-right corner of any page.
        </p>
      </div>
    </div>
  );
}
