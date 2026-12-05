"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PillarListItem } from "@/lib/contentful/pillarList";

/**
 * A pillar index list page (Covers / Features / Locked In).
 *
 * Black filter bar — "ALL <PILLAR>" (resets) on the left, year tabs on the
 * right — over full-width editorial rows (text left, image right, stacking on
 * mobile). Year tabs show only years that have entries, within a rolling window
 * of the current year plus the four before it; clicking one filters client-side.
 */
export default function PillarIndex({
  allLabel,
  pillar,
  items,
}: {
  /** Left-hand reset label, e.g. "ALL ARTICLES". */
  allLabel: string;
  /** Meta-line pillar label, e.g. "Covers". */
  pillar: string;
  items: PillarListItem[];
}) {
  const [year, setYear] = useState<number | null>(null);

  const yearTabs = useMemo(() => {
    const now = new Date().getUTCFullYear();
    const windowStart = now - 4; // rolling window: current year + the four before
    const present = new Set(
      items.map((i) => i.year).filter((y): y is number => y != null),
    );
    // Only years that actually have articles, within the window. An empty year
    // is never shown — not even the current year.
    const tabs: number[] = [];
    for (let y = windowStart; y <= now; y++) if (present.has(y)) tabs.push(y);
    return tabs; // already ascending
  }, [items]);

  const shown = year == null ? items : items.filter((i) => i.year === year);

  return (
    <section>
      {/* Back to the homepage. */}
      <div className="px-4 pt-6 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center pl-1 text-xs font-medium uppercase tracking-[0.15em] text-black/60 transition-colors hover:text-black"
        >
          Back home
        </Link>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-black px-4 py-4 text-white sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => setYear(null)}
          className="text-lg font-bold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-70 sm:text-2xl"
        >
          {allLabel}
        </button>
        {yearTabs.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-8">
            {yearTabs.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear((cur) => (cur === y ? null : y))}
                className={`text-lg font-bold tracking-wide text-white transition-opacity hover:opacity-70 sm:text-xl ${
                  year === y ? "underline underline-offset-4" : ""
                }`}
                aria-pressed={year === y}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Rows */}
      <div>
        {shown.map((item) => {
          const meta = [item.talentName, pillar, item.dateLabel].filter(Boolean);
          // Some pillars (e.g. Fit Pic) have no detail pages yet, so their rows
          // carry an empty href and render as plain, non-clickable tiles.
          const linked = Boolean(item.href);
          const image = item.image && (
            <Image
              src={item.image.url}
              alt={item.image.alt}
              fill
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover object-[50%_20%]"
            />
          );
          return (
            <article
              key={item.id}
              className="grid grid-cols-1 border-b border-black md:min-h-[510px] md:grid-cols-[1.3fr_1fr]"
            >
              {/* Text — spread top-to-bottom (meta/title/excerpt at the top,
                  Read more at the bottom) so the column breathes and fills the
                  tile height, as in the design, rather than bunching up. */}
              <div className="flex flex-col justify-center gap-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-10">
                <div>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium uppercase tracking-[0.15em] text-black/60">
                    {meta.map((part, i) => (
                      <span key={i} className="flex items-center gap-x-2">
                        {i > 0 && (
                          <span aria-hidden className="text-black/30">
                            |
                          </span>
                        )}
                        {part}
                      </span>
                    ))}
                  </p>

                  {linked ? (
                    <Link href={item.href} className="group mt-6 block">
                      <h2 className="text-2xl font-bold uppercase leading-[1.1] transition-opacity group-hover:opacity-70 md:text-3xl xl:text-4xl">
                        {item.title}
                      </h2>
                    </Link>
                  ) : (
                    <h2 className="mt-6 text-2xl font-bold uppercase leading-[1.1] md:text-3xl xl:text-4xl">
                      {item.title}
                    </h2>
                  )}

                  {item.excerpt && (
                    <p className="text-body mt-6 text-sm leading-relaxed text-black/80 md:text-base">
                      {item.excerpt}
                    </p>
                  )}
                </div>

                {linked && (
                  <Link
                    href={item.href}
                    className="inline-flex w-fit items-center rounded-md border border-black px-6 py-2.5 text-xs font-bold uppercase tracking-[0.15em] transition-colors hover:bg-black hover:text-white"
                  >
                    Read more
                  </Link>
                )}
              </div>

              {/* Image: spans the tile top-to-bottom, as in the design. On
                  desktop the grid cell stretches to the row height (the row has
                  a min-height so a short text block can't squash the frame into
                  a thin, over-zoomed slice); on mobile it sits above the text at
                  a landscape ratio. object-position is biased above centre so the
                  subject's head/face is kept rather than cropped off the top. */}
              {linked ? (
                <Link
                  href={item.href}
                  aria-label={item.title}
                  className="relative order-first aspect-[5/4] w-full overflow-hidden md:order-none md:aspect-auto"
                >
                  {image}
                </Link>
              ) : (
                <div className="relative order-first aspect-[5/4] w-full overflow-hidden md:order-none md:aspect-auto">
                  {image}
                </div>
              )}
            </article>
          );
        })}

        {shown.length === 0 && (
          <p className="px-4 py-20 text-center text-sm uppercase tracking-[0.15em] text-black/50 sm:px-6 lg:px-10">
            {year == null ? "Nothing here yet." : `Nothing published in ${year}.`}
          </p>
        )}
      </div>
    </section>
  );
}
