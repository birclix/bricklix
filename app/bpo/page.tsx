// app/portfolio/page.tsx

import type { Metadata } from "next";
import React from 'react';
import BPOHero from "../components/bpohero";
import WBbpo from "../components/WBbpo";
import BpoServices from "../components/BpoServices";
import BpoProcess from "../components/bpoprocess";



export const metadata: Metadata = {
  title: "Procurement",
  description: "Specification-led industrial equipment sourcing, supplier evaluation, import coordination and agreed implementation support.",
  openGraph: {
    title: "Procurement | Bricklix",
    description: "Specification-led industrial equipment sourcing, supplier evaluation, import coordination and agreed implementation support.",
    url: "https://www.bricklix.com/bpo",
  },
};

export default function PortfolioPage() {
    return (
        <>
            <BPOHero />
            <BpoProcess />
            <BpoServices />
         
            <WBbpo />

        </>
    );
}
