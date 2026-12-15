import type { Metadata } from "next";
import Link from "next/link";
import Media from "@/components/Media";
import { getArticles } from "@/lib/contentful/articles";
import { getFeatures, getLockedIns } from "@/lib/contentful/pillars";
import { getFitPics } from "@/lib/contentful/fitpics";
import { fetchAsset } from "@/lib/contentful/fetch";
import type { ContentfulAsset } from "@/lib/contentful/types";

// Hand-picked block artwork (Contentful asset IDs), overriding each pillar's
// auto-pulled latest image: Covers → MB_IMG_2, Features → 14STROKE16 NEMZZZ 8,
// Fit Pic → fitpic-record-store.
const COVER_IMAGE_ID = "5LI6cymAvZpsfFpSerF9fD";
const FEATURE_IMAGE_ID = "6fRdoXsCyrahckIiLtCFZN";
const FITPIC_IMAGE_ID = "9wESBOCGnWTCCF5LL3oXK";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "Magazine",
  description:
    "The 14STROKE16 index — Covers, Features, Locked In and Fit Pic.",
};

// Resolve a Contentful image asset to a Media-ready src/type/alt.
function resolveImage(asset?: ContentfulAsset) {
  const url = asset?.fields?.file?.url;
  if (!url) return null;
  return {
    src: url.startsWith("http") ? url : `https:${url}`,
    type: asset.fields.file.contentType,
    alt: asset.fields.description ?? "",
  };
}

type Pillar = {
  index: string;
  name: string;
  href: string;
  blurb: string;
  count: number;
  image: ReturnType<typeof resolveImage>;
};

export default async function MagazinePage() {
  const [covers, features, lockedIn, fitpics, coverImg, featureImg, fitpicImg] =
    await Promise.all([
      getArticles(),
      getFeatures(),
      getLockedIns(),
      getFitPics(),
      fetchAsset(COVER_IMAGE_ID),
      fetchAsset(FEATURE_IMAGE_ID),
      fetchAsset(FITPIC_IMAGE_ID),
    ]);

  // Each pillar's block shows the latest entry's image as its backdrop.
  const pillars: Pillar[] = [
    {
      index: "01",
      name: "Covers",
      href: "/articles",
      blurb:
        "The faces and the stories behind them — our cover subjects, shot and interviewed in full.",
      count: covers.length,
      image:
        resolveImage(coverImg ?? undefined) ??
        resolveImage(
          covers[0]?.fields.featuredImage ?? covers[0]?.fields.thumbnail,
        ),
    },
    {
      index: "02",
      name: "Features",
      href: "/features",
      blurb:
        "Long-form reporting and essays across fashion, music, art and the culture in between.",
      count: features.length,
      image:
        resolveImage(featureImg ?? undefined) ??
        resolveImage(
          features[0]?.fields.featuredImage ?? features[0]?.fields.thumbnail,
        ),
    },
    {
      index: "03",
      name: "Locked In",
      href: "/locked-in",
      blurb:
        "Close-up conversations and deep dives with the people we can't stop thinking about.",
      count: lockedIn.length,
      image: resolveImage(
        lockedIn[0]?.fields.featuredImage ?? lockedIn[0]?.fields.thumbnail,
      ),
    },
    {
      index: "04",
      name: "Fit Pic",
      href: "/fitpics",
      blurb:
        "Street style and self-styling from the 14STROKE16 community — fits, raw and unfiltered.",
      count: fitpics.length,
      image:
        resolveImage(fitpicImg ?? undefined) ??
        resolveImage(fitpics[0]?.fields.image),
    },
  ];

  return (
    <main className="bg-ivoryWhite text-black">
      {/* Masthead — an index header, 032c-flavoured: mono eyebrow, oversized
          wordmark, hairline-ruled contents list. */}
      <section className="border-b border-black px-4 pb-12 pt-14 sm:px-6 md:pb-16 md:pt-20 lg:px-10">
        <h1 className="text-6xl font-bold uppercase leading-[0.85] tracking-tight sm:text-8xl lg:text-[9rem]">
          Digital
        </h1>
        <div className="mt-10 grid gap-x-10 gap-y-4 border-t border-black pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="group flex items-baseline justify-between gap-3 border-b border-black/15 pb-3 text-xs uppercase tracking-[0.2em] transition-colors hover:text-black/50"
            >
              <span>
                {p.index} / {p.name}
              </span>
              <span className="text-black/40">
                {p.count.toString().padStart(2, "0")}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pillar blocks — full-bleed image + solid text panel, sides and tone
          alternating by index (echoing the homepage featured blocks). The whole
          block is a link into that pillar's listing. */}
      {pillars.map((p, i) => {
        const dark = i % 2 === 0;
        const imageLeft = i % 2 === 0;
        return (
          <Link
            key={p.name}
            href={p.href}
            aria-label={`View ${p.name}`}
            className={`group flex flex-col border-b border-black md:flex-row ${
              imageLeft ? "" : "md:flex-row-reverse"
            } ${dark ? "bg-black text-ivoryWhite" : "bg-ivoryWhite text-black"}`}
          >
            <div className="relative min-h-[360px] w-full overflow-hidden md:min-h-[600px] md:w-1/2">
              {p.image ? (
                <Media
                  src={p.image.src}
                  type={p.image.type}
                  alt={p.image.alt || p.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-white/5">
                  <span className="text-xs uppercase tracking-[0.25em] opacity-40">
                    Image to come
                  </span>
                </div>
              )}
            </div>

            <div className="flex w-full flex-col justify-between gap-10 px-6 py-12 md:w-1/2 md:px-14 md:py-16">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] opacity-60">
                <span>{p.index} / 04</span>
                <span>
                  {p.count} {p.count === 1 ? "Entry" : "Entries"}
                </span>
              </div>

              <div>
                <h2 className="text-5xl font-bold uppercase leading-[0.85] tracking-tight sm:text-6xl lg:text-7xl">
                  {p.name}
                </h2>
                <p className="mt-6 max-w-md text-sm leading-relaxed opacity-80 md:text-base">
                  {p.blurb}
                </p>
              </div>

              <span className="inline-flex w-fit border-b border-current pb-1 text-xs font-bold uppercase tracking-[0.25em] transition-opacity group-hover:opacity-60">
                View {p.name}
              </span>
            </div>
          </Link>
        );
      })}
    </main>
  );
}
