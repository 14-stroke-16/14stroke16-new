import type { Article, FitPic } from "./types";

/** A single row in a pillar index (Covers / Features / Locked In) list page. */
export interface PillarListItem {
  id: string;
  title: string;
  talentName: string;
  /** DD/MM/YYYY (UTC). */
  dateLabel: string;
  /** Publication year, used by the year-tab filter. */
  year: number | null;
  excerpt: string;
  href: string;
  image: { url: string; alt: string; width: number; height: number } | null;
}

/** DD/MM/YYYY in UTC, to avoid timezone drift. */
function formatDMY(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

/**
 * Map pillar entries (which all share the Article shape) to the list-row shape,
 * newest first by published date. `hrefBase` is the pillar's route base, e.g.
 * "/articles", "/features", "/locked-in".
 */
export function toPillarListItems(
  items: Article[],
  hrefBase: string,
): PillarListItem[] {
  const ts = (a: Article) =>
    a.fields.articlePublishedDate
      ? Date.parse(a.fields.articlePublishedDate)
      : 0;

  return [...items]
    .sort((a, b) => ts(b) - ts(a))
    .map((a) => {
      const f = a.fields;
      const file = f.thumbnail?.fields?.file;
      const dims = file?.details?.image;
      const d = f.articlePublishedDate ? new Date(f.articlePublishedDate) : null;
      return {
        id: a.sys.id,
        title: f.title,
        talentName: f.talentName ?? "",
        dateLabel: formatDMY(f.articlePublishedDate),
        year: d && !Number.isNaN(d.getTime()) ? d.getUTCFullYear() : null,
        excerpt: f.excerpt ?? "",
        href: `${hrefBase}/${f.slug}`,
        image: file
          ? {
              url: `https:${file.url}`,
              alt: f.thumbnailAltTag ?? f.title,
              width: dims?.width ?? 800,
              height: dims?.height ?? 1000,
            }
          : null,
      };
    });
}

/**
 * Map Fit Pic entries to pillar list rows, newest first. Fit Pics have their
 * own shape (image + excerpt, no publish date) and, for now, no detail pages —
 * so rows carry no year (the year-tab filter stays hidden) and an empty href
 * (PillarIndex renders them as non-clickable).
 */
export function toFitPicListItems(items: FitPic[]): PillarListItem[] {
  return items.map((p) => {
    const f = p.fields;
    const file = f.image?.fields?.file;
    const dims = file?.details?.image;
    return {
      id: p.sys.id,
      title: f.title,
      talentName: f.talentName ?? "",
      dateLabel: "",
      year: null,
      excerpt: f.excerpt ?? "",
      href: "",
      image: file
        ? {
            url: `https:${file.url}`,
            alt: f.imageAltTag ?? f.title,
            width: dims?.width ?? 800,
            height: dims?.height ?? 1000,
          }
        : null,
    };
  });
}
