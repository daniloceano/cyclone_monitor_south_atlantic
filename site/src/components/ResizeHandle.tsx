"use client";

/**
 * Edge of the side menu that widens it when dragged (Danilo, 2026-12-30). Also with the arrow
 * keys; a double click goes back to the default width. From tablets up.
 */

import { RefObject, useRef, useState } from "react";
import { useI18n } from "@/i18n";

const MIN = 260;
const STEP = 24;

export default function ResizeHandle({
  target,
  onChange,
}: {
  target: RefObject<HTMLElement | null>;
  /** Width in the element's own pixels; null = default. */
  onChange: (width: number | null) => void;
}) {
  const { t } = useI18n();
  const offset = useRef(0);
  const [dragging, setDragging] = useState(false);

  /** Width on the screen; the element may be enlarged (large text). */
  const resize = (screen: number) => {
    const el = target.current;
    if (!el) return;
    const zoom = Number(getComputedStyle(el).getPropertyValue("--ui-zoom")) || 1;
    // The map keeps at least a third of the window.
    onChange(Math.round(Math.max(MIN, Math.min(screen, window.innerWidth * 0.66) / zoom)));
  };
  const width = () => target.current?.getBoundingClientRect().width ?? 0;

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-controls="side-menu"
      aria-label={t.page.resizeMenu}
      title={t.page.resizeMenu}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault(); // no text selection
        e.currentTarget.setPointerCapture(e.pointerId);
        offset.current = width() - e.clientX;
        setDragging(true);
      }}
      onPointerMove={(e) => dragging && resize(e.clientX + offset.current)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onDoubleClick={() => onChange(null)}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? STEP : e.key === "ArrowLeft" ? -STEP : 0;
        if (!d) return;
        e.preventDefault();
        resize(width() + d);
      }}
      className={`hidden md:flex flex-shrink-0 w-2.5 items-center justify-center cursor-col-resize touch-none z-[6] border-l border-gray-200 text-slate-500 focus-visible:outline-2 focus-visible:outline-blue-500 ${
        dragging ? "bg-blue-200" : "bg-slate-100 hover:bg-blue-100"
      }`}
      data-testid="menu-resize"
    >
      <span aria-hidden="true" className="text-[10px] leading-none">⋮</span>
    </div>
  );
}
