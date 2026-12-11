import React, { useState, useEffect, useRef } from "react";
import { PortfolioImage } from "../images.jsx";
import { PROFILE, hasLink } from "../data.js";
import { Reveal, SectionHeading, SectionLabel, ActivityLink } from "./ui.jsx";
import { usePlayer } from "./CDPlayer.jsx";
import { MapPin, ArrowLeftRight, ArrowRight, ArrowUpRight } from "../icons.jsx";

export function ActivityRow({ f, reverse, t, isDark }) {
  const [swapped, setSwapped] = useState(false);
  const photos = [
    { src: f.image, alt: f.inset ? `${f.title} group photo` : f.title, position: f.imagePosition || "object-center" },
    ...(f.inset ? [{ src: f.inset, alt: `${f.title} stage`, position: "object-center" }] : []),
  ];
  const [main, small] = swapped && photos[1] ? [photos[1], photos[0]] : photos;
  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
      <div className={`relative w-full max-w-md mx-auto lg:max-w-none ${f.inset ? "pb-10 pr-8 sm:pb-14 sm:pr-14" : ""} ${reverse ? "lg:order-2" : ""}`}>
        <PortfolioImage imageKey={main.src} alt={main.alt} fallbackLabel={main.alt} className={`${f.aspect || "aspect-[16/9] sm:aspect-[4/3]"} w-full rounded-3xl object-cover ${main.position} border ${t.border}`} />
        {f.inset && small && (
          <button
            type="button"
            onClick={() => setSwapped((v) => !v)}
            aria-label="Swap photos"
            title="Swap photos"
            className={`group absolute bottom-0 right-0 w-32 sm:w-44 overflow-hidden rounded-2xl ring-4 ${isDark ? "ring-black" : "ring-slate-50"} transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-accent-400`}
          >
            <PortfolioImage imageKey={small.src} alt={small.alt} fallbackLabel={small.alt} className={`block aspect-[4/3] w-full object-cover ${small.position}`} />
            <span className="absolute bottom-2 left-2 rounded-full bg-black/60 p-1.5 text-white transition-colors group-hover:text-accent-400">
              <ArrowLeftRight size={12} />
            </span>
          </button>
        )}
      </div>

      <div className="text-center lg:text-left">
        <p className={`font-mono text-xs tracking-wide ${t.textMuted}`}>
          <span className={t.accent}>{f.label}</span> / {f.date}
        </p>
        <h3 className={`font-serif-read font-normal text-[2rem] sm:text-5xl tracking-[-0.025em] leading-[1.05] text-balance ${t.text} mt-4`}>{f.title}</h3>
        <p className={`inline-flex items-center gap-1.5 font-body font-semibold text-base ${t.accent} mt-3`}>
          <MapPin size={15} /> {f.location}
        </p>
        <p style={{ hyphens: "auto", WebkitHyphens: "auto" }} lang="en" className={`font-body text-base leading-relaxed text-justify ${t.textMuted} mt-5 w-full`}>{f.description}</p>
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 sm:gap-x-8 mt-8">
          {f.links.map((link) => (
            <ActivityLink key={link.label} link={link} t={t} isDark={isDark} />
          ))}
        </div>
      </div>
    </div>
  );
}


