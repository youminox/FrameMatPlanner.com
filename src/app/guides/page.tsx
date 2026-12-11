import type { Metadata } from "next";
import Link from "next/link";
import { getAllArticleIndex } from "@/lib/articles";
import { CLUSTERS, INFO_PER_HUB_PAGE, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Complete Framing & Matting Guide Directory",
  description:
    "Browse all 10 framing clusters, 600 commercial buyer's comparisons, and 1,500 exact print-to-frame measurement guides on FrameMatPlanner.com.",
  alternates: { canonical: `${SITE_URL}/guides/` },
};

export default function GuidesDirectoryPage() {
  const all = getAllArticleIndex();
  const counts = new Map<string, { trans: number; info: number }>();
  for (const a of all) {
    const c = counts.get(a.cluster) || { trans: 0, info: 0 };
    if (a.type === "transactional") c.trans++;
    else c.info++;
    counts.set(a.cluster, c);
  }

  return (
    <div className="wrap py-14">
      <span className="eyebrow">Complete Topical Index</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0b1820] sm:text-4xl">
        {SITE_DOMAIN} Framing &amp; Matting Directory
      </h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#475569] sm:text-base">
        Every guide and buyer&apos;s comparison is organized into 10 non-overlapping framing silos so
        both readers and search engines can reach any specification within 2 to 3 clicks.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {CLUSTERS.map((c) => {
          const stat = counts.get(c.id) || { trans: 0, info: 0 };
          const pages = Math.max(1, Math.ceil(stat.info / INFO_PER_HUB_PAGE));
          return (
            <div key={c.id} className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#b45309]">
                  {c.eyebrow}
                </span>
                <span className="font-mono text-xs font-bold text-[#475569]">
                  {stat.trans + stat.info} published
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl font-extrabold text-[#0b1820]">
                <Link href={`/category/${c.id}/`} className="hover:text-[#b45309]">
                  {c.name}
                </Link>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">{c.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/category/${c.id}/`}
                  className="rounded-lg bg-[#0b1820] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#b45309]"
                >
                  Open Hub ({stat.trans} Reviews + Page 1)
                </Link>
                {pages > 1 &&
                  Array.from({ length: pages - 1 }, (_, idx) => idx + 2).map((p) => (
                    <Link
                      key={p}
                      href={`/category/${c.id}/page/${p}/`}
                      className="rounded-lg border border-[#d6cfc2] bg-[#faf8f4] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0b1820] hover:border-[#b45309]"
                    >
                      P.{p}
                    </Link>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
