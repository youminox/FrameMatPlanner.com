import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_DOMAIN}, detailing analytics, Google AdSense Auto Ads, Amazon Associates links, AI chat logs, and user privacy rights.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="wrap max-w-4xl py-16">
      <span className="eyebrow">Legal Documentation</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820]">
        Privacy Policy — {SITE_DOMAIN}
      </h1>
      <div className="mt-8 space-y-5 rounded-3xl border border-[#e2ddd2] bg-white p-7 text-sm leading-relaxed text-[#334155] sm:p-10">
        <p>
          <strong>Effective Date:</strong> December 10, 2026. This website (
          <strong>{SITE_DOMAIN}</strong>) is owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciled in{" "}
          <strong>{LEGAL_OWNER.location}</strong> (contact:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>
          ).
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          1. Information We Collect
        </h2>
        <p>
          The Frame &amp; Mat Board Simulator runs locally inside your browser and does not require
          account registration or personal data submission. If you choose to use our online Framing
          AI Chat widget, your anonymous session identifier, messages, and page URL are stored
          securely so our editorial team can answer framing questions and improve response accuracy.
          Do not submit sensitive personal, financial, or payment information inside the chat.
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          2. Advertising &amp; Affiliate Cookies
        </h2>
        <p>
          We display Google AdSense Auto Ads and participate in the Amazon Services LLC Associates
          Program (and Amazon EU Associates Program). Third-party vendors, including Google and
          Amazon, may use cookies or local browser storage to serve relevant ads, measure referrals,
          or route you to your regional storefront (`amazon.com` or `amazon.es`). You can manage
          Google ad personalization via Google Ad Settings or disable cookies in your browser.
        </p>
        <h2 className="font-display text-lg font-extrabold text-[#0b1820]">
          3. Your Data Rights &amp; Contact
        </h2>
        <p>
          You may request access to, correction of, or deletion of any chat log or email
          correspondence associated with you by writing to{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#b45309] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
