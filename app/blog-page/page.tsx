import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ImageIcon
} from "lucide-react";

export const metadata: Metadata = {
  title: "Blog | Prakash Bal Joshi",
  description:
    "Live essays, studio notes, and reflections from Prakash Bal Joshi."
};

interface WordPressMediaItem {
  id: number;
  date: string;
  source_url: string;
  alt_text?: string;
  title?: { rendered: string };
  media_details?: {
    width?: number;
    height?: number;
  };
}

interface WordPressPost {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: WordPressMediaItem[];
  };
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—");
}

function stripHtml(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

async function WordPressLiveFeed() {
  const apiUrl = process.env.NEXT_PUBLIC_WORDPRESS_API_URL?.replace(/\/+$/, "");

  if (!apiUrl) {
    return (
      <div className="p-6 rounded-sm bg-white border border-red-300 text-[#1B2A49] flex items-start gap-3">
        <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
        <div>
          <h2 className="text-lg font-bold">Missing Environment Variable</h2>
          <p className="text-sm text-[#38435C] mt-1">
            <code>NEXT_PUBLIC_WORDPRESS_API_URL</code> is not set in <code>.env</code> or Vercel environment variables.
          </p>
        </div>
      </div>
    );
  }

  const postsEndpoint = `${apiUrl}/posts?_embed&per_page=20`;
  const mediaEndpoint = `${apiUrl}/media?per_page=20`;

  let posts: WordPressPost[] = [];
  let mediaItems: WordPressMediaItem[] = [];
  let errorMessage: string | null = null;

  try {
    const [postsRes, mediaRes] = await Promise.all([
      fetch(postsEndpoint, {
        cache: "no-store",
        headers: { Accept: "application/json" }
      }),
      fetch(mediaEndpoint, {
        cache: "no-store",
        headers: { Accept: "application/json" }
      })
    ]);

    if (!postsRes.ok) {
      errorMessage = `WordPress Posts API returned HTTP ${postsRes.status} (${postsRes.statusText})`;
    } else {
      const data = await postsRes.json();
      if (Array.isArray(data)) {
        posts = data;
      } else {
        errorMessage = "Unexpected response format from WordPress Posts API.";
      }
    }

    if (mediaRes.ok) {
      const mediaData = await mediaRes.json();
      if (Array.isArray(mediaData)) {
        mediaItems = mediaData.filter((item) => Boolean(item?.source_url));
      }
    }
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Failed to connect to WordPress REST API.";
  }

  return (
    <div className="space-y-12">
      {/* Connection Status Banner */}
      <div
        className={`p-5 rounded-sm border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          errorMessage
            ? "bg-red-50/90 border-red-200 text-red-900"
            : "bg-white/85 border-[#1B2A49]/15 text-[#1B2A49]"
        }`}
      >
        <div className="flex items-start gap-3">
          {errorMessage ? (
            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
          ) : (
            <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
          )}
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-wider">
              {errorMessage ? "WordPress Connection Failed" : "WordPress REST API Connected (Live / Uncached)"}
            </p>
            <p className="text-xs font-mono text-[#38435C] mt-1 break-all">{postsEndpoint}</p>
            {errorMessage && <p className="text-sm text-red-700 mt-1">{errorMessage}</p>}
          </div>
        </div>

        {!errorMessage && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#1B2A49] text-[#E9ECEF] text-xs font-heading font-semibold uppercase tracking-wider">
              {posts.length} {posts.length === 1 ? "Post" : "Posts"}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#1B2A49]/20 text-[#1B2A49] text-xs font-heading font-semibold uppercase tracking-wider">
              {mediaItems.length} {mediaItems.length === 1 ? "Image" : "Images"}
            </span>
          </div>
        )}
      </div>

      {/* Published Posts Section */}
      <section aria-labelledby="wp-posts-heading" className="space-y-6">
        <h2 id="wp-posts-heading" className="text-2xl font-bold text-[#1B2A49]">
          Published Posts
        </h2>

        {!errorMessage && posts.length === 0 && (
          <div className="p-8 rounded-sm bg-white/80 border border-[#1B2A49]/15 text-center">
            <p className="font-serif text-lg text-[#1B2A49]">
              Connected successfully, but no published posts were found.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {posts.map((post) => {
            const title = decodeBasicEntities(post.title?.rendered || "Untitled Post");
            const excerpt = stripHtml(post.excerpt?.rendered || post.content?.rendered || "");
            const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
            const imageUrl = featuredMedia?.source_url;
            const imageAlt = featuredMedia?.alt_text || title;
            const imgWidth = featuredMedia?.media_details?.width || 1200;
            const imgHeight = featuredMedia?.media_details?.height || 800;

            const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric"
            });

            return (
              <article
                key={post.id}
                className="p-6 sm:p-8 rounded-sm bg-white/85 border border-[#1B2A49]/15 shadow-[0_4px_16px_rgba(27,42,73,0.04)] text-left"
              >
                {imageUrl && (
                  <div className="relative w-full max-h-[420px] overflow-hidden rounded-xs mb-6 bg-[#1B2A49]/5 border border-[#1B2A49]/10">
                    <Image
                      src={imageUrl}
                      alt={imageAlt}
                      width={imgWidth}
                      height={imgHeight}
                      className="w-full h-auto max-h-[420px] object-contain mx-auto"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 text-xs font-heading text-[#38435C]/80 uppercase tracking-wider mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={13} className="text-[#C5A880]" />
                    {formattedDate}
                  </span>
                  <span>&bull;</span>
                  <span>Post #{post.id}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-[#1B2A49] leading-snug mb-3">
                  {title}
                </h3>

                <p className="font-serif text-base text-[#38435C] leading-relaxed mb-5">
                  {excerpt}
                </p>

                <a
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold uppercase tracking-wider text-[#1B2A49] hover:underline"
                >
                  <span>View Original on WordPress</span>
                  <ArrowUpRight size={14} />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* WordPress Media Library Section */}
      <section aria-labelledby="wp-media-heading" className="space-y-6 pt-4 border-t border-[#1B2A49]/15">
        <div className="flex items-center justify-between gap-4">
          <h2 id="wp-media-heading" className="text-2xl font-bold text-[#1B2A49]">
            WordPress Media Library
          </h2>
          <span className="text-xs font-heading text-[#38435C]/80 uppercase tracking-wider">
            Direct from /wp-json/wp/v2/media
          </span>
        </div>

        {mediaItems.length === 0 ? (
          <div className="p-8 rounded-sm bg-white/80 border border-[#1B2A49]/15 text-center">
            <ImageIcon size={28} className="mx-auto text-[#C5A880] mb-2" />
            <p className="font-serif text-base text-[#38435C]">
              No images uploaded in WordPress Media Library yet. Upload an image in{" "}
              <strong>WordPress Admin → Media → Add New</strong> and refresh this page.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mediaItems.map((item) => {
              const mediaTitle = decodeBasicEntities(item.title?.rendered || `Media #${item.id}`);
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
                    <p className="text-[11px] font-heading text-[#38435C]/80 mt-0.5">
                      Media ID #{item.id}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function BlogPage() {
  return (
    <div className="max-w-[1040px] mx-auto px-6 sm:px-10 py-14 sm:py-20 text-left">
      <div className="mb-8">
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
          Live posts and studio imagery published by Prakash Bal Joshi.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-8 rounded-sm bg-white/70 border border-[#1B2A49]/15 text-sm font-heading text-[#38435C]">
            Fetching live posts and media from WordPress REST API...
          </div>
        }
      >
        <WordPressLiveFeed />
      </Suspense>
    </div>
  );
}
