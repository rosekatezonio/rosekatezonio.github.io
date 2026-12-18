import React, { useCallback, useEffect, useRef, useState } from "react";

// rose-00.png ... rose-08.png: the growth animation, one frame per file
const framesOf = (modules) =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url);

const LIGHT_FRAMES = framesOf(import.meta.glob("../assets/rose/*.png", { eager: true, import: "default" }));
// Dark mode only: the red-rose growth animation made for the black background
const DARK_FRAMES = framesOf(import.meta.glob("../assets/rose-dark/*.png", { eager: true, import: "default" }));
const SIZES = { light: [251, 333], dark: [252, 345] };

const FRAME_MS = 500;
const START_DELAY_MS = 500;

/** Plays the pixel rose growing once, then holds the bloom. Click it to watch it grow again. */
export function PixelRose({ className = "", isDark = false }) {
  const FRAMES = isDark && DARK_FRAMES.length ? DARK_FRAMES : LIGHT_FRAMES;
  const [w, h] = isDark && DARK_FRAMES.length ? SIZES.dark : SIZES.light;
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
  }, [play, last, FRAMES]);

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
        width={w}
        height={h}
        draggable="false"
        className="block h-auto w-full select-none [image-rendering:pixelated]"
      />
    </button>
  );
}
