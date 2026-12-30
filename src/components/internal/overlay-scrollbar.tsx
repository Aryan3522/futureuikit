"use client";

import React, { useEffect, useRef } from "react";

const THUMB_MIN_HEIGHT = 36;
const TRACK_PADDING = 4;
const IDLE_HIDE_MS = 900;

/**
 * Floating line-only overlay scrollbar for the document viewport.
 * Renders on top of the full-width body on the rightmost edge with zero track background.
 * Updates strictly via DOM refs inside rAF for zero React re-renders during scroll/drag.
 */
export function OverlayScrollbar() {
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const hoveringRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const thumb = thumbRef.current;
    if (!thumb) return;

    const getMetrics = () => {
      const vh = window.innerHeight;
      const sh = document.documentElement.scrollHeight;
      const maxScroll = Math.max(0, sh - vh);
      const trackHeight = Math.max(0, vh - TRACK_PADDING * 2);
      const thumbHeight =
        maxScroll > 0
          ? Math.max(THUMB_MIN_HEIGHT, Math.min(trackHeight, (vh / sh) * trackHeight))
          : 0;
      const maxThumbY = Math.max(0, trackHeight - thumbHeight);
      return { vh, sh, maxScroll, trackHeight, thumbHeight, maxThumbY };
    };

    const showThumb = () => {
      thumb.dataset.active = "true";
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (!draggingRef.current && !hoveringRef.current) {
        idleTimerRef.current = setTimeout(() => {
          if (!draggingRef.current && !hoveringRef.current) {
            thumb.dataset.active = "false";
          }
        }, IDLE_HIDE_MS);
      }
    };

    const sync = (reveal = false) => {
      const { maxScroll, thumbHeight, maxThumbY } = getMetrics();
      if (maxScroll <= 1 || thumbHeight <= 0) {
        thumb.style.display = "none";
        return;
      }
      thumb.style.display = "block";
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const y = TRACK_PADDING + progress * maxThumbY;
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translate3d(0, ${y}px, 0)`;
      if (reveal) showThumb();
    };

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => sync(true));
    };

    const onResize = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => sync(false));
    };

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      draggingRef.current = true;
      thumb.dataset.dragging = "true";
      thumb.dataset.active = "true";
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      dragStartYRef.current = e.clientY;
      dragStartScrollRef.current = window.scrollY;
      thumb.setPointerCapture(e.pointerId);
      document.body.style.userSelect = "none";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const { maxScroll, maxThumbY } = getMetrics();
      if (maxScroll <= 0 || maxThumbY <= 0) return;
      const dy = e.clientY - dragStartYRef.current;
      const nextScroll = dragStartScrollRef.current + (dy / maxThumbY) * maxScroll;
      window.scrollTo({ top: nextScroll, behavior: "instant" });
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      thumb.dataset.dragging = "false";
      document.body.style.userSelect = "";
      if (thumb.hasPointerCapture(e.pointerId)) {
        thumb.releasePointerCapture(e.pointerId);
      }
      showThumb();
    };

    const onPointerEnter = () => {
      hoveringRef.current = true;
      showThumb();
    };

    const onPointerLeave = () => {
      hoveringRef.current = false;
      if (!draggingRef.current) showThumb();
    };

    sync(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    thumb.addEventListener("pointerdown", onPointerDown);
    thumb.addEventListener("pointermove", onPointerMove);
    thumb.addEventListener("pointerup", onPointerUp);
    thumb.addEventListener("pointercancel", onPointerUp);
    thumb.addEventListener("pointerenter", onPointerEnter);
    thumb.addEventListener("pointerleave", onPointerLeave);

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(document.documentElement);

    return () => {
      cancelAnimationFrame(rafRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      document.body.style.userSelect = "";
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      thumb.removeEventListener("pointerdown", onPointerDown);
      thumb.removeEventListener("pointermove", onPointerMove);
      thumb.removeEventListener("pointerup", onPointerUp);
      thumb.removeEventListener("pointercancel", onPointerUp);
      thumb.removeEventListener("pointerenter", onPointerEnter);
      thumb.removeEventListener("pointerleave", onPointerLeave);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="hidden lg:block fixed top-0 right-0 bottom-0 w-3 z-[120] pointer-events-none bg-transparent"
    >
      <div
        ref={thumbRef}
        data-active="false"
        data-dragging="false"
        className="fui-overlay-scrollbar-thumb"
      />
    </div>
  );
}
