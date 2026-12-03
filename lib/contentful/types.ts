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

/* ---- polymorphic content sections (article.blogSections, community.communitySection, gallery.galleryImages) ---- */

export interface TextBlock {
  sys: { contentType: { sys: { id: "textBlock" } } };
  fields: { textBlockText: string };
}

export interface ImageBlock {
  sys: { contentType: { sys: { id: "image" } } };
  fields: { image: ContentfulAsset; altText: string };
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

export type ContentSection = TextBlock | ImageBlock | QuoteBlock | VideoBlock;

export const isTextBlock = (s: ContentSection): s is TextBlock =>
  s.sys.contentType.sys.id === "textBlock";
export const isImageBlock = (s: ContentSection): s is ImageBlock =>
  s.sys.contentType.sys.id === "image";
export const isQuoteBlock = (s: ContentSection): s is QuoteBlock =>
  s.sys.contentType.sys.id === "quoteBlock";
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

/* ---- community (content type: "community") ---- */

export interface CommunityFields {
  communityTitle: string;
  slug: string;
  communityThumbnail?: ContentfulAsset;
  CommunityThumbnailAltTag?: string;
  communitySection?: ContentSection[];
  communityArticlePublishedDate?: string;
  communityReadTime?: number;
  communityAuthor?: string;
  communityPlugSocket?: string;
  communityIntroductionText?: string;
}
export type CommunityItem = Entry<CommunityFields>;

/* ---- gallery (content type: "galleryImage") ---- */

export interface GalleryFields {
  galleryImageTitle: string;
  slug: string;
  galleryThumbnail?: ContentfulAsset;
  galleryThumbnailAltTag?: string;
  galleryImages?: ContentSection[];
  galleryCredits?: string;
  googleDriveLink?: string;
}
export type GalleryItem = Entry<GalleryFields>;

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
  teamMembers?: TeamMember[];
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

/* ---- team member (content type: "teamMember") ---- */

export interface TeamMemberFields {
  name: string;
  role: string;
  photo: ContentfulAsset;
  photoAltTag: string;
}
export type TeamMember = Entry<TeamMemberFields>;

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
