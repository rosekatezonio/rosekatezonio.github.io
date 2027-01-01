import React, { useState } from "react";
import { PortfolioImage } from "../images.jsx";
import { yearOf, thumbFor } from "../data.js";

// Spine colours, all taken from the site's palette: black, grays, white and the lime/green accent
const SPINES = [
  { bg: "#347A00", ink: "#FFFFFF" },
  { bg: "#1F1F1F", ink: "#FFFFFF" },
  { bg: "#B6FF2E", ink: "#0B0B0C" },
  { bg: "#1F4A00", ink: "#FFFFFF" },
  { bg: "#555555", ink: "#FFFFFF" },
  { bg: "#0B0B0C", ink: "#FFFFFF" },
  { bg: "#BDBDBD", ink: "#0B0B0C" },
];

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

const TABS = ["All", "Mobile App", "Hackathon", "Client", "Side of IT", "Others"];
// Which tab each project category belongs to; anything not listed goes under "Others"
const TAB_OF = { "Mobile App": "Mobile App", Hackathon: "Hackathon", Freelance: "Client", Monitoring: "Side of IT", Labs: "Side of IT" };
const tabOf = (p) => TAB_OF[p.category] || "Others";

export function ProjectShelf({ t, isDark, items, onOpenProject }) {
  const [filter, setFilter] = useState("All");
  // Colour is tied to the project's position in the full list, so it stays put while filtering
  const shown = items
    .map((item, i) => ({ item, color: SPINES[i % SPINES.length] }))
    .filter(({ item }) => filter === "All" || tabOf(item) === filter);

  return (
    <section id="labs" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <h2 className={`font-statement text-[2.25rem] leading-tight sm:text-5xl ${t.text}`}>Tracklist</h2>
      <p className={`font-body mt-4 max-w-[36rem] text-base leading-7 ${t.text}`}>
        {NUMBER_WORDS[items.length] || items.length} projects, including hackathon builds and networking labs. Choose a spine to open its case.
      </p>

      <div role="group" aria-label="Filter projects" className="font-body mt-5 flex flex-wrap gap-x-4 gap-y-1">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={`px-1.5 py-1 text-base transition-colors hover:text-accent-400 ${t.text}`}
          >
            <span className={`block border-b-2 pb-0.5 ${filter === name ? "border-accent-400" : "border-transparent"}`}>{name}</span>
          </button>
        ))}
      </div>

      <div className="shelf-scroll mt-12">
        <div className="shelf-track">
          <div aria-hidden="true" className="shelf-board" />
          <ul className="shelf-row">
            {shown.map(({ item, color }) => (
              <li key={item.title} className="shelf-slot">
                <button
                  type="button"
                  onClick={() => onOpenProject(item.title)}
                  aria-label={`Open ${item.title}, ${tabOf(item)}, ${yearOf(item)}`}
                  className="shelf-spine"
                  style={{ backgroundColor: color.bg, color: color.ink }}
                >
                  <span className="shelf-thumb">
                    <PortfolioImage imageKey={thumbFor(item, isDark)} alt="" fallbackLabel={item.title} />
                  </span>
                  <span className="shelf-title font-statement">{item.title}</span>
                  <span className="font-body text-[13px]">{yearOf(item)}</span>
                </button>
                <span aria-hidden="true" className={`font-body shelf-label ${t.text}`}>{item.category === "Freelance" ? "Client" : item.category}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
