"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * The CATEGORY · AUTHOR · DATE meta line at the top of an article.
 *
 * Desktop (md+): a single centred line — CATEGORY | AUTHOR | DATE — with pipe
 * separators between every part.
 *
 * Mobile (<md): the category sits on its own line with no trailing pipe; the
 * author and date share the next line separated by a single pipe. If the
 * author's name is too long for author + date to fit on one line, they each
 * drop to their own centred line and the pipe is removed.
 */
export default function ArticleMeta({
  category,
  author,
  plugSocket,
  date,
}: {
  category?: string;
  author?: string;
  plugSocket?: string;
  date?: string | null;
}) {
  const authorNode =
    author && plugSocket ? (
      <Link href={plugSocket} target="_blank" className="hover:opacity-100">
        {author}
      </Link>
    ) : (
      author
    );

  const catEl = category ? <span>CATEGORY: {category}</span> : null;
  const authorEl = author ? <span>AUTHOR: {authorNode}</span> : null;
  const dateEl = date ? <span>{date}</span> : null;

  // On mobile, stack author + date onto separate lines when they can't share
  // one. Measured off a hidden, single-line probe vs the available width, and
  // re-checked on width changes (ResizeObserver) and after web fonts load — a
  // one-shot measurement would miss the reflow when the display font arrives.
  const wrapRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const probe = probeRef.current;
    if (!wrap || !probe || !authorEl || !dateEl) return;

    const measure = () =>
      setStacked(probe.scrollWidth > wrap.clientWidth + 1);

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [author, date, authorEl, dateEl]);

  if (!catEl && !authorEl && !dateEl) return null;

  const base = "text-[11px] uppercase tracking-[0.15em] text-black/70";
  const pipe = (
    <span aria-hidden className="text-black/30">
      |
    </span>
  );

  return (
    <div className={base}>
      {/* Desktop: one centred line, pipes between every part. */}
      <p className="hidden flex-wrap items-center justify-center gap-x-3 gap-y-1 md:flex">
        {catEl}
        {catEl && (authorEl || dateEl) && pipe}
        {authorEl}
        {authorEl && dateEl && pipe}
        {dateEl}
      </p>

      {/* Mobile: category alone; author + date below, stacking if too long. */}
      <div ref={wrapRef} className="flex flex-col items-center gap-y-1 md:hidden">
        {catEl}
        {(authorEl || dateEl) && (
          <div
            className={
              stacked
                ? "flex w-full flex-col items-center gap-y-1"
                : "flex w-full items-center justify-center gap-x-2"
            }
          >
            {authorEl}
            {!stacked && authorEl && dateEl && pipe}
            {dateEl}
          </div>
        )}
        {/* Hidden single-line probe used only to measure the natural width. */}
        {authorEl && dateEl && (
          <span
            ref={probeRef}
            aria-hidden
            className="pointer-events-none invisible absolute inline-flex items-center gap-x-2 whitespace-nowrap"
          >
            <span>AUTHOR: {author}</span>
            {pipe}
            <span>{date}</span>
          </span>
        )}
      </div>
    </div>
  );
}
