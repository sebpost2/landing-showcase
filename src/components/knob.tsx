"use client";

import { useRef } from "react";

const MIN_DEG = -120;
const MAX_DEG = 120;
const DRAG_DEG_PER_PX = 1.5;
const KEY_STEP_DEG = 12;

// Exposed to assistive tech as 0–100 rather than raw degrees.
function toPercent(deg: number) {
  return Math.round(((deg - MIN_DEG) / (MAX_DEG - MIN_DEG)) * 100);
}

export function Knob({ label }: { label: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const rotation = useRef(MIN_DEG);
  const dragging = useRef(false);
  const lastY = useRef(0);

  // Written straight to the DOM (no state) so dragging never re-renders.
  const applyRotation = (deg: number) => {
    rotation.current = Math.min(MAX_DEG, Math.max(MIN_DEG, deg));
    if (dialRef.current) {
      dialRef.current.style.transform = `rotate(${rotation.current}deg)`;
    }
    wrapperRef.current?.setAttribute(
      "aria-valuenow",
      String(toPercent(rotation.current))
    );
  };

  const setIdlePaused = (paused: boolean) => {
    if (wrapperRef.current) {
      wrapperRef.current.style.animationPlayState = paused
        ? "paused"
        : "running";
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    lastY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIdlePaused(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const delta = lastY.current - e.clientY;
    lastY.current = e.clientY;
    applyRotation(rotation.current + delta * DRAG_DEG_PER_PX);
  };

  const endDrag = () => {
    dragging.current = false;
    setIdlePaused(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number;
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        next = rotation.current + KEY_STEP_DEG;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        next = rotation.current - KEY_STEP_DEG;
        break;
      case "Home":
        next = MIN_DEG;
        break;
      case "End":
        next = MAX_DEG;
        break;
      default:
        return;
    }
    e.preventDefault();
    applyRotation(next);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        ref={wrapperRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={toPercent(MIN_DEG)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className="relative h-14 w-14 touch-none animate-[knob-idle_4s_ease-in-out_infinite] rounded-full bg-surface shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] ring-1 ring-brass/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass active:cursor-grabbing"
        style={{ cursor: "grab" }}
      >
        <div
          ref={dialRef}
          className="absolute inset-0"
          style={{ transform: `rotate(${MIN_DEG}deg)` }}
        >
          <span className="absolute left-1/2 top-1 h-4 w-0.5 -translate-x-1/2 rounded-full bg-brass" />
        </div>
      </div>
      <span
        aria-hidden
        className="font-mono text-[10px] uppercase tracking-widest text-cream-muted"
      >
        {label}
      </span>
    </div>
  );
}
