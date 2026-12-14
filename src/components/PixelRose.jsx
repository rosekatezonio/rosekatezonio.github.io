import React, { useCallback, useEffect, useRef, useState } from "react";

// rose-00.png ... rose-08.png: the growth animation, one frame per file
const FRAMES = Object.entries(import.meta.glob("../assets/rose/*.png", { eager: true, import: "default" }))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url);

const FRAME_MS = 500;
const START_DELAY_MS = 500;

/** Plays the pixel rose growing once, then holds the bloom. Click it to watch it grow again. */
export function PixelRose({ className = "" }) {
  const last = FRAMES.length - 1;
  const [frame, setFrame] = useState(0);
  const timer = useRef(0);

  const clear = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
  };

  const play = useCallback(() => {
    clear();
    setFrame(0);
    timer.current = window.setTimeout(() => {
      let i = 0;
      timer.current = window.setInterval(() => {
        i += 1;
        setFrame(i);
        if (i >= last) window.clearInterval(timer.current);
      }, FRAME_MS);
    }, START_DELAY_MS);
  }, [last]);

  useEffect(() => {
    // Warm the browser cache so no frame flickers in late
    FRAMES.forEach((src) => { const im = new Image(); im.src = src; });
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setFrame(last);
    else play();
    return clear;
  }, [play, last]);

  if (!FRAMES.length) return null;
  return (
    <button
      type="button"
      onClick={play}
      aria-label="A pixel-art rose growing. Click to watch it grow again."
      className={`block cursor-pointer border-0 bg-transparent p-0 ${className}`}
    >
      <img
        src={FRAMES[frame]}
        alt=""
        width="251"
        height="333"
        draggable="false"
        className="block h-auto w-full select-none [image-rendering:pixelated]"
      />
    </button>
  );
}
