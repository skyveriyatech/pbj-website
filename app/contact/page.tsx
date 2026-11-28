import React, { Suspense } from "react";
import type { Metadata } from "next";
import ContactPageClient from "./ContactPageClient";
import { fetchWpPage, parseContactFromWpPage } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Contact | Prakash Bal Joshi",
  description:
    "Contact Prakash Bal Joshi's studio for enquiries about works, studio visits, and collaborations.",
};

async function ContactDataLoader() {
  const wpContact = await fetchWpPage("contact");
  const contactDetails = parseContactFromWpPage(wpContact);
  return (
    <ContactPageClient
      wpEmail={contactDetails.email}
      wpPhone={contactDetails.phone}
      wpAddress={contactDetails.address}
      wpSubtitle={contactDetails.subtitle}
    />
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<ContactPageClient />}>
      <ContactDataLoader />
    </Suspense>
  );
}