const plural = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export function GithubActivity({ t, isDark }) {
  const [status, setStatus] = useState("loading");
  const [weeks, setWeeks] = useState([]);
  const [stats, setStats] = useState({ total: 0, activeDays: 0, longest: 0 });
  const [hover, setHover] = useState(null);
  const plotRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://github-contributions-api.jogruber.de/v4/${PROFILE.githubUsername}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((json) => {
        if (cancelled || !json || !Array.isArray(json.contributions)) throw new Error("Bad payload");
        const days = json.contributions;
        const total = days.reduce((acc, d) => acc + (d.count || 0), 0);
        const activeDays = days.filter((d) => d.count > 0).length;

        let longest = 0, run = 0;
        days.forEach((d) => {
          run = d.count > 0 ? run + 1 : 0;
          if (run > longest) longest = run;
        });

        const cols = [];
        let currentWeek = new Array(7).fill(null);
        days.forEach((day) => {
          const dow = new Date(day.date + "T00:00:00").getDay();
          currentWeek[dow] = day;
          if (dow === 6) {
            cols.push(currentWeek);
            currentWeek = new Array(7).fill(null);
          }
        });
        if (currentWeek.some((d) => d !== null)) cols.push(currentWeek);

        if (!cancelled) {
          setWeeks(cols);
          setStats({ total, activeDays, longest });
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Weekly totals -> line geometry (viewBox units; the SVG stretches, strokes stay 2px) */
  const W = 1000, H = 220, padTop = 12, padBottom = 4;
  const weekly = weeks.map((w) => w.reduce((n, d) => n + (d ? d.count : 0), 0));
  const maxWeek = Math.max(1, ...weekly);
  const last = Math.max(1, weekly.length - 1);
  const pts = weekly.map((n, i) => ({
    x: (i / last) * W,
    y: H - padBottom - (n / maxWeek) * (H - padTop - padBottom),
  }));
  const path = pts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ");

  /* Month labels sit under the first week of each month; skip ones that would collide */
  const rawLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const first = week.find((d) => d);
    if (!first) return;
    const date = new Date(first.date + "T00:00:00");
    if (date.getMonth() !== lastMonth) {
      rawLabels.push({ wi, label: date.toLocaleString("en", { month: "short" }) });
      lastMonth = date.getMonth();
    }
  });
  const monthLabels = rawLabels.filter((m, i) => {
    const next = rawLabels[i + 1];
    if (next && next.wi - m.wi < 3) return false;
    return m.wi <= weeks.length - 3;
  });

  const onMove = (e) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box || !weekly.length) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(Math.round(ratio * last));
  };
  const hoverWeek = hover != null ? weeks[hover] : null;
  const hoverStart = hoverWeek ? hoverWeek.find((d) => d) : null;
  const hoverLabel = hoverStart
    ? `Week of ${new Date(hoverStart.date + "T00:00:00").toLocaleDateString("en", { month: "short", day: "numeric" })}`
    : "";

  const lineColor = "rgb(var(--accent-400))";

  return (
    <section id="github-activity" className="max-w-6xl mx-auto px-5 sm:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24">
      <Reveal>
        <div className="text-center">
          <SectionLabel side="OUTRO" no="008" name="Final Track" t={t} />
          <h2 className="mt-6 font-display text-[2.4rem] font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            <span className={`block ${t.text}`}>The work doesn't</span>
            <span className={`block hero-outline ${t.accent}`}>stop here.</span>
          </h2>
        </div>

        <figure className={`mt-14 border-t pt-10 sm:mt-16 sm:pt-12 ${t.border}`}>
          {status === "loading" && (
            <div className="animate-pulse" aria-label="Loading contribution data">
              <div className={`h-6 w-2/3 max-w-xl rounded ${isDark ? "bg-neutral-900" : "bg-slate-100"}`} />
              <div className={`mt-10 h-56 rounded ${isDark ? "bg-neutral-900" : "bg-slate-100"}`} />
            </div>
          )}

          {status === "error" && (
            <p className={`py-6 text-sm ${t.textMuted}`}>
              Couldn't load contribution data right now. You can view it directly on{" "}
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-accent-400">github.com</a>.
            </p>
          )}

          {status === "ready" && (
            <>
              <p className={`font-prose max-w-2xl text-[1.375rem] leading-[1.45] sm:text-[1.625rem] ${t.text}`}>
                {plural(stats.total, "contribution", "contributions")} over the last twelve months, on{" "}
                {plural(stats.activeDays, "different day", "different days")}.
                {stats.longest > 0 && ` The longest streak ran ${plural(stats.longest, "day", "days")}.`}
              </p>

              <div className="mt-10 sm:mt-14">
                <div
                  ref={plotRef}
                  className="relative h-44 touch-pan-y sm:h-56"
                  role="img"
                  aria-label={`Weekly contribution totals over the last twelve months. Busiest week: ${maxWeek} contributions.`}
                  onPointerMove={onMove}
                  onPointerLeave={() => setHover(null)}
                >
                  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                    <path d={path} fill="none" stroke={lineColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>

                  {hover != null && pts[hover] && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{ left: `${(pts[hover].x / W) * 100}%`, top: `${(pts[hover].y / H) * 100}%`, background: lineColor }}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-0 whitespace-nowrap font-body text-xs ${t.textMuted}`}
                        style={{
                          left: `${(pts[hover].x / W) * 100}%`,
                          transform: `translateX(${hover / last > 0.8 ? "-100%" : hover / last < 0.1 ? "0" : "-50%"})`,
                        }}
                      >
                        <span className={t.text}>{plural(weekly[hover], "contribution", "contributions")}</span>
                        {" · "}{hoverLabel}
                      </span>
                    </>
                  )}
                </div>

                <div className="relative mt-4 h-5" aria-hidden="true">
                  {monthLabels.map((m, i) => (
                    <span
                      key={m.wi}
                      className={`absolute top-0 font-body text-sm ${i % 2 ? "max-sm:hidden" : ""} ${t.textMuted}`}
                      style={{ left: `${(m.wi / last) * 100}%` }}
                    >
                      {m.label}
                    </span>
                  ))}
                </div>
              </div>

              <figcaption className={`mt-8 font-body text-sm ${t.textMuted}`}>
                Weekly totals for{" "}
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className={`underline decoration-1 underline-offset-4 transition-colors hover:text-accent-400 ${t.text}`}
                >
                  @{PROFILE.githubUsername}
                </a>
                .
              </figcaption>
            </>
          )}
        </figure>
      </Reveal>
    </section>
  );
}

export function AlbumCredits({ t }) {
  const { setAtEnd } = usePlayer();
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      setAtEnd(false);
    };
  }, [setAtEnd]);

  const toTop = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };
  const link = `inline-flex items-center gap-1.5 transition-colors hover:text-accent-400 ${t.textMuted}`;

  return (
    <footer ref={ref} className={`border-t ${t.border}`}>
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8 sm:pb-20 sm:pt-12">
        <div className="grid justify-items-center gap-8 text-center sm:grid-cols-[1fr_auto] sm:items-end sm:justify-items-stretch sm:text-left">
          <div className="space-y-2 font-mono text-[11px] uppercase leading-relaxed tracking-widest sm:text-xs">
            <p className={t.text}>Designed &amp; developed by {PROFILE.fullName}</p>
            <p className={t.textMuted}>Built with curiosity and code</p>
            <p className={t.textFaint}>© {new Date().getFullYear()}</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-widest sm:justify-start sm:text-xs">
            {hasLink(PROFILE.github) && (
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className={link}>GitHub <ArrowUpRight size={12} /></a>
            )}
            {hasLink(PROFILE.linkedin) && (
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className={link}>LinkedIn <ArrowUpRight size={12} /></a>
            )}
            <button type="button" onClick={toTop} className={link}>Back to top ↑</button>
          </nav>
        </div>
        <p className={`mt-12 flex items-center justify-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] sm:justify-start ${t.accent}`}>
          <span aria-hidden="true" className="h-px w-8 bg-accent-400" />
          End of album
        </p>
      </div>
    </footer>
  );
}