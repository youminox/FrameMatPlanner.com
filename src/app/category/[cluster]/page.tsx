import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryHubView from "@/components/CategoryHubView";
import { getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};
  const canonical = `${SITE_URL}/category/${cluster.id}/`;
  return {
    title: cluster.name,
    description: cluster.description,
    alternates: { canonical },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();
  const articles = getArticlesByCluster(cluster.id);
  return <CategoryHubView cluster={cluster} articles={articles} pageNum={1} />;
}
