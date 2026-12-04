import type { Document } from "@contentful/rich-text-types";

/** Generic Contentful entry wrapper used across content types. */
export interface Entry<TFields> {
  sys: {
    id: string;
    createdAt: string;
    /** Present on delivered entries; used to build pillar-aware links. */
    contentType?: { sys: { id: string } };
  };
  fields: TFields;
}

/** Minimal shape of a Contentful asset (image) as used by this site. */
export interface ContentfulAsset {
  fields: {
    title?: string;
    description?: string;
    file: {
      url: string;
      /** MIME type, e.g. "image/jpeg" or "video/mp4" — used to render video. */
      contentType?: string;
      details?: { image?: { width: number; height: number } };
    };
  };
}

/* ---- polymorphic content sections (article.blogSections, contentRow.items, aboutPage.additionalContent) ---- */

export interface TextBlock {
  sys: { contentType: { sys: { id: "textBlock" } } };
  fields: { textBlockText: string };
}

/** A bold section heading in the body — the "PARAGRAPH TITLE" in the design. */
export interface HeadingBlock {
  sys: { contentType: { sys: { id: "headingBlock" } } };
  fields: { text: string };
}

/**
 * Media — a single image OR video. The current block: an uploaded asset
 * (image or video) and/or a YouTube/Vimeo URL, with optional alt text and a
 * visible caption. Replaces the separate `image` and `videoBlock` types below,
 * which are kept only so existing (un-migrated) entries still render.
 */
export interface MediaBlock {
  sys: { contentType: { sys: { id: "media" } } };
  fields: {
    /** Uploaded image or video asset. */
    asset?: ContentfulAsset;
    /** Or a YouTube/Vimeo URL for an embedded video. */
    videoUrl?: string;
    altText?: string;
    /** Shown under the media, e.g. "SOURCE: GETTY IMAGES". */
    caption?: string;
  };
}

/**
 * Content Row — 2–3 items (Media and/or Text) laid out side by side, full
 * width, stacking to a single column on mobile.
 */
export interface ContentRow {
  sys: { contentType: { sys: { id: "contentRow" } } };
  fields: {
    /** Optional internal label; never rendered. */
    label?: string;
    items?: Array<MediaBlock | TextBlock>;
  };
}

/* ---- legacy block types (pre-`media`) — kept for un-migrated entries ---- */

export interface ImageBlock {
  sys: { contentType: { sys: { id: "image" } } };
  fields: { image: ContentfulAsset; imageAltText?: string };
}

export interface QuoteBlock {
  sys: { contentType: { sys: { id: "quoteBlock" } } };
  fields: { quoteBlockText: string };
}

export interface VideoBlock {
  sys: { contentType: { sys: { id: "videoBlock" } } };
  fields: {
    /** YouTube/Vimeo URL (long-form video). */
    videoUrl?: string;
    /** Or an uploaded Contentful video asset. */
    videoFile?: ContentfulAsset;
    caption?: string;
  };
}

export type ContentSection =
  | TextBlock
  | HeadingBlock
  | MediaBlock
  | ContentRow
  | QuoteBlock
  // legacy
  | ImageBlock
  | VideoBlock;

export const isTextBlock = (s: ContentSection): s is TextBlock =>
  s.sys.contentType.sys.id === "textBlock";
export const isHeadingBlock = (s: ContentSection): s is HeadingBlock =>
  s.sys.contentType.sys.id === "headingBlock";
export const isMediaBlock = (s: ContentSection): s is MediaBlock =>
  s.sys.contentType.sys.id === "media";
export const isContentRow = (s: ContentSection): s is ContentRow =>
  s.sys.contentType.sys.id === "contentRow";
export const isQuoteBlock = (s: ContentSection): s is QuoteBlock =>
  s.sys.contentType.sys.id === "quoteBlock";
export const isImageBlock = (s: ContentSection): s is ImageBlock =>
  s.sys.contentType.sys.id === "image";
export const isVideoBlock = (s: ContentSection): s is VideoBlock =>
  s.sys.contentType.sys.id === "videoBlock";

/* ---- article ---- */

