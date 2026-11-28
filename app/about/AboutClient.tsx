"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  aboutBiography,
  soloExhibitions,
  groupExhibitions,
  charityEvents,
  awardsAndRecognitions,
  collections,
  artCampsAndWorkshops,
  groupByYear,
  YearGroup
} from "./aboutData";

interface ArchiveSectionProps {
  idPrefix: string;
  title: string;
  yearGroups: YearGroup[];
  initialVisibleCount?: number;
}

const YEAR_FONT_STYLE: React.CSSProperties = {
  fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif',
};

const SECTION_NAV = [
  { id: "biography-section", label: "Biography" },
  { id: "solo-exhibitions", label: "Solo Exhibitions" },
  { id: "group-exhibitions", label: "Group Exhibitions" },
  { id: "charity-auctions", label: "Charity & Auctions" },
  { id: "awards-recognitions", label: "Awards" },
  { id: "collections-section", label: "Collections" },
  { id: "art-camps", label: "Art Camps" },
];

function renderWithYearFont(text: string): React.ReactNode {
  if (!text) return text;
  const yearRegex = /\b(?:19|20)\d{2}(?:[-–—](?:(?:19|20)\d{2}|\d{2}))?\b/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = yearRegex.exec(text)) !== null) {
    const matchIndex = match.index;
    const matchedText = match[0];

    if (matchIndex > lastIndex) {
      parts.push(text.slice(lastIndex, matchIndex));
    }

    parts.push(
      <span
        key={matchIndex}
        style={YEAR_FONT_STYLE}
        className="about-year"
      >
        {matchedText}
      </span>
    );

    lastIndex = matchIndex + matchedText.length;
  }

  if (lastIndex === 0) return text;

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function ArchiveSection({
  idPrefix,
  title,
  yearGroups,
  initialVisibleCount = 6
}: ArchiveSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = yearGroups.length > initialVisibleCount;
  const visibleGroups =
    expanded || !hasMore ? yearGroups : yearGroups.slice(0, initialVisibleCount);
  const remainingCount = yearGroups.length - initialVisibleCount;

  return (
    <section
      id={idPrefix}
      aria-labelledby={`${idPrefix}-heading`}
      className="w-full pt-12 sm:pt-16 scroll-mt-28 border-t border-[#1B2A49]/10"
    >
      {/* Section Header */}
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3 text-left">
        <h2
          id={`${idPrefix}-heading`}
          style={{ fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif' }}
          className="text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-wide text-left text-[#1B2A49]"
        >
          {title}
        </h2>
        <span className="text-xs font-heading uppercase tracking-wider text-[#38435C]/70">
          {yearGroups.length} {yearGroups.length === 1 ? "Year" : "Years"}
        </span>
      </div>

      {/* Two-Column Editorial Year Layout (Year column on left, entries on right) */}
      <div className="w-full divide-y divide-[#1B2A49]/10 rounded-sm bg-white/65 border border-[#1B2A49]/12 shadow-[0_2px_12px_rgba(27,42,73,0.03)] px-5 sm:px-8">
        {visibleGroups.map((group) => (
          <div
            key={group.year}
            className="grid grid-cols-1 sm:grid-cols-[115px_1fr] md:grid-cols-[145px_1fr] gap-3 sm:gap-8 py-6 sm:py-7 text-left"
          >
            {/* Year Column */}
            <div className="sm:sticky sm:top-40 self-start">
              <h3
                style={group.year > 0 ? YEAR_FONT_STYLE : undefined}
                className="font-display text-2xl sm:text-3xl font-bold text-[#1B2A49] tracking-tight leading-none text-left"
              >
                {group.year > 0 ? (
                  <span style={YEAR_FONT_STYLE} className="about-year">
                    {group.year}
                  </span>
                ) : (
                  "Undated"
                )}
              </h3>
            </div>

            {/* Entries Column */}
            <ul className="space-y-3 font-serif text-sm sm:text-base text-[#38435C] font-normal leading-relaxed text-left w-full">
              {group.entries.map((entry, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 w-full">
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full bg-[#1B2A49]/40 mt-2 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="flex-1 font-serif text-sm sm:text-base text-[#38435C] font-normal leading-relaxed text-left">
                    {renderWithYearFont(entry.text)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Progressive Disclosure Toggle ("not in one go") */}
      {hasMore && (
        <div className="mt-8 flex justify-start">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xs bg-white/85 hover:bg-white text-[#1B2A49] border border-[#1B2A49]/20 hover:border-[#1B2A49]/40 text-xs font-heading font-semibold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
          >
            {expanded ? (
              <>
                <span>Show Fewer Years</span>
                <ChevronUp size={15} />
              </>
            ) : (
              <>
                <span>Show All {yearGroups.length} Years ({remainingCount} More)</span>
                <ChevronDown size={15} />
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}

interface AboutClientProps {
  wpBiography?: string[];
  wpPortraitUrl?: string;
  wpPortraitAlt?: string;
}

export default function AboutClient({
  wpBiography,
  wpPortraitUrl,
  wpPortraitAlt,
}: AboutClientProps = {}) {
  const biographyParagraphs =
    wpBiography && wpBiography.length > 0 ? wpBiography : aboutBiography;
  const portraitSrc = wpPortraitUrl || "/artworks/artist-portrait.jpg";
  const portraitAlt = wpPortraitAlt || "Prakash Bal Joshi";

  const soloGroups = groupByYear(soloExhibitions);
  const groupGroups = groupByYear(groupExhibitions);
  const charityGroups = groupByYear(charityEvents);
  const awardGroups = groupByYear(awardsAndRecognitions);
  const campGroups = groupByYear(artCampsAndWorkshops);

  const handleSmoothJump = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -120, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12 py-8 lg:py-14 text-[#38435C] w-full">
      {/* Screen-reader accessible H1 for SEO */}
      <h1 className="sr-only">About Prakash Bal Joshi</h1>

      {/* 1. SMOOTH-SCROLLING SECTION NAVIGATION */}
      <nav
        aria-label="About Sections"
        className="sticky top-[76px] lg:top-[96px] z-20 mb-10 py-3 px-4 rounded-sm bg-[#E9ECEF]/95 backdrop-blur-md border border-[#1B2A49]/12 shadow-xs overflow-x-auto"
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-max">
          {SECTION_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleSmoothJump(e, item.id)}
              className="px-3 py-1.5 rounded-xs text-xs font-heading font-semibold uppercase tracking-wider text-[#38435C] hover:text-[#1B2A49] hover:bg-white/80 transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 2. CENTRED ARTIST PHOTOGRAPH */}
      <figure className="w-full flex flex-col items-center justify-center mb-10 sm:mb-14">
        <div className="relative w-full max-w-[480px] flex flex-col items-center">
          <div className="w-full flex justify-center">
            <Image
              src={portraitSrc}
              alt={portraitAlt}
              width={1024}
              height={687}
              priority
              unoptimized
              className="w-full h-auto max-w-full rounded-sm shadow-[0_4px_24px_rgba(27,42,73,0.06)]"
              sizes="(max-width: 640px) 100vw, 480px"
            />
          </div>
        </div>
      </figure>

      {/* 3. BIOGRAPHY SECTION */}
      <article id="biography-section" aria-labelledby="biography-heading" className="w-full scroll-mt-28 pb-12">
        <h2 id="biography-heading" className="sr-only">
          Biography of Prakash Bal Joshi
        </h2>
        <div className="w-full space-y-6 font-serif text-base sm:text-lg text-[#38435C] font-normal leading-relaxed text-left">
          {biographyParagraphs.map((paragraph, idx) => (
            <p key={idx} className="font-normal text-[#38435C] w-full">
              {renderWithYearFont(paragraph)}
            </p>
          ))}
        </div>
      </article>

      {/* 4. SOLO EXHIBITIONS */}
      <ArchiveSection
        idPrefix="solo-exhibitions"
        title="Solo Exhibitions"
        yearGroups={soloGroups}
      />

      {/* 5. GROUP EXHIBITIONS */}
      <ArchiveSection
        idPrefix="group-exhibitions"
        title="Group Exhibitions"
        yearGroups={groupGroups}
      />

      {/* 6. CHARITY EVENTS AND AUCTIONS */}
      <ArchiveSection
        idPrefix="charity-auctions"
        title="Charity Events &amp; Auctions"
        yearGroups={charityGroups}
      />

      {/* 7. AWARDS AND RECOGNITIONS */}
      <ArchiveSection
        idPrefix="awards-recognitions"
        title="Awards &amp; Recognitions"
        yearGroups={awardGroups}
      />

      {/* 8. COLLECTIONS */}
      <section
        id="collections-section"
        aria-labelledby="collections-heading"
        className="w-full pt-12 sm:pt-16 scroll-mt-28 border-t border-[#1B2A49]/10"
      >
        <div className="mb-8 text-left">
          <h2
            id="collections-heading"
            style={{ fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif' }}
            className="text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-wide text-left whitespace-nowrap text-[#1B2A49]"
          >
            Collections
          </h2>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 font-serif text-base text-[#38435C] font-normal leading-relaxed text-left w-full">
          {collections.map((col, idx) => (
            <li
              key={idx}
              className="flex items-start space-x-3 p-4 rounded-sm bg-white/70 border border-[#1B2A49]/12 w-full text-left"
            >
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#1B2A49]/40 mt-2.5 shrink-0" aria-hidden="true" />
              <span className="flex-1 font-serif text-base text-[#38435C] font-normal leading-relaxed text-left">
                {renderWithYearFont(col)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 9. ART CAMPS AND WORKSHOPS */}
      <ArchiveSection
        idPrefix="art-camps"
        title="Art Camps &amp; Workshops"
        yearGroups={campGroups}
      />

    </div>
  );
}
