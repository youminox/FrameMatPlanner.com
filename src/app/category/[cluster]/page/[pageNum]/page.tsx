import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryHubView from "@/components/CategoryHubView";
import { getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, INFO_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  const params: Array<{ cluster: string; pageNum: string }> = [];
  for (const c of CLUSTERS) {
    const infoCount = getArticlesByCluster(c.id).filter((a) => a.type === "informational").length;
    const totalPages = Math.max(1, Math.ceil(infoCount / INFO_PER_HUB_PAGE));
    for (let p = 2; p <= totalPages; p++) {
      params.push({ cluster: c.id, pageNum: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; pageNum: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId, pageNum } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};
  const p = Number(pageNum) || 2;
  const canonical = `${SITE_URL}/category/${cluster.id}/page/${p}/`;
  return {
    title: `${cluster.name} — Page ${p}`,
    description: `${cluster.description} Browse page ${p} of our ${cluster.shortName} technical framing guides.`,
    alternates: { canonical },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; pageNum: string }>;
}) {
  const { cluster: clusterId, pageNum } = await params;
  const cluster = getClusterById(clusterId);
  const p = Number(pageNum);
  if (!cluster || !Number.isInteger(p) || p < 2) notFound();
  const articles = getArticlesByCluster(cluster.id);
  const infoCount = articles.filter((a) => a.type === "informational").length;
  const totalPages = Math.max(1, Math.ceil(infoCount / INFO_PER_HUB_PAGE));
  if (p > totalPages) notFound();

  return <CategoryHubView cluster={cluster} articles={articles} pageNum={p} />;
}
