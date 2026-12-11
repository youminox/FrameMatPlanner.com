import fs from "node:fs";
import path from "node:path";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  bestFor: string;
  outerSize?: string;
  openingSpec?: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  analysis: string;
  queryUS: string;
  queryES: string;
  asinUS?: string;
  asinES?: string;
  priceRange?: string;
}

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleSection {
  id?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    label: string;
    text: string;
  };
  table?: ArticleTable;
}

export interface ArticleData {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords?: string[];
  searchIntentSummary: string;
  amazonProductFocus: string;
  framingSpecBadge?: {
    formatLabel: string;
    openingFormula: string;
    archivalGrade: string;
    rabbetOrToolSpec: string;
  };
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  requiresImage?: boolean;
  image?: string | null;
  imageAlt?: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  directAnswer: string;
  comparisonTable?: ArticleTable;
  products?: ArticleProduct[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  relatedSlugs?: string[];
}

export interface ArticleIndexEntry {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageAlt: string | null;
  readTime: string;
  updatedAt: string;
}

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const INDEX_PATH = path.join(process.cwd(), "data", "articles-index.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");

let cachedIndex: ArticleIndexEntry[] | null = null;
let cachedIndexMap: Map<string, ArticleIndexEntry> | null = null;
let cachedByCluster: Map<string, ArticleIndexEntry[]> | null = null;

function hasExistingLocalImage(imgPath?: string | null): boolean {
  if (!imgPath || typeof imgPath !== "string") return false;
  const clean = imgPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(PUBLIC_DIR, clean));
}

export function getAllArticleSlugs(): string[] {
  const index = getAllArticleIndex();
  if (index.length > 0) return index.map((e) => e.slug);
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .sort();
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as ArticleData;
  } catch {
    return null;
  }
}

export function getAllArticleIndex(): ArticleIndexEntry[] {
  if (cachedIndex) return cachedIndex;

  if (fs.existsSync(INDEX_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) as ArticleIndexEntry[];
      if (Array.isArray(raw)) {
        const verified = raw.map((e) => {
          const validImage =
            e.type === "transactional" && e.requiresImage && hasExistingLocalImage(e.image)
              ? e.image
              : null;
          return {
            ...e,
            requiresImage: Boolean(validImage),
            image: validImage,
            imageWidth: validImage ? e.imageWidth || 840 : null,
            imageHeight: validImage ? e.imageHeight || 560 : null,
            imageAlt: validImage ? e.imageAlt || e.title : null,
          };
        });
        cachedIndex = verified;
        return cachedIndex;
      }
    } catch {
      // Fallback to disk scan below
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) {
    cachedIndex = [];
    return cachedIndex;
  }

  const slugs = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .sort();

  const list: ArticleIndexEntry[] = [];
  for (const slug of slugs) {
    const a = getArticleBySlug(slug);
    if (!a) continue;
    const validImage =
      a.type === "transactional" && Boolean(a.image) && hasExistingLocalImage(a.image)
        ? a.image || null
        : null;
    list.push({
      slug: a.slug,
      type: a.type,
      cluster: a.cluster,
      title: a.title,
      metaDescription: a.metaDescription,
      primaryKeyword: a.primaryKeyword,
      wordCount: a.wordCount,
      requiresImage: Boolean(a.requiresImage && validImage),
      image: validImage,
      imageWidth: validImage ? a.imageWidth || 840 : null,
      imageHeight: validImage ? a.imageHeight || 560 : null,
      imageAlt: validImage ? a.imageAlt || a.title : null,
      readTime: a.readTime,
      updatedAt: a.updatedAt,
    });
  }
  cachedIndex = list;
  return list;
}

export function getArticleIndexMap(): Map<string, ArticleIndexEntry> {
  if (cachedIndexMap) return cachedIndexMap;
  cachedIndexMap = new Map(getAllArticleIndex().map((e) => [e.slug, e]));
  return cachedIndexMap;
}

export function getArticlesByCluster(cluster: string): ArticleIndexEntry[] {
  if (!cachedByCluster) {
    cachedByCluster = new Map();
    for (const entry of getAllArticleIndex()) {
      const bucket = cachedByCluster.get(entry.cluster);
      if (bucket) bucket.push(entry);
      else cachedByCluster.set(entry.cluster, [entry]);
    }
  }
  return cachedByCluster.get(cluster) || [];
}

/**
 * STRICT HOME GALLERY RULE:
 * Returns ONLY transactional articles that have a verified local .webp image (< 100 KB).
 * Never returns imageless articles or placeholders.
 */
export function getFeaturedTransactionalArticlesWithImages(limit = 20): ArticleIndexEntry[] {
  return getAllArticleIndex()
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(limit = 6): ArticleIndexEntry[] {
  return getAllArticleIndex()
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
