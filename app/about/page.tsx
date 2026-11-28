import React, { Suspense } from "react";
import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import { fetchWpPage } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: `About Prakash Bal Joshi | Visual Artist, Journalist & Marathi Writer`,
  description:
    "Comprehensive biography, solo and group exhibitions, awards, permanent collections, and creative practice of Prakash Bal Joshi.",
};

async function AboutDataLoader() {
  const wpAbout = await fetchWpPage("about");
  return (
    <AboutClient
      wpBiography={wpAbout?.paragraphs?.length ? wpAbout.paragraphs : undefined}
      wpPortraitUrl={wpAbout?.featuredImageUrl}
      wpPortraitAlt={wpAbout?.featuredImageAlt}
    />
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<AboutClient />}>
      <AboutDataLoader />
    </Suspense>
  );
}
