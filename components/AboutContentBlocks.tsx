import Image from "next/image";
import Media from "@/components/Media";
import VideoEmbed from "@/components/VideoEmbed";
import {
  isTextBlock,
  isImageBlock,
  isQuoteBlock,
  isVideoBlock,
  type ContentSection,
  type ImageBlock,
  type VideoBlock,
  type TextBlock,
} from "@/lib/contentful/types";

// Shared with the designed sections in app/about/page.tsx so additional content
// lines up with the tiles above it.
const TEXT_PAD = "px-6 py-14 md:px-12 md:py-20 lg:px-16";

function paragraphs(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function Body({ text }: { text?: string }) {
  const paras = paragraphs(text);
  if (!paras.length) return null;
  return (
    <div className="max-w-xl space-y-5 text-[15px] leading-relaxed text-black/80 md:text-base">
      {paras.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

// A media block's photo/video filling its grid cell (object-cover), matching the
// section photos above.
function MediaCell({
  block,
  className = "",
}: {
  block: ImageBlock | VideoBlock;
  className?: string;
}) {
  if (isImageBlock(block)) {
    const file = block.fields.image?.fields?.file;
    if (!file) return null;
    return (
      <div className={`relative aspect-[4/5] bg-black/[0.06] lg:aspect-auto lg:min-h-[48vw] ${className}`}>
        <Media
          src={`https:${file.url}`}
          type={file.contentType}
          alt={block.fields.imageAltText || ""}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
    );
  }
  // Video block as a tile cell: a muted, looping background video (fill).
  const vf = block.fields.videoFile?.fields?.file;
  if (block.fields.videoUrl) {
    return (
      <div className={`relative aspect-[4/5] lg:aspect-auto lg:min-h-[48vw] ${className}`}>
        <div className="absolute inset-0 h-full w-full">
          <VideoEmbed url={block.fields.videoUrl} title={block.fields.caption} />
        </div>
      </div>
    );
  }
  if (vf) {
    return (
      <div className={`relative aspect-[4/5] bg-black lg:aspect-auto lg:min-h-[48vw] ${className}`}>
        <Media src={`https:${vf.url}`} type={vf.contentType} fill />
      </div>
    );
  }
  return null;
}

// A full-bleed, uncropped media band (a lone image/video with no paired text).
function MediaBand({ block }: { block: ImageBlock | VideoBlock }) {
  if (isImageBlock(block)) {
    const file = block.fields.image?.fields?.file;
    if (!file) return null;
    const dim = file.details?.image;
    return (
      <Image
        src={`https:${file.url}`}
        alt={block.fields.imageAltText || ""}
        width={dim?.width ?? 1600}
        height={dim?.height ?? 1066}
        sizes="100vw"
        className="h-auto w-full"
      />
    );
  }
  const { videoUrl, videoFile, caption } = block.fields;
  return (
    <div>
      {videoUrl ? (
        <VideoEmbed url={videoUrl} title={caption} />
      ) : videoFile?.fields?.file ? (
        <Media
          src={`https:${videoFile.fields.file.url}`}
          type={videoFile.fields.file.contentType}
          className="w-full"
        />
      ) : null}
      {caption && (
        <p className="px-6 py-3 text-center text-sm text-black/50">{caption}</p>
      )}
    </div>
  );
}

// Group the flat block list into rows: a text block followed by an image/video
// becomes a two-column tile (text left, media right) like the sections above; a
// lone text is a full-width text band; a lone image/video is a full-bleed media
// band; a quote is a black statement band.
type Row =
  | { kind: "tile"; text: TextBlock; media: ImageBlock | VideoBlock }
  | { kind: "text"; text: TextBlock }
  | { kind: "media"; media: ImageBlock | VideoBlock }
  | { kind: "quote"; text: string };

function toRows(blocks: ContentSection[]): Row[] {
  const rows: Row[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (isTextBlock(b)) {
      const next = blocks[i + 1];
      if (next && (isImageBlock(next) || isVideoBlock(next))) {
        rows.push({ kind: "tile", text: b, media: next });
        i++; // consume the paired media
      } else {
        rows.push({ kind: "text", text: b });
      }
    } else if (isImageBlock(b) || isVideoBlock(b)) {
      rows.push({ kind: "media", media: b });
    } else if (isQuoteBlock(b)) {
      rows.push({ kind: "quote", text: b.fields.quoteBlockText });
    }
  }
  return rows;
}

// The About page's free-form "Additional Content", rendered in the same
// full-bleed tile language as the designed sections above. Editors build a tile
// by adding a Text block immediately followed by an Image or Video block.
export default function AboutContentBlocks({
  blocks,
}: {
  blocks?: ContentSection[];
}) {
  const rows = toRows(blocks?.filter(Boolean) ?? []);
  if (!rows.length) return null;

  return (
    <>
      {rows.map((row, i) => {
        // Divider between rows, matching the border-b on the sections above
        // (skip after the last row so there's no stray line above the footer).
        const divider = i < rows.length - 1 ? "border-b border-black/80" : "";

        if (row.kind === "tile") {
          return (
            <section
              key={i}
              className={`grid lg:grid-cols-2 lg:items-stretch ${divider}`}
            >
              <div className={`flex flex-col justify-start ${TEXT_PAD}`}>
                <Body text={row.text.fields.textBlockText} />
              </div>
              <MediaCell block={row.media} />
            </section>
          );
        }

        if (row.kind === "text") {
          return (
            <section key={i} className={divider}>
              <div className={`flex flex-col justify-start ${TEXT_PAD}`}>
                <Body text={row.text.fields.textBlockText} />
              </div>
            </section>
          );
        }

        if (row.kind === "media") {
          return (
            <section key={i} className={divider}>
              <MediaBand block={row.media} />
            </section>
          );
        }

        // quote
        return (
          <section
            key={i}
            className={`flex items-center bg-black text-ivoryWhite ${divider}`}
          >
            <p
              className={`text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl ${TEXT_PAD}`}
            >
              {row.text}
            </p>
          </section>
        );
      })}
    </>
  );
}
