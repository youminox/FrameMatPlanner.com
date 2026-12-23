import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e2ddd2] bg-[#0b1820] text-slate-300">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="font-display text-xl font-extrabold text-white">
              {SITE_DOMAIN}
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Independent picture framing calculator, mat window overlap reference, and archival
              buying guide helping photographers, artists, graduates, and DIY framers get exact
              gallery proportions on the first cut.
            </p>
            <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
              As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases at no extra cost
              to you.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
              Sizing &amp; Art Clusters
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {CLUSTERS.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}/`} className="hover:text-white">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
              Mats, Tools &amp; Hardware
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {CLUSTERS.slice(5).map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}/`} className="hover:text-white">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
              Trust, Methodology &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/guides/" className="hover:text-white">
                  Full Framing Directory (2,100 Guides)
                </Link>
              </li>
              <li>
                <Link href="/about/" className="hover:text-white">
                  About Us &amp; Editorial Methodology
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure/" className="hover:text-white">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service/" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-white">
                  Legal Notice &amp; Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_DOMAIN} · This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-amber-400 underline-offset-4 hover:text-amber-300"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            . ({LEGAL_OWNER.location})
          </p>
          <p>
            Contact:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="text-amber-300 hover:underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
