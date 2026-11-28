import React, { Suspense } from "react";
import type { Metadata } from "next";
import { artistData } from "@/data/artist";
import MediaPageClient from "./MediaPageClient";
import { fetchWpPage, fetchWpPostsByCategory } from "@/lib/wordpress";
export const metadata: Metadata = {
  title: `Media & Archive | ${artistData.name}`,
  description:
    "Explore press features, videos, books and exhibition records from Prakash Bal Joshi's practice.",
  openGraph: {
    title: `Media & Archive | ${artistData.name}`,
    description:
      "Explore press features, videos, books and exhibition records from Prakash Bal Joshi's practice.",
    type: "website",
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function MediaDataLoader() {
  const [mediaWpPage, studioNotes] = await Promise.all([
    fetchWpPage("media"),
    fetchWpPostsByCategory("studio-notes", 6),
  ]);
  // MediaPageClient is a JS file — cast props through any to bypass TS check
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Client = MediaPageClient as any;
  return (
    <Client
      wpHeadline={mediaWpPage?.title}
      wpIntro={mediaWpPage?.paragraphs?.[0]}
      wpStudioNotes={studioNotes}
    />
  );
}

export default function MediaPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Client = MediaPageClient as any;
  return (
    <Suspense fallback={<Client />}>
      <MediaDataLoader />
    </Suspense>
  );
}
