import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Media from "@/components/Media";
import SectionLabel from "@/components/ui/SectionLabel";
import AboutContentBlocks from "@/components/AboutContentBlocks";
import { getAboutPage } from "@/lib/contentful/about";
import type { ContentfulAsset } from "@/lib/contentful/types";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "14STROKE16 is an independent magazine and creative platform operating at the intersection of fashion, music, art and contemporary culture.",
};

// Resolve a Contentful image asset to a Media-ready src/alt. Alt text comes from
// the asset's Description field (same convention as the homepage hero).
function resolveImage(asset?: ContentfulAsset) {
  const url = asset?.fields?.file?.url;
  if (!url) return null;
  return {
    src: url.startsWith("http") ? url : `https:${url}`,
    alt: asset.fields.description ?? "",
    type: asset.fields.file.contentType,
  };
}

// Split a long-text field into paragraphs on blank lines.
function paragraphs(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// The photo column beside each text block. Fills its grid cell (matching the
// text height on desktop) and holds a neutral placeholder until the editor adds
// an image in Contentful.
function PhotoColumn({
  image,
  className = "",
  imgClassName = "",
}: {
  image: ReturnType<typeof resolveImage>;
  className?: string;
  /** Extra classes on the image itself, e.g. `object-top` to bias the crop. */
  imgClassName?: string;
}) {
  return (
    <div
      className={`relative aspect-[4/5] bg-black/[0.06] lg:aspect-auto lg:min-h-[48vw] ${className}`}
    >
      {image ? (
        <Media
          src={image.src}
          type={image.type}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className={imgClassName}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-black/30">
            Image to come
          </span>
        </div>
      )}
    </div>
  );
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

export default async function AboutPage() {
  const { isEnabled } = await draftMode();
  const about = await getAboutPage(isEnabled);
  const f = about?.fields;

  // Fail-safe stub if the entry isn't present/published yet.
  if (!f) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-[1200px] flex-col items-center justify-center px-4 py-24 text-center">
        <h1 className="text-4xl font-bold uppercase md:text-6xl">About Us</h1>
        <p className="mt-4 text-lg text-black/50">Coming soon.</p>
      </main>
    );
  }

  const heroImage = resolveImage(f.heroImage);
  const beyondImage = resolveImage(f.beyondImage);
  const goingImage = resolveImage(f.goingImage);

  const textPad = "px-6 py-14 md:px-12 md:py-20 lg:px-16";

  return (
    <main className="bg-ivoryWhite text-black">
      {/* Intro: eyebrow, oversized headline, lead paragraphs + hero photo. The
          headline column is given extra width (and less padding) so the oversized
          type fits in fewer lines — letting the whole paragraph sit above the
          fold on landing even at narrow desktop widths. */}
      <section className="grid border-b border-black lg:grid-cols-[1.45fr_1fr] lg:items-stretch">
        <div className="flex flex-col px-6 md:px-12 lg:px-14">
          {/* Hero fills the first screen, so only the headline shows on landing;
              the intro paragraphs sit below the fold. */}
          <div className="flex min-h-[calc(100svh-3rem)] flex-col justify-center py-12">
            {f.eyebrow && (
              <p className="mb-6 text-xs font-medium uppercase tracking-[0.15em] text-black/70 md:text-sm">
                {f.eyebrow}
              </p>
            )}
            {f.headline && (
              <h1 className="text-[clamp(2.5rem,min(5.2vw,8vh),4.75rem)] font-bold uppercase leading-[0.98] tracking-tight">
                {f.headline}
              </h1>
            )}
          </div>
          {f.introText && (
            <div className="pb-14 md:pb-20">
              <Body text={f.introText} />
            </div>
          )}
        </div>
        <PhotoColumn image={heroImage} />
      </section>

      {/* Beyond the pages */}
      <section className="grid border-b border-black lg:grid-cols-2 lg:items-stretch">
        <div className={`flex flex-col justify-center ${textPad}`}>
          {f.beyondLabel && (
            <div className="mb-8">
              <SectionLabel invert className="text-center">
                {f.beyondLabel}
              </SectionLabel>
            </div>
          )}
          <Body text={f.beyondText} />
        </div>
        <PhotoColumn image={beyondImage} />
      </section>

      {/* Where we are going + closing statement band. On desktop the photo spans
          both the section text (top) and the black statement band (bottom); on
          mobile they stack text → photo → statement. */}
      <section className="grid lg:grid-cols-2 lg:items-stretch">
        <div
          className={`order-1 flex flex-col justify-start lg:order-none lg:col-start-1 lg:row-start-1 ${textPad}`}
        >
          {f.goingLabel && (
            <div className="mb-8">
              <SectionLabel invert className="text-center">
                {f.goingLabel}
              </SectionLabel>
            </div>
          )}
          <Body text={f.goingText} />
        </div>

        <PhotoColumn
          image={goingImage}
          className="order-2 lg:order-none lg:col-start-2 lg:row-start-1 lg:row-span-2"
          imgClassName="object-top"
        />

        {f.closingStatement && (
          <div className="order-3 flex items-center bg-black text-ivoryWhite lg:order-none lg:col-start-1 lg:row-start-2">
            <p className={`text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl ${textPad}`}>
              {f.closingStatement}
            </p>
          </div>
        )}
      </section>

      {/* Editor-managed free-form blocks appended below the designed sections. */}
      <AboutContentBlocks blocks={f.additionalContent} />
    </main>
  );
}
