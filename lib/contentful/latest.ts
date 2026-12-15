import { getArticles } from "./articles";
import { getFitPics } from "./fitpics";
import { getFeatures, getLockedIns, pillarPath } from "./pillars";
import { getHomepage } from "./homepage";
import type { Article, FitPic } from "./types";

type PillarEntry = Article | FitPic;

/** A single tile in the "14/16 LATEST" strip. */
export interface LatestTile {
  id: string;
  title: string;
  href: string;
  /** Pillar label shown on the tile, e.g. "COVERS", "FIT PIC". */
  label: string;
  /** Short blurb — shown only on the big "longest" tile. */
  excerpt?: string;
  image: { url: string; alt: string } | null;
}

/** Big "longest" tile + four square tiles, in display order. */
export interface LatestTiles {
  big: LatestTile | null;
  squares: LatestTile[];
}

const LABELS: Record<string, string> = {
  article: "COVERS",
  feature: "FEATURE",
  lockedIn: "LOCKED IN",
  fitPic: "FIT PIC",
};

/** Normalise any pillar entry (Covers / Feature / Locked In / Fit Pic) to a tile. */
function toTile(entry?: PillarEntry | null): LatestTile | null {
  if (!entry?.fields || !entry.sys?.id) return null;
  const typeId = entry.sys?.contentType?.sys?.id;
  const f = entry.fields as Partial<Article["fields"] & FitPic["fields"]>;
  const slug = f.slug;
  if (!slug) return null;

  // Fit Pics carry their visual in `image`; the article-shaped pillars use
  // `thumbnail`, falling back to the featured image.
  const asset = typeId === "fitPic" ? f.image : f.thumbnail ?? f.featuredImage;
  const alt =
    (typeId === "fitPic" ? f.imageAltTag : f.thumbnailAltTag) ??
    f.title ??
    "";
  const url = asset?.fields?.file?.url;

  return {
    id: entry.sys.id,
    title: f.title ?? "",
    href: `${pillarPath(typeId)}/${slug}`,
    label: LABELS[typeId ?? ""] ?? "14/16",
    excerpt: f.excerpt ?? f.introductionText,
    image: url ? { url: `https:${url}`, alt } : null,
  };
}

/**
 * Build the "LATEST" tiles shown at the foot of an article.
 *
 * - **Big tile**: the homepage hero article; falls back to the homepage's
 *   second-tile (first featured) article, then the newest Cover.
 * - **1st square**: the homepage's second-tile article; falls back to the next
 *   newest Cover. So on the hero's own page the big tile becomes the second-tile
 *   article and the square becomes another latest Cover — and vice versa.
 * - **Squares 2–4**: the latest Fit Pic, Locked In and Feature.
 *
 * The current entry is never shown, and no entry appears twice.
 */
export async function getLatestTiles(
  currentId: string,
  preview = false,
): Promise<LatestTiles> {
  const [homepage, articles, fitpics, lockedins, features] = await Promise.all([
    getHomepage(preview),
    getArticles(preview),
    getFitPics(preview),
    getLockedIns(preview),
    getFeatures(preview),
  ]);

  const hp = homepage?.fields;
  // Cover candidates for the big tile + first square, in priority order:
  // hero, homepage second tile, then the rest of the Covers newest-first.
  const coverCandidates = [
    hp?.heroArticle,
    hp?.featuredArticles?.[0]?.fields?.article,
    ...articles,
  ];

  const used = new Set<string>([currentId]);
  const pick = (
    list: Array<PillarEntry | null | undefined>,
  ): LatestTile | null => {
    for (const entry of list) {
      const tile = toTile(entry);
      if (tile && !used.has(tile.id)) {
        used.add(tile.id);
        return tile;
      }
    }
    return null;
  };

  const big = pick(coverCandidates);
  const firstSquare = pick(coverCandidates);
  const latestFitpic = pick(fitpics);
  const latestLockedIn = pick(lockedins);
  const latestFeature = pick(features);

  const squares = [
    firstSquare,
    latestFitpic,
    latestLockedIn,
    latestFeature,
  ].filter((t): t is LatestTile => t !== null);

  return { big, squares };
}
