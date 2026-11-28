import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import {
  decodeHtmlEntities,
  estimateReadingTime,
  fetchJournalPostBySlug,
  fetchJournalPosts,
  formatJournalDate,
  sanitizeArticleHtml,
  stripHtml,
} from "../journal";

export const metadata: Metadata = {
  title: "Essay | Studio Journal | Prakash Bal Joshi",
  description: "Studio journal essay and reflections by Prakash Bal Joshi.",
};

export async function generateStaticParams() {
  const { posts } = await fetchJournalPosts(20);
  if (posts.length === 0) {
    return [{ slug: "studio-journal" }];
  }
  return posts.map((post) => ({ slug: post.slug }));
}

async function BlogDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;

  const [post, { posts: allPosts }] = await Promise.all([
    fetchJournalPostBySlug(slug),
    fetchJournalPosts(10),
  ]);

  if (!post) {
    notFound();
  }

  const title = decodeHtmlEntities(post.title?.rendered || "Untitled Essay");
  const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
  const imageUrl = featuredMedia?.source_url;
  const imageAlt = featuredMedia?.alt_text || title;
  const imgWidth = featuredMedia?.media_details?.width || 1200;
  const imgHeight = featuredMedia?.media_details?.height || 800;
  const readTime = estimateReadingTime(
    post.content?.rendered || post.excerpt?.rendered || ""
  );
  const articleHtml = sanitizeArticleHtml(
    post.content?.rendered || post.excerpt?.rendered || ""
  );

  const recommendedPosts = allPosts
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="space-y-16">
      {/* Main Article */}
      <article className="max-w-[760px] mx-auto text-left">
        {/* Back Link */}
        <Link
          href="/blog-page"
          className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-wider text-[#38435C] hover:text-[#1B2A49] mb-8 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Studio Journal</span>
        </Link>

        {/* Editorial Header */}
        <header className="mb-8 sm:mb-10 pb-8 border-b border-[#1B2A49]/15">
          <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#C5A880] block mb-2">
            Studio Journal &amp; Essays
          </span>

          <h1
            style={{ fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif' }}
            className="text-3xl sm:text-4xl md:text-[2.75rem] font-bold text-[#1B2A49] leading-[1.2] tracking-tight mb-5"
          >
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-heading text-[#38435C]/80 uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-[#C5A880]" />
              {formatJournalDate(post.date)}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-[#C5A880]" />
              {readTime}
            </span>
            <span>&bull;</span>
            <span>By Prakash Bal Joshi</span>
          </div>
        </header>

        {/* Hero Featured Image */}
        {imageUrl && (
          <figure className="mb-10 sm:mb-12">
            <div className="relative w-full overflow-hidden rounded-sm bg-white/75 border border-[#1B2A49]/12 shadow-[0_6px_24px_rgba(27,42,73,0.06)] p-2 sm:p-3">
              <Image
                src={imageUrl}
                alt={imageAlt}
                width={imgWidth}
                height={imgHeight}
                priority
                className="w-full h-auto max-h-[540px] object-contain mx-auto rounded-xs"
              />
            </div>
          </figure>
        )}

        {/* Readable Article Body */}
        <div
          className="journal-prose"
          dangerouslySetInnerHTML={{ __html: articleHtml }}
        />

        {/* Editorial Sign-off */}
        <div className="mt-12 pt-8 border-t border-[#1B2A49]/15 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-serif italic text-base text-[#1B2A49]">
              Prakash Bal Joshi
            </p>
            <p className="text-xs font-heading uppercase tracking-wider text-[#38435C]/75 mt-0.5">
              Studio Journal &amp; Essays
            </p>
          </div>
          <Link
            href="/blog-page"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xs bg-white/85 hover:bg-white border border-[#1B2A49]/20 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49] transition-colors"
          >
            <ArrowLeft size={13} />
            <span>All Essays</span>
          </Link>
        </div>
      </article>

      {/* Recommended / Suggested Blogs at Bottom */}
      {recommendedPosts.length > 0 && (
        <section
          aria-labelledby="recommended-blogs-heading"
          className="max-w-[1140px] mx-auto pt-12 border-t border-[#1B2A49]/15 text-left"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#C5A880] block mb-1">
                Continue Reading
              </span>
              <h2
                id="recommended-blogs-heading"
                style={{ fontFamily: '"Hoefler Text", "Baskerville", "Georgia", serif' }}
                className="text-2xl sm:text-3xl font-bold text-[#1B2A49]"
              >
                Recommended Essays
              </h2>
            </div>

            <Link
              href="/blog-page"
              className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49] hover:underline"
            >
              <span>View All Essays</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedPosts.map((item) => {
              const recTitle = decodeHtmlEntities(item.title?.rendered || "Untitled Essay");
              const recExcerpt = stripHtml(
                item.excerpt?.rendered || item.content?.rendered || ""
              );
              const recMedia = item._embedded?.["wp:featuredmedia"]?.[0];
              const recImgUrl = recMedia?.source_url;
              const recImgAlt = recMedia?.alt_text || recTitle;
              const recWidth = recMedia?.media_details?.width || 800;
              const recHeight = recMedia?.media_details?.height || 600;
              const recReadTime = estimateReadingTime(
                item.content?.rendered || item.excerpt?.rendered || ""
              );

              return (
                <article
                  key={item.id}
                  className="group rounded-sm bg-white/85 border border-[#1B2A49]/15 shadow-[0_4px_16px_rgba(27,42,73,0.04)] overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/blog-page/${item.slug}`}
                    className="flex flex-col flex-1"
                  >
                    {recImgUrl && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1B2A49]/5 border-b border-[#1B2A49]/10">
                        <Image
                          src={recImgUrl}
                          alt={recImgAlt}
                          width={recWidth}
                          height={recHeight}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}

                    <div className="p-5 flex flex-col flex-1 justify-between text-left">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-heading text-[#38435C]/80 uppercase tracking-wider mb-2">
                          <span>{formatJournalDate(item.date)}</span>
                          <span>&bull;</span>
                          <span>{recReadTime}</span>
                        </div>

                        <h3 className="text-lg sm:text-xl font-bold text-[#1B2A49] leading-snug mb-2 group-hover:text-[#38435C] transition-colors line-clamp-2">
                          {recTitle}
                        </h3>

                        <p className="font-serif text-sm text-[#38435C] leading-relaxed line-clamp-3 mb-4">
                          {recExcerpt}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49]">
                        <span>Read Essay</span>
                        <ArrowRight
                          size={13}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="max-w-[1140px] mx-auto px-6 sm:px-10 py-12 sm:py-18">
      <Suspense
        fallback={
          <div className="max-w-[760px] mx-auto p-8 rounded-sm bg-white/70 border border-[#1B2A49]/15 text-sm font-heading text-[#38435C]">
            Loading essay...
          </div>
        }
      >
        <BlogDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
