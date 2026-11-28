"use client";

import React, { useState, useRef } from "react";
import { worksArtworksData } from "./worksData";
import WorksCard from "./WorksCard";
import WorksLightbox from "./WorksLightbox";
import WorksEnquiryModal from "./WorksEnquiryModal";

export default function WorksGallery({
  wpHeadline,
  wpSubtitle,
  wpEnquiryText,
  wpExhibitions,
}) {
  const [selectedArtworkIndex, setSelectedArtworkIndex] = useState(null);
  const [lightboxTrigger, setLightboxTrigger] = useState(null);
  const [enquiryArtwork, setEnquiryArtwork] = useState(null);
  const [enquiryTrigger, setEnquiryTrigger] = useState(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  const selectedArtwork =
    selectedArtworkIndex !== null ? worksArtworksData[selectedArtworkIndex] : null;

  const handleNextLightbox = () => {
    setSelectedArtworkIndex((prev) =>
      prev === null ? 0 : (prev + 1) % worksArtworksData.length
    );
  };

  const handlePrevLightbox = () => {
    setSelectedArtworkIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + worksArtworksData.length) % worksArtworksData.length
    );
  };

  const handleOpenLightbox = (artwork, triggerEl) => {
    const idx = worksArtworksData.findIndex((a) => a.id === artwork.id);
    setLightboxTrigger(triggerEl || null);
    setSelectedArtworkIndex(idx >= 0 ? idx : 0);
  };

  const handleCloseLightbox = () => {
    setSelectedArtworkIndex(null);
  };

  const handleOpenEnquiry = (artwork, triggerEl) => {
    setEnquiryTrigger(triggerEl || null);
    setEnquiryArtwork(artwork || null);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-8 xl:px-12 py-8 lg:py-12 text-left">
      {/* Editorial Header */}
      <header className="mb-8 sm:mb-12 text-left">
        {/* Heading */}
        <h1
          style={{ fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif' }}
          className="works-page-title text-3xl sm:text-4xl md:text-5xl font-bold text-[#1B2A49] tracking-tight leading-[1.15] text-left"
        >
          {wpHeadline || "Works"}
        </h1>

        <p className="font-serif italic text-base sm:text-lg text-[#38435C] max-w-3xl mt-2 leading-relaxed text-left">
          Joshi’s painting practice includes recurring bodies of work that explore abstraction,
          nature, urban change and the relationship between memory and consciousness.
        </p>
      </header>

      {/* Artworks Catalogue Grid */}
      {/* Consistent row-based layout: 3 columns on desktop, 2 on tablet, 1 on mobile */}
      <section
        id="works-gallery-panel"
        aria-label="Paintings Catalogue"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 items-start text-left"
      >
        {worksArtworksData.map((artwork, idx) => (
          <WorksCard
            key={artwork.id}
            artwork={artwork}
            priority={idx < 3}
            onOpenLightbox={handleOpenLightbox}
          />
        ))}
      </section>

      {/* Compact Closing Section: Studio Acquisition & Enquiry */}
      <section className="mt-16 sm:mt-24 pt-8 sm:pt-12 text-left">
        <h2
          className="font-serif text-2xl sm:text-3xl font-bold text-[#1B2A49] text-left"
          style={{ fontFamily: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif' }}
        >
          Enquire About Works
        </h2>
        <p className="font-serif italic text-base sm:text-lg text-[#38435C] mt-2 text-left">
          {wpEnquiryText || "For further information on the portfolio and pricing, contact the studio."}
        </p>
        <div className="mt-3 sm:mt-4 text-left">
          <a
            href="mailto:studio@prakashbaljoshi.com?subject=Portfolio%20and%20Pricing%20Enquiry%20-%20Prakash%20Bal%20Joshi"
            className="font-serif text-lg sm:text-xl text-[#1B2A49] hover:underline font-semibold inline-block text-left"
          >
            studio@prakashbaljoshi.com
          </a>
        </div>
      </section>

      {/* Artwork Detail Viewer (Lightbox Modal) */}
      {selectedArtwork && (
        <WorksLightbox
          artwork={selectedArtwork}
          currentIndex={selectedArtworkIndex}
          totalCount={worksArtworksData.length}
          triggerElement={lightboxTrigger}
          onClose={handleCloseLightbox}
          onPrev={worksArtworksData.length > 1 ? handlePrevLightbox : undefined}
          onNext={worksArtworksData.length > 1 ? handleNextLightbox : undefined}
          onInquire={(art) => {
            handleCloseLightbox();
            handleOpenEnquiry(art, lightboxTrigger);
          }}
        />
      )}

      {/* Acquisition & Studio Enquiry Modal */}
      <WorksEnquiryModal
        artwork={enquiryArtwork}
        triggerElement={enquiryTrigger}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </div>
  );
}
