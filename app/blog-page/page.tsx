import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import {
  decodeHtmlEntities,
  estimateReadingTime,
  fetchJournalMedia,
  fetchJournalPosts,
  formatJournalDate,
  stripHtml,
} from "./journal";

export const metadata: Metadata = {
  title: "Blog | Prakash Bal Joshi",
  description:
    "Live essays, studio notes, and reflections from Prakash Bal Joshi.",
};

async function StudioJournalFeed() {
  const [{ posts, unavailable, hasError }, mediaItems] = await Promise.all([
    fetchJournalPosts(20),
    fetchJournalMedia(20),
  ]);

  if (unavailable || hasError) {
    return (
      <div className="p-10 rounded-sm bg-white/80 border border-[#1B2A49]/15 text-center">
        <p className="font-serif text-lg text-[#1B2A49]">
          {unavailable
            ? "Studio journal entries are currently unavailable. Please check back soon."
            : "Unable to load studio journal entries right now. Please try again later."}
        </p>
      </div>
    );
  }

  const [featuredPost, ...otherPosts] = posts;

  return (
    <div className="space-y-16">
      {/* Published Posts Section */}
      <section aria-labelledby="journal-posts-heading" className="space-y-10">
        <div className="flex items-baseline justify-between border-b border-[#1B2A49]/15 pb-3">
          <h2 id="journal-posts-heading" className="text-2xl font-bold text-[#1B2A49]">
            Published Essays
          </h2>
          {posts.length > 0 && (
            <span className="text-xs font-heading uppercase tracking-wider text-[#38435C]/75">
              {posts.length} {posts.length === 1 ? "Essay" : "Essays"}
            </span>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="p-10 rounded-sm bg-white/80 border border-[#1B2A49]/15 text-center">
            <p className="font-serif text-lg text-[#1B2A49]">
              No published posts yet.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Lead Essay */}
            {featuredPost && (() => {
              const title = decodeHtmlEntities(featuredPost.title?.rendered || "Untitled Post");
              const excerpt = stripHtml(
                featuredPost.excerpt?.rendered || featuredPost.content?.rendered || ""
              );
              const featuredMedia = featuredPost._embedded?.["wp:featuredmedia"]?.[0];
              const imageUrl = featuredMedia?.source_url;
              const imageAlt = featuredMedia?.alt_text || title;
              const imgWidth = featuredMedia?.media_details?.width || 1200;
              const imgHeight = featuredMedia?.media_details?.height || 800;
              const readTime = estimateReadingTime(
                featuredPost.content?.rendered || featuredPost.excerpt?.rendered || ""
              );

              return (
                <article className="group rounded-sm bg-white/85 border border-[#1B2A49]/15 shadow-[0_6px_24px_rgba(27,42,73,0.05)] overflow-hidden">
                  <Link
                    href={`/blog-page/${featuredPost.slug}`}
                    className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
                  >
                    {imageUrl && (
                      <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] bg-[#1B2A49]/5 overflow-hidden">
                        <Image
                          src={imageUrl}
                          alt={imageAlt}
                          width={imgWidth}
                          height={imgHeight}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}

                    <div
                      className={`${
                        imageUrl ? "lg:col-span-5" : "lg:col-span-12"
                      } p-6 sm:p-8 lg:p-10 flex flex-col justify-between text-left`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-heading text-[#38435C]/80 uppercase tracking-wider mb-3">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={13} className="text-[#C5A880]" />
                            {formatJournalDate(featuredPost.date)}
                          </span>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={13} className="text-[#C5A880]" />
                            {readTime}
                          </span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-bold text-[#1B2A49] leading-snug mb-4 group-hover:text-[#38435C] transition-colors">
                          {title}
                        </h3>

                        <p className="font-serif text-base text-[#38435C] leading-relaxed line-clamp-4 mb-6">
                          {excerpt}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49]">
                        <span>Read Essay</span>
                        <ArrowRight
                          size={14}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })()}

            {/* Remaining Essays Grid */}
            {otherPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {otherPosts.map((post) => {
                  const title = decodeHtmlEntities(post.title?.rendered || "Untitled Post");
                  const excerpt = stripHtml(
                    post.excerpt?.rendered || post.content?.rendered || ""
                  );
                  const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
                  const imageUrl = featuredMedia?.source_url;
                  const imageAlt = featuredMedia?.alt_text || title;
                  const imgWidth = featuredMedia?.media_details?.width || 1200;
                  const imgHeight = featuredMedia?.media_details?.height || 800;
                  const readTime = estimateReadingTime(
                    post.content?.rendered || post.excerpt?.rendered || ""
                  );

                  return (
                    <article
                      key={post.id}
                      className="group rounded-sm bg-white/85 border border-[#1B2A49]/15 shadow-[0_4px_16px_rgba(27,42,73,0.04)] overflow-hidden flex flex-col"
                    >
                      <Link
                        href={`/blog-page/${post.slug}`}
                        className="flex flex-col flex-1"
                      >
                        {imageUrl && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1B2A49]/5 border-b border-[#1B2A49]/10">
                            <Image
                              src={imageUrl}
                              alt={imageAlt}
                              width={imgWidth}
                              height={imgHeight}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                        )}

                        <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between text-left">
                          <div>
                            <div className="flex flex-wrap items-center gap-3 text-xs font-heading text-[#38435C]/80 uppercase tracking-wider mb-2.5">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar size={13} className="text-[#C5A880]" />
                                {formatJournalDate(post.date)}
                              </span>
                              <span>&bull;</span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock size={13} className="text-[#C5A880]" />
                                {readTime}
                              </span>
                            </div>

                            <h3 className="text-xl sm:text-2xl font-bold text-[#1B2A49] leading-snug mb-3 group-hover:text-[#38435C] transition-colors">
                              {title}
                            </h3>

                            <p className="font-serif text-sm sm:text-base text-[#38435C] leading-relaxed line-clamp-3 mb-5">
                              {excerpt}
                            </p>
                          </div>

                          <span className="inline-flex items-center gap-2 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49]">
                            <span>Read Essay</span>
                            <ArrowRight
                              size={14}
                              className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                          </span>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Studio Gallery Section */}
      {mediaItems.length > 0 && (
        <section
          aria-labelledby="studio-gallery-heading"
          className="space-y-6 pt-8 border-t border-[#1B2A49]/15"
        >
          <h2 id="studio-gallery-heading" className="text-2xl font-bold text-[#1B2A49]">
            Studio Gallery
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mediaItems.map((item) => {
              const mediaTitle = decodeHtmlEntities(item.title?.rendered || "Studio Image");
              const width = item.media_details?.width || 800;
              const height = item.media_details?.height || 800;

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-sm bg-white/85 border border-[#1B2A49]/15 shadow-xs flex flex-col justify-between"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xs bg-[#1B2A49]/5">
                    <Image
                      src={item.source_url}
                      alt={item.alt_text || mediaTitle}
                      width={width}
                      height={height}
                      className="w-full h-full object-contain p-1"
                    />
                  </div>
                  <div className="pt-3 text-left">
                    <p className="font-serif text-sm font-bold text-[#1B2A49] line-clamp-1">
                      {mediaTitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function BlogPage() {
  return (
    <div className="max-w-[1140px] mx-auto px-6 sm:px-10 py-14 sm:py-20 text-left">
      <div className="mb-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-wider text-[#38435C] hover:text-[#1B2A49] mb-4"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>

        <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#C5A880] block mb-1">
          Studio Journal &amp; Essays
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1B2A49] tracking-tight">
          Blog
        </h1>
        <p className="font-serif italic text-base sm:text-lg text-[#38435C] mt-2">
          Essays, studio notes, and reflections published by Prakash Bal Joshi.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-8 rounded-sm bg-white/70 border border-[#1B2A49]/15 text-sm font-heading text-[#38435C]">
            Loading studio journal...
          </div>
        }
      >
        <StudioJournalFeed />
      </Suspense>
    </div>
  );
}
