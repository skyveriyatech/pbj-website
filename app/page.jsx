import React, { Suspense } from "react";
import HomeClient from "@/components/HomeClient";
import { fetchWpPage, parseContactFromWpPage } from "@/lib/wordpress";

async function HomeDataLoader() {
  const [homeWpPage, contactWpPage] = await Promise.all([
    fetchWpPage("home"),
    fetchWpPage("contact"),
  ]);
  const contactDetails = parseContactFromWpPage(contactWpPage);

  return <HomeClient homeWpPage={homeWpPage} contactDetails={contactDetails} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeClient />}>
      <HomeDataLoader />
    </Suspense>
  );
}
