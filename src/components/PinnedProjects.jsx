import React, { useEffect, useRef, useState } from "react";
import { PortfolioImage } from "../images.jsx";
import { yearOf, taglineOf, thumbFor, hasLink } from "../data.js";
import { ArrowRight, ArrowUpRight } from "../icons.jsx";
import { SectionLabel, ViewMore } from "./ui.jsx";

const TAGLINES = {
  "Salo Sa Antipolo": "A restaurant point-of-sale web app built on Firebase.",
  "Home Network Device Monitor": "A single-file Python monitor that shows who is on your WiFi.",
};

const TICKS = 5;
// How much scroll (in screen heights) each project holds the page for
const VH_PER_STEP = 90;

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/** True only on screens where pinning works well (desktop, tall enough, motion allowed). */
export function usePinnedEnabled() {
  const query = "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";
  const get = () => typeof window !== "undefined" && window.matchMedia(query).matches;
  const [on, setOn] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return on;
}

function Ticks({ active, t }) {
  return (
    <div aria-hidden="true" className={`flex h-4 items-end gap-1.5 ${t.textFaint}`}>
      {Array.from({ length: TICKS }, (_, i) => (
        <span
          key={i}
          className="w-px bg-current transition-all duration-500"
          style={{ height: i === active ? 16 : 8, opacity: i === active ? 1 : 0.7 }}
        />
      ))}
    </div>
  );
}

