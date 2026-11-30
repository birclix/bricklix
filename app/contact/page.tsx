// app/contact/page.tsx

import type { Metadata } from "next";
import React from 'react';
import ContactSection from "../components/contact";


export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Bricklix to discuss machinery, engineering equipment and industrial procurement requirements.",
  openGraph: {
    title: "Contact | Bricklix",
    description: "Contact Bricklix to discuss machinery, engineering equipment and industrial procurement requirements.",
    url: "https://www.bricklix.com/contact",
  },
};

export default function ContactPage() {
    return (
        <>
            <ContactSection />

        </>
    );
}

