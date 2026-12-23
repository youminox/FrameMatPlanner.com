import { getAllArticleIndex, getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, INFO_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const SITEMAP_IDS = [
  "core.xml",
  "transactional.xml",
  "informational-1.xml",
  "informational-2.xml",
  "informational-3.xml",
];

export function generateStaticParams() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

function buildUrlSet(entries: Array<{ loc: string; lastmod: string; priority: string }>) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const today = "2026-12-10";
  const all = getAllArticleIndex();

  if (id === "core.xml") {
    const coreUrls: Array<{ loc: string; lastmod: string; priority: string }> = [
      { loc: `${SITE_URL}/`, lastmod: today, priority: "1.0" },
      { loc: `${SITE_URL}/guides/`, lastmod: today, priority: "0.9" },
      { loc: `${SITE_URL}/about/`, lastmod: today, priority: "0.5" },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: today, priority: "0.7" },
      { loc: `${SITE_URL}/affiliate-disclosure/`, lastmod: today, priority: "0.4" },
      { loc: `${SITE_URL}/privacy-policy/`, lastmod: today, priority: "0.3" },
      { loc: `${SITE_URL}/terms-of-service/`, lastmod: today, priority: "0.3" },
      { loc: `${SITE_URL}/contact/`, lastmod: today, priority: "0.4" },
    ];
    for (const c of CLUSTERS) {
      coreUrls.push({ loc: `${SITE_URL}/category/${c.id}/`, lastmod: today, priority: "0.85" });
      const infoCount = getArticlesByCluster(c.id).filter((a) => a.type === "informational").length;
      const totalPages = Math.max(1, Math.ceil(infoCount / INFO_PER_HUB_PAGE));
      for (let p = 2; p <= totalPages; p++) {
        coreUrls.push({
          loc: `${SITE_URL}/category/${c.id}/page/${p}/`,
          lastmod: today,
          priority: "0.7",
        });
      }
    }
    return new Response(buildUrlSet(coreUrls), {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }

  if (id === "transactional.xml") {
    const trans = all.filter((a) => a.type === "transactional");
    return new Response(
      buildUrlSet(
        trans.map((a) => ({
          loc: `${SITE_URL}/${a.slug}/`,
          lastmod: a.updatedAt || today,
          priority: a.requiresImage ? "0.9" : "0.8",
        }))
      ),
      { headers: { "Content-Type": "application/xml; charset=utf-8" } }
    );
  }

  const info = all.filter((a) => a.type === "informational");
  let slice = info.slice(0, 500);
  if (id === "informational-2.xml") slice = info.slice(500, 1000);
  else if (id === "informational-3.xml") slice = info.slice(1000, 1500);

  return new Response(
    buildUrlSet(
      slice.map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || today,
        priority: "0.75",
      }))
    ),
    { headers: { "Content-Type": "application/xml; charset=utf-8" } }
  );
}
