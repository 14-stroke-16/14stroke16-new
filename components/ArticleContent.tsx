import Image from "next/image";
import Link from "next/link";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import {
  isTextBlock,
  isHeadingBlock,
  isMediaBlock,
  isContentRow,
  isQuoteBlock,
  isImageBlock,
  isVideoBlock,
  type Article,
  type ContentfulAsset,
  type ContentRow,
  type MediaBlock,
} from "@/lib/contentful/types";
import Media from "@/components/Media";
import VideoEmbed from "@/components/VideoEmbed";
import LatestSection from "@/components/LatestSection";
import ArticleMeta from "@/components/ArticleMeta";

/** Absolute URL for a Contentful asset, or null. */
const assetUrl = (a?: ContentfulAsset) =>
  a?.fields?.file?.url ? `https:${a.fields.file.url}` : null;

/** Format an ISO date as DD/MM/YYYY (UTC, to avoid timezone drift). */
function formatDate(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

/** Maps a category label to its pillar listing page, for the "back" link. */
const PILLAR_BACK: Record<string, { href: string; label: string }> = {
  Covers: { href: "/articles", label: "Covers" },
  Feature: { href: "/features", label: "Features" },
  "Locked In": { href: "/locked-in", label: "Locked In" },
};

/** Caption shown under media, e.g. "SOURCE: GETTY IMAGES". */
function Caption({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <figcaption className="mt-2 text-xs uppercase tracking-wide text-black/60">
      {text}
    </figcaption>
  );
}

/**
 * The visual part of a Media block (no caption): an embedded video URL, an
 * uploaded video, or an image. Fills the width of its container.
 */
function MediaVisual({
  media,
  priority,
  fill,
}: {
  media: MediaBlock["fields"];
  priority?: boolean;
  /** Fill the parent box and crop to it (object-cover) for uniform-height rows. */
  fill?: boolean;
}) {
  const { asset, videoUrl, altText, caption } = media;

  if (videoUrl) {
    return <VideoEmbed url={videoUrl} title={caption || altText} />;
  }

  const url = assetUrl(asset);
  if (!url) return null;

  const type = asset?.fields.file.contentType;
  if ((type || "").startsWith("video/")) {
    return (
      <Media
        src={url}
        type={type}
        className={fill ? "h-full w-full object-cover" : "w-full"}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={url}
        alt={altText || ""}
        fill
        priority={priority}
        sizes="(min-width: 768px) 33vw, 100vw"
        className="object-cover"
      />
    );
  }

  const dims = asset?.fields.file.details?.image;
  return (
    <Image
      src={url}
      alt={altText || ""}
      width={dims?.width ?? 1200}
      height={dims?.height ?? 800}
      priority={priority}
      className="h-auto w-full"
    />
  );
}

/** A standalone single media block — centred ("in the middle"), with caption. */
function MediaFigure({ media }: { media: MediaBlock["fields"] }) {
  return (
    <figure className="mx-auto w-full max-w-[820px]">
      <MediaVisual media={media} />
      <Caption text={media.caption} />
    </figure>
  );
}

/**
 * A content row — 2–3 items side by side, full width, stacking to one column
 * on mobile. Items can be Media or Text.
 */
function ContentRowBlock({ row }: { row: ContentRow["fields"] }) {
  const items = row.items ?? [];
  if (!items.length) return null;
  const cols = items.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2";

  return (
    <div className={`grid w-full grid-cols-1 gap-5 md:gap-6 ${cols}`}>
      {items.map((item, i) => {
        if (isMediaBlock(item)) {
          return (
            <figure key={i} className="w-full">
              {/* Fixed 2:3 box + object-cover so mixed-size uploads line up
                  at a uniform height instead of 2-tall-1-short. */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-black/5">
                <MediaVisual media={item.fields} fill />
              </div>
              <Caption text={item.fields.caption} />
            </figure>
          );
        }
        if (isTextBlock(item)) {
          return (
            <div
              key={i}
              className="text-body whitespace-pre-wrap text-base leading-relaxed"
            >
              {item.fields.textBlockText}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

// The full article body — meta line, title, intro, featured image, the
// blogSections body (text / heading / media / quote / content rows) and
// credits. Shared by Covers (article), Features and Locked In, which all share
// the Article field shape. `category` is the section name (Covers / Feature /
// Locked In), shown in the top meta line.
export default function ArticleContent({
  article,
  category,
}: {
  article: Article;
  category?: string;
}) {
  const {
    title,
    author,
    plugSocket,
    featuredImage,
    featuredImageAltTag,
    credits,
    introductionText,
    articlePublishedDate,
    blogSections,
  } = article.fields;

  return (
    <>
    <article className="mx-auto my-10 w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
      {/* Back to the pillar listing this entry belongs to. */}
      {category && PILLAR_BACK[category] && (
        <Link
          href={PILLAR_BACK[category].href}
          className="mb-8 inline-flex items-center text-xs font-medium uppercase tracking-[0.15em] text-black/60 transition-colors hover:text-black"
        >
          Back to {PILLAR_BACK[category].label}
        </Link>
      )}

      {/* Masthead — centred, single column. Meta line appears only here. */}
      <header className="mx-auto max-w-[1000px] text-center">
        <ArticleMeta
          category={category}
          author={author}
          plugSocket={plugSocket}
          date={formatDate(articlePublishedDate)}
        />
        <h1 className="mt-6 text-4xl font-bold uppercase leading-[1.05] md:text-5xl xl:text-6xl">
          {title}
        </h1>
        {introductionText && (
          <div className="text-body mx-auto mt-6 max-w-[1000px] whitespace-pre-wrap text-justify text-base leading-relaxed xl:text-lg">
            {introductionText}
          </div>
        )}
      </header>

      {/* Full-width rule separating the masthead from the body (as in the design). */}
      <div className="-mx-4 mt-10 border-t border-black/15 sm:-mx-6 md:mt-14 lg:-mx-10" />

      {featuredImage && (
        <figure className="mx-auto mt-10 w-full max-w-[920px]">
          <Media
            src={`https:${featuredImage.fields.file.url}`}
            type={featuredImage.fields.file.contentType}
            alt={featuredImageAltTag ?? title}
            className="h-auto w-full"
            width={featuredImage.fields.file.details?.image?.width ?? 1200}
            height={featuredImage.fields.file.details?.image?.height ?? 800}
          />
        </figure>
      )}

      {/* Body: a readable centred column for text/heading/quote/single media;
          content rows break out to full width. */}
      <div className="rich-text mt-12 flex flex-col gap-10 overflow-x-hidden md:mt-16 md:gap-12">
        {blogSections?.map((section, index) => {
          // Heading — the "PARAGRAPH TITLE"
          if (isHeadingBlock(section)) {
            return (
              <h2
                key={index}
                className="mx-auto w-full max-w-[820px] text-xl font-bold uppercase leading-tight xl:text-2xl"
              >
                {section.fields.text}
              </h2>
            );
          }

          // Text — centred reading column
          if (isTextBlock(section)) {
            return (
              <div
                key={index}
                className="text-body mx-auto w-full max-w-[820px] whitespace-pre-wrap text-justify text-base leading-relaxed xl:text-xl"
              >
                {section.fields.textBlockText}
              </div>
            );
          }

          // Media — single, centred ("in the middle")
          if (isMediaBlock(section)) {
            return <MediaFigure key={index} media={section.fields} />;
          }

          // Content row — full width, stacks on mobile
          if (isContentRow(section)) {
            return <ContentRowBlock key={index} row={section.fields} />;
          }

          // Quote — large, centred
          if (isQuoteBlock(section)) {
            return (
              <blockquote
                key={index}
                className="mx-auto w-full max-w-[900px] px-3 py-4 text-center text-3xl font-bold leading-tight md:text-4xl xl:text-5xl"
              >
                {section.fields.quoteBlockText}
              </blockquote>
            );
          }

          /* ---- legacy blocks (un-migrated entries) ---- */

          if (isImageBlock(section) && section.fields.image?.fields?.file) {
            const dimensions = section.fields.image.fields.file.details?.image;
            return (
              <figure key={index} className="mx-auto w-full max-w-[820px]">
                <Image
                  src={`https:${section.fields.image.fields.file.url}`}
                  alt={section.fields.imageAltText || ""}
                  width={dimensions?.width ?? 1200}
                  height={dimensions?.height ?? 800}
                  className="h-auto w-full"
                />
              </figure>
            );
          }

          if (isVideoBlock(section)) {
            const { videoUrl, videoFile, caption } = section.fields;
            return (
              <figure key={index} className="mx-auto w-full max-w-[820px]">
                {videoUrl ? (
                  <VideoEmbed url={videoUrl} title={caption} />
                ) : videoFile ? (
                  <Media
                    src={`https:${videoFile.fields.file.url}`}
                    type={videoFile.fields.file.contentType}
                    className="w-full"
                  />
                ) : null}
                <Caption text={caption} />
              </figure>
            );
          }

          return null;
        })}
      </div>

      {credits && (
        <div className="mt-10 pt-5 text-center text-sm text-gray-300 [&_a]:underline [&_a]:underline-offset-2">
          {documentToReactComponents(credits)}
        </div>
      )}
    </article>
    <LatestSection currentId={article.sys.id} />
    </>
  );
}
