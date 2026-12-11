import Link from "next/link";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getContextualProductForCluster } from "@/lib/amazon";
import type { ArticleIndexEntry } from "@/lib/articles";
import { INFO_PER_HUB_PAGE, SITE_URL, type ClusterDef } from "@/lib/site";

export default function CategoryHubView({
  cluster,
  articles,
  pageNum,
}: {
  cluster: ClusterDef;
  articles: ArticleIndexEntry[];
  pageNum: number;
}) {
  const transactional = articles.filter((a) => a.type === "transactional");
  const informational = articles.filter((a) => a.type === "informational");
  const totalPages = Math.max(1, Math.ceil(informational.length / INFO_PER_HUB_PAGE));
  const safePage = Math.min(Math.max(1, pageNum), totalPages);
  const start = (safePage - 1) * INFO_PER_HUB_PAGE;
  const pageInfo = informational.slice(start, start + INFO_PER_HUB_PAGE);

  const canonical =
    safePage === 1
      ? `${SITE_URL}/category/${cluster.id}/`
      : `${SITE_URL}/category/${cluster.id}/page/${safePage}/`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: cluster.name,
        item: `${SITE_URL}/category/${cluster.id}/`,
      },
      ...(safePage > 1
        ? [{ "@type": "ListItem", position: 3, name: `Page ${safePage}`, item: canonical }]
        : []),
    ],
  };

  return (
    <div className="pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="relative overflow-hidden border-b border-[#e2ddd2] bg-[#0b1820] py-14 text-white">
        <div className="hero-grid opacity-50" aria-hidden="true" />
        <div className="wrap relative">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-amber-300">
              Home
            </Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-amber-300">
              Framing Hubs
            </Link>
            <span>/</span>
            <span className="text-amber-300">{cluster.shortName}</span>
          </nav>

          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
            {cluster.eyebrow}
          </span>
          <h1 className="mt-3 max-w-4xl font-display text-3xl font-extrabold sm:text-4xl">
            {cluster.name}
            {safePage > 1 ? ` — Guides Page ${safePage}` : ""}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {cluster.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-mono text-slate-200">
            <span className="rounded-lg bg-white/10 px-3 py-1.5">
              {transactional.length} Buyer&apos;s Comparisons
            </span>
            <span className="rounded-lg bg-white/10 px-3 py-1.5">
              {informational.length} Technical Guides
            </span>
            <Link
              href="/#simulator"
              className="rounded-lg bg-[#d97706] px-3 py-1.5 font-sans font-bold text-white"
            >
              Open Live Simulator →
            </Link>
          </div>
        </div>
      </header>

      <div className="wrap mt-12 space-y-14">
        {/* Show ALL Transactional Comparisons directly on Page 1 so every commercial page is <= 2 clicks from Home */}
        {safePage === 1 && transactional.length > 0 && (
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow">Commercial Comparisons</span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0b1820]">
                  Top {cluster.shortName} Buyer&apos;s Guides ({transactional.length})
                </h2>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {transactional.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  className="card spot group flex flex-col overflow-hidden"
                >
                  {art.requiresImage && art.image ? (
                    <div className="aspect-[3/2] w-full overflow-hidden bg-[#0b1820]">
                      <img
                        src={art.image}
                        alt={art.imageAlt || art.title}
                        width={art.imageWidth || 840}
                        height={art.imageHeight || 560}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#b45309]">
                      Buyer&apos;s Comparison · {art.readTime}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-extrabold leading-snug text-[#0b1820] group-hover:text-[#b45309]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-[#475569]">
                      {art.metaDescription}
                    </p>
                    <span className="mt-auto pt-4 text-xs font-bold text-[#0b1820]">
                      Compare Specs →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Cluster Affiliate Card */}
        <AmazonProductCard product={getContextualProductForCluster(cluster.id)} />

        {/* Static Paginated Informational Guides (<= 3 Clicks from Home via Static HTML Page Links) */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">How-To &amp; Technical Sizing Guides</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0b1820]">
                {cluster.shortName} Reference Guides — Page {safePage} of {totalPages}
              </h2>
            </div>
          </div>

          {pageInfo.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pageInfo.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  className="card spot flex flex-col justify-between p-5"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                      Guide · {art.readTime}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-[#0b1820]">
                      {art.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#475569]">
                      {art.metaDescription}
                    </p>
                  </div>
                  <span className="mt-3 text-xs font-bold text-[#b45309]">Read guide →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#475569]">Guides in this cluster are being indexed.</p>
          )}

          {/* Clean Static HTML Pagination Bar (All page numbers directly linked for Googlebot <= 3 clicks) */}
          {totalPages > 1 && (
            <nav
              aria-label="Cluster Guide Pages"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const href =
                  p === 1 ? `/category/${cluster.id}/` : `/category/${cluster.id}/page/${p}/`;
                const active = p === safePage;
                return (
                  <Link
                    key={p}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-xl px-4 py-2 font-mono text-xs font-bold transition ${
                      active
                        ? "bg-[#0b1820] text-white"
                        : "border border-[#d6cfc2] bg-white text-[#0b1820] hover:border-[#b45309] hover:text-[#b45309]"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
