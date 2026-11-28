import React, { Suspense } from "react";
import WorksGallery from "./WorksGallery";
import { fetchWpPage, fetchWpPostsByCategory } from "@/lib/wordpress";

export const metadata = {
  title: "Selected Works | Prakash Bal Joshi",
  description:
    "Original abstract paintings in oil and acrylic by Indian contemporary artist Prakash Bal Joshi.",
  openGraph: {
    title: "Selected Works | Prakash Bal Joshi",
    description:
      "Original abstract paintings in oil and acrylic by Indian contemporary artist Prakash Bal Joshi.",
    images: [
      {
        url: "/artworks/pbj/pbj-abstraction-316-2026.jpg",
        alt: "PBJ Abstraction 316 by Prakash Bal Joshi",
      },
    ],
  },
};

async function WorksDataLoader() {
  const [worksWpPage, exhibitionsCategory] = await Promise.all([
    fetchWpPage("works"),
    fetchWpPostsByCategory("exhibitions", 10),
  ]);
  return (
    <WorksGallery
      wpHeadline={worksWpPage?.title}
      wpSubtitle={worksWpPage?.paragraphs?.[0]}
      wpEnquiryText={worksWpPage?.paragraphs?.[1]}
      wpExhibitions={exhibitionsCategory}
    />
  );
}

export default function WorksPage() {
  return (
    <Suspense fallback={<WorksGallery />}>
      <WorksDataLoader />
    </Suspense>
  );
}
