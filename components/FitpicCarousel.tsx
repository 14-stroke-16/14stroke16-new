"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import SectionLabel from "@/components/ui/SectionLabel";
import Button from "@/components/ui/Button";
import FitpicCard from "@/components/FitpicCard";
import type { FitPic } from "@/lib/contentful/types";

// Short, fixed-length thumb that travels the track (like the design) rather
// than a proportional scrollbar thumb.
const THUMB_W = 64;

// FITPIC section: a dark band. The chip, card row and CTA share one max-w
// container so the chip lines up with the first card and the cards stay
// contained (not full-bleed). A custom, permanently visible progress bar
// (thicker outlined track + short draggable thumb) shows and controls scroll.
export default function FitpicCarousel({ items }: { items: FitPic[] }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  // Grab-and-drag state for the card row itself (mouse only; touch keeps native
  // momentum scrolling).
  const rowDrag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const suppressClick = useRef(false);
  const [thumbLeft, setThumbLeft] = useState(0);

  const update = useCallback(() => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const max = el.scrollWidth - el.clientWidth;
    const progress = max > 0 ? el.scrollLeft / max : 0;
    setThumbLeft(progress * Math.max(0, track.clientWidth - THUMB_W));
  }, []);

  useEffect(() => {
    update();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Let a vertical mouse wheel / trackpad scroll the row horizontally, but
    // only while the row still has room to move that way — otherwise the page
    // keeps scrolling normally. Native (non-passive) so preventDefault works.
    const onWheel = (e: WheelEvent) => {
      const delta =
        Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!delta) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const atStart = el.scrollLeft <= 0;
      const atEnd = el.scrollLeft >= max - 1;
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;
      el.scrollLeft += delta;
      e.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("wheel", onWheel);
    };
  }, [update]);

  // --- grab-and-drag the card row (mouse); touch uses native scrolling ---
  const onRowPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollRef.current;
    if (!el) return;
    rowDrag.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  };
  const onRowPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !rowDrag.current.active) return;
    const dx = e.clientX - rowDrag.current.startX;
    if (!rowDrag.current.moved && Math.abs(dx) < 5) return;
    if (!rowDrag.current.moved) {
      rowDrag.current.moved = true;
      el.setPointerCapture?.(e.pointerId);
    }
    el.scrollLeft = rowDrag.current.startScroll - dx;
  };
  const onRowPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (rowDrag.current.moved) {
      // A drag just happened — cancel the click so a card link doesn't fire.
      suppressClick.current = true;
      try {
        el?.releasePointerCapture?.(e.pointerId);
      } catch {
        /* no-op */
      }
    }
    rowDrag.current.active = false;
  };
  const onRowClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  };

  const scrollToClientX = (clientX: number) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (clientX - rect.left - THUMB_W / 2) / (rect.width - THUMB_W)),
    );
    el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrollToClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) scrollToClientX(e.clientX);
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* no-op */
    }
  };

  if (!items?.length) return null;
  const list = items.slice(0, 6);

  return (
    <section className="bg-black py-16 text-ivoryWhite md:py-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <SectionLabel className="text-2xl md:text-3xl">FITPIC.</SectionLabel>

        <div
          ref={scrollRef}
          onPointerDown={onRowPointerDown}
          onPointerMove={onRowPointerMove}
          onPointerUp={onRowPointerUp}
          onPointerCancel={onRowPointerUp}
          onClickCapture={onRowClickCapture}
          onDragStart={(e) => e.preventDefault()}
          className="no-scrollbar mt-8 flex cursor-grab select-none gap-5 overflow-x-auto pb-2 active:cursor-grabbing"
        >
          {list.map((item) => (
            <div
              key={item.sys.id}
              className="w-[72vw] shrink-0 sm:w-[300px]"
            >
              <FitpicCard item={item} />
            </div>
          ))}
        </div>

        {list.length > 1 && (
          <div
            ref={trackRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative mt-6 h-3 w-full cursor-pointer touch-none rounded-full border border-ivoryWhite/40"
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-ivoryWhite"
              style={{ width: THUMB_W, transform: `translateX(${thumbLeft}px)` }}
            />
          </div>
        )}

        <div className="mt-8">
          <Button href="/fitpics" variant="outline" withArrow>
            All fitpics
          </Button>
        </div>
      </div>
    </section>
  );
}