function StepText({ item, index, active, activeTick, t, onOpenProject }) {
  const tagline = item.tagline || TAGLINES[item.title] || taglineOf(item);
  const underlineLink = `inline-flex items-center gap-1.5 border-b pb-1 font-body text-sm font-semibold ${t.text} border-neutral-400/60 hover:border-accent-400 hover:text-accent-400 transition-colors`;
  return (
    <div aria-hidden={!active || undefined} className="min-w-0">
      <Ticks active={activeTick} t={t} />
      <p className={`mt-8 font-body text-base font-semibold ${t.text}`}>{item.title}</p>
      <h3 className="mt-4 font-prose text-[2rem] font-normal leading-[1.1] tracking-[-0.02em] xl:text-[2.6rem]">
        <span className={t.text}>{tagline}</span>
      </h3>

      <div className={`mt-5 max-w-md space-y-3 font-body text-[15px] leading-relaxed ${t.textMuted}`}>
        {item.highlights.slice(0, 2).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>

      <ul className={`mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs ${t.textMuted}`}>
        {item.tags.slice(0, 5).map((tag) => (
          <React.Fragment key={tag}>
            <li>{tag}</li>
            <li aria-hidden="true">·</li>
          </React.Fragment>
        ))}
        <li className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-400" />
          {item.status || "Completed"}
        </li>
      </ul>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          tabIndex={active ? 0 : -1}
          onClick={() => onOpenProject(item.title)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full bg-accent-400 px-6 font-body text-sm font-semibold text-onaccent transition-[filter] hover:brightness-110"
        >
          View project <ArrowRight size={15} />
        </button>
        {hasLink(item.github) && (
          <a href={item.github} tabIndex={active ? 0 : -1} target="_blank" rel="noreferrer" className={underlineLink}>
            GitHub <ArrowUpRight size={14} />
          </a>
        )}
        {hasLink(item.view) && (
          <a href={item.view} tabIndex={active ? 0 : -1} target="_blank" rel="noreferrer" className={underlineLink}>
            Live demo <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </div>
  );
}

function StepFigure({ item, index, active, isDark, t, icon: FallbackIcon, onOpenProject }) {
  const thumb = item.thumbnail ? thumbFor(item, isDark) : null;
  return (
    <figure aria-hidden={!active || undefined} className="m-0 min-w-0">
      {/* Outer frame */}
      <div className={`rounded-[28px] border p-4 ${isDark ? "border-neutral-800 bg-neutral-900" : "border-slate-200 bg-[#FAFAFA]"}`}>
        {/* Inner card */}
        <button
          type="button"
          tabIndex={active ? 0 : -1}
          onClick={() => onOpenProject(item.title)}
          aria-label={`Open ${item.title}`}
          className={`group block w-full cursor-pointer overflow-hidden rounded-2xl p-3 text-left shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18)] ${isDark ? "bg-black" : "bg-white"}`}
        >
          <div className={`relative aspect-[16/10] max-h-[52vh] w-full overflow-hidden rounded-lg ${isDark ? "bg-neutral-900" : "bg-slate-100"}`}>
            {thumb ? (
              <PortfolioImage
                imageKey={thumb}
                alt={`${item.title} preview`}
                fallbackLabel={item.title}
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            ) : (
              <span className={`absolute inset-0 flex flex-col items-center justify-center gap-3 ${t.accent}`}>
                {FallbackIcon && <FallbackIcon size={40} />}
                <span className="font-mono text-xs uppercase tracking-widest">{item.eyebrow}</span>
              </span>
            )}
          </div>
        </button>
      </div>
      <figcaption className={`mt-3 flex justify-end gap-3 pr-1 font-body text-xs ${t.textFaint}`}>
        <span className="font-semibold">Fig. {index + 1}</span>
        <span>{item.title}</span>
        <span aria-hidden="true">·</span>
        <span>{yearOf(item)}</span>
      </figcaption>
    </figure>
  );
}

// Width of the crossfade between two projects, as a share of one project's scroll
const FADE = 0.3;
// 0..1: how quickly the on-screen position catches up with the scroll position (lower = silkier)
const EASE = 0.12;

/**
 * items: every project, shown one at a time. iconFor(item) gives the fallback icon.
 * The section is a tall track; inside it a sticky stage stays on screen while the
 * visitor scrolls, moving through all the projects one at a time.
 * The last project simply stays until the section ends.
 *
 * Motion is scrubbed by scroll and eased: it writes styles straight to the elements on
 * each animation frame instead of re-rendering React, so it stays smooth.
 */
export function PinnedProjects({ t, isDark, items, iconFor, onOpenProject, onOpenArchive, archiveCount }) {
  const trackRef = useRef(null);
  const textRefs = useRef([]);
  const figRefs = useRef([]);
  const loop = useRef({ target: 0, current: 0, raf: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const n = items.length;
  const activeTick = n > 1 ? Math.round((activeIndex / (n - 1)) * (TICKS - 1)) : 0;

  useEffect(() => {
    const L = loop.current;

    const readTarget = () => {
      const el = trackRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      return total > 0 ? clamp(-rect.top / total) : 0;
    };

    const apply = (sp) => {
      const pos = clamp(sp * n, 0.5, n - 0.5);
      for (let i = 0; i < n; i++) {
        const delta = pos - (i + 0.5);
        const o = clamp((0.5 + FADE / 2 - Math.abs(delta)) / FADE);
        const set = (el, lift) => {
          if (!el) return;
          el.style.opacity = o;
          el.style.transform = `translate3d(0, ${clamp(delta, -1, 1) * -lift}px, 0)`;
          el.style.visibility = o <= 0.001 ? "hidden" : "visible";
          el.style.pointerEvents = o > 0.5 ? "auto" : "none";
        };
        set(textRefs.current[i], 36);
        set(figRefs.current[i], 56);
      }
      setActiveIndex(Math.min(n - 1, Math.floor(sp * n)));
    };

    const frame = () => {
      L.raf = 0;
      const diff = L.target - L.current;
      L.current = Math.abs(diff) < 0.0004 ? L.target : L.current + diff * EASE;
      apply(L.current);
      if (L.current !== L.target) L.raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      L.target = readTarget();
      if (!L.raf) L.raf = requestAnimationFrame(frame);
    };

    // Start exactly where the page is (no easing on first paint)
    L.target = L.current = readTarget();
    apply(L.current);

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (L.raf) cancelAnimationFrame(L.raf);
      L.raf = 0;
    };
  }, [n]);

  return (
    <section
      id="labs"
      ref={trackRef}
      className="relative"
      style={{ height: `${n * VH_PER_STEP + 100}vh` }}
      aria-label="Projects"
    >
      <div className="sticky top-0 flex h-screen items-center">
        <div className="mx-auto w-full max-w-6xl px-8">
          <div className="mb-8">
            <SectionLabel side="SIDE B" no="004" name="Tracklist" t={t} />
          </div>

          <div className="grid items-center gap-x-16 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
            <div className="grid">
              {items.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => (textRefs.current[i] = el)}
                  style={{ gridArea: "1 / 1", opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
                >
                  <StepText item={item} index={i} active={i === activeIndex} activeTick={activeTick} t={t} onOpenProject={onOpenProject} />
                </div>
              ))}
            </div>
            <div className="grid">
              {items.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => (figRefs.current[i] = el)}
                  style={{ gridArea: "1 / 1", opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
                >
                  <StepFigure item={item} index={i} active={i === activeIndex} isDark={isDark} t={t} icon={iconFor(item)} onOpenProject={onOpenProject} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-4">
            <p className={`font-mono text-xs tabular-nums ${t.textFaint}`} aria-live="polite">
              {String(activeIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              {activeIndex === 0 && n > 1 ? " · scroll to continue" : ""}
            </p>
            <ViewMore t={t} onClick={onOpenArchive}>View all my projects ({archiveCount})</ViewMore>
          </div>
        </div>
      </div>
    </section>
  );
}