export interface ArticleFields {
  title: string;
  slug: string;
  author?: string;
  plugSocket?: string;
  readTime?: number;
  articlePublishedDate?: string;
  introductionText?: string;
  featuredImage?: ContentfulAsset;
  featuredImageAltTag?: string;
  credits?: Document;
  blogSections?: ContentSection[];
  thumbnail?: ContentfulAsset;
  thumbnailAltTag?: string;
  excerpt?: string;
  /** Talent shown in the top banner (Covers pillar). */
  talentName?: string;
  /** Manual-only override for the banner's "latest" ordering. */
  bannerOverride?: string;
}
export type Article = Entry<ArticleFields>;

/* ---- events (content type: "events") ---- */

export interface EventFields {
  eventsTitle: string;
  slug: string;
  eventsThumbnail?: ContentfulAsset;
  eventDate?: string;
  eventLink?: string;
  eventDescription?: string;
}
export type EventItem = Entry<EventFields>;

/* ---- homepage (singleton, content type: "homepage") ---- */

export interface HomepageFields {
  internalTitle: string;
  bannerEnabled?: boolean;
  bannerCustomMessage?: string;
  /** The month/season's lead article — drives the hero's READ MORE link and,
   *  when heroHeadlineSource is "Article title", the headline. */
  heroArticle?: Article;
  heroBackground?: ContentfulAsset;
  heroHeadline: string;
  /** "Brand tagline" (default) or "Article title" — toggles the headline source. */
  heroHeadlineSource?: string;
  heroIntro?: string;
  heroCtaLabel?: string;
  heroCtaLink?: string;
  featuredArticles?: FeaturedArticle[];
  editorialImage?: ContentfulAsset;
  editorialLabel?: string;
  editorialText?: string;
  editorialCtaLabel?: string;
  editorialCtaLink?: string;
  fitPics?: FitPic[];
}
export type Homepage = Entry<HomepageFields>;

/* ---- nav link + site chrome (content types: "navLink", "siteChrome") ---- */

export interface NavLinkFields {
  label: string;
  href: string;
}
export type NavLink = Entry<NavLinkFields>;

export interface SiteChromeFields {
  internalTitle: string;
  /** "Homepage only" (default) or "Whole site". */
  scope?: string;
  navLinks?: NavLink[];
  footerLinks?: NavLink[];
  /** Hex colour for the header + footer background / text. */
  backgroundColor?: string;
  textColor?: string;
}
export type SiteChrome = Entry<SiteChromeFields>;

/* ---- fit pic (content type: "fitPic") ---- */

export interface FitPicFields {
  title: string;
  slug: string;
  image: ContentfulAsset;
  imageAltTag: string;
  excerpt: string;
  /** Talent shown in the top banner (Fit Pic pillar). */
  talentName?: string;
  /** Manual-only override for the banner's "latest" ordering. */
  bannerOverride?: string;
}
export type FitPic = Entry<FitPicFields>;

/* ---- featured article block (content type: "featuredArticle") ---- */

export interface FeaturedArticleFields {
  internalTitle: string;
  article: Article;
  headingOverride?: string;
  blurbOverride?: string;
  imageOverride?: ContentfulAsset;
  /** "Full bleed" (default) or "Contained" (smaller, padded, light bg). */
  imageStyle?: string;
  /** Optional per-tile colours (hex); fall back to the dark/light alternation. */
  backgroundColor?: string;
  textColor?: string;
}
export type FeaturedArticle = Entry<FeaturedArticleFields>;

/* ---- about page (singleton, content type: "aboutPage") ---- */

export interface AboutPageFields {
  internalTitle: string;
  eyebrow?: string;
  headline?: string;
  /** Intro paragraphs — blank line between paragraphs. */
  introText?: string;
  heroImage?: ContentfulAsset;
  beyondLabel?: string;
  beyondText?: string;
  beyondImage?: ContentfulAsset;
  goingLabel?: string;
  goingText?: string;
  goingImage?: ContentfulAsset;
  /** The large statement in the black band that closes the page. */
  closingStatement?: string;
  /** Free-form blocks (text / image / quote / video) appended below the
   *  designed sections — editor-managed, in order. */
  additionalContent?: ContentSection[];
}
export type AboutPage = Entry<AboutPageFields>;

/* ---- newsletter signup (singleton, content type: "newsletterSignup") ---- */

export interface NewsletterSignupFields {
  internalTitle: string;
  /** Master on/off for showing the signup form. Defaults to shown. */
  enabled?: boolean;
  heading?: string;
  description?: string;
  emailPlaceholder?: string;
  buttonLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  /** Small print / consent line shown under the form. */
  consentText?: string;
}
export type NewsletterSignup = Entry<NewsletterSignupFields>;
