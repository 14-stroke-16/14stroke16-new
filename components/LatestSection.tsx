import Image from "next/image";
import Link from "next/link";
import { getLatestTiles, type LatestTile } from "@/lib/contentful/latest";

/**
 * The big "longest" tile: image on top, then a black panel with the title, a
 * short blurb and a READ MORE button. Spans both rows of the grid on desktop.
 */
function BigTile({ tile }: { tile: LatestTile }) {
  return (
    <Link href={tile.href} className="group flex h-full flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/5 md:aspect-auto md:min-h-[300px] md:flex-1">
        {tile.image && (
          <Image
            src={tile.image.url}
            alt={tile.image.alt}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            priority
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-col gap-3 bg-black p-5 text-ivoryWhite">
        <p className="text-[10px] uppercase tracking-[0.18em] text-ivoryWhite/60">
          {tile.label}
        </p>
        <h3 className="text-lg font-bold uppercase leading-[1.08] md:text-xl">
          {tile.title}
        </h3>
        {tile.excerpt && (
          <p className="line-clamp-3 text-[13px] leading-relaxed text-ivoryWhite/80">
            {tile.excerpt}
          </p>
        )}
        <span className="mt-1.5 inline-block w-fit border border-ivoryWhite px-5 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors group-hover:bg-ivoryWhite group-hover:text-black">
          Read More
        </span>
      </div>
    </Link>
  );
}

/** A square tile: image, then the pillar label + title below it. */
function SquareTile({ tile }: { tile: LatestTile }) {
  return (
    <Link href={tile.href} className="group flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5">
        {tile.image && (
          <Image
            src={tile.image.url}
            alt={tile.image.alt}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-black/50">
        {tile.label}
      </p>
      <h3 className="mt-1 text-sm font-bold uppercase leading-tight md:text-base">
        {tile.title}
      </h3>
    </Link>
  );
}

/**
 * The "14/16 LATEST" strip shown at the foot of every article-type page.
 * A tall "longest" tile alongside four square tiles. See getLatestTiles for
 * how each slot is chosen. `currentId` is the entry being read, so it is
 * never linked back to itself.
 */
export default async function LatestSection({
  currentId,
  preview = false,
}: {
  currentId: string;
  preview?: boolean;
}) {
  const { big, squares } = await getLatestTiles(currentId, preview);
  if (!big && squares.length === 0) return null;

  return (
    <section className="mx-auto mt-16 w-full max-w-[1140px] px-4 pb-20 pt-8 sm:px-6 md:mt-24 md:pb-28 lg:px-10">
      <Link
        href="/articles"
        className="mb-6 inline-flex items-center gap-2.5 bg-black px-5 py-2.5 text-base font-bold uppercase tracking-wide text-ivoryWhite transition-opacity hover:opacity-80 md:text-lg"
      >
        14/16 Latest <span aria-hidden>→</span>
      </Link>

      {/* Three equal columns: the tall tile in column 1 (both rows), the four
          squares filling columns 2–3. On mobile: tall tile, then squares 2-up. */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 md:gap-x-6">
        {big && (
          <div className="col-span-2 md:col-span-1 md:row-span-2">
            <BigTile tile={big} />
          </div>
        )}
        {squares.map((tile) => (
          <SquareTile key={tile.id} tile={tile} />
        ))}
      </div>
    </section>
  );
}
