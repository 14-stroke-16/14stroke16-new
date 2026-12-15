import { fetchEntries, fetchEntry, fetchSlugs } from "./fetch";
import type { Article } from "./types";

// Features and Locked In are pillar content types cloned from Article, so they
// share the Article field shape. Minimal fetchers for their detail pages.

/** All Features, newest first (by Published Date). */
export const getFeatures = (preview = false) =>
  fetchEntries<Article>(
    { content_type: "feature", order: ["-fields.articlePublishedDate"] },
    preview,
  );

export const getFeatureSlugs = () => fetchSlugs("feature");
export const getFeatureBySlug = (slug: string, preview = false) =>
  fetchEntry<Article>(
    // include: 4 resolves nested refs — blogSections → contentRow → media → asset.
    { content_type: "feature", "fields.slug": slug, include: 4 },
    preview,
  );

/** All Locked In entries, newest first. */
export const getLockedIns = (preview = false) =>
  fetchEntries<Article>(
    { content_type: "lockedIn", order: ["-sys.createdAt"] },
    preview,
  );

export const getLockedInSlugs = () => fetchSlugs("lockedIn");
export const getLockedInBySlug = (slug: string, preview = false) =>
  fetchEntry<Article>(
    { content_type: "lockedIn", "fields.slug": slug, include: 4 },
    preview,
  );

/** Route base for a pillar entry, by its content type id. */
export function pillarPath(contentTypeId?: string): string {
  switch (contentTypeId) {
    case "feature":
      return "/features";
    case "lockedIn":
      return "/locked-in";
    case "fitPic":
      return "/fitpics";
    default:
      return "/articles";
  }
}
