// app/services/page.tsx

import type { Metadata } from "next";
import React from "react";
import HeroSection from "../components/serviceshero";
import IndustrialAccessories from "../components/IndustrialAccessories";
import AgendaSection from "../components/circles";
import ServicesBentoGrid from "../components/bento";
import PricingSection from "../components/servpricing";
import ServicesQuotation from "../components/servicesqutation";
import CTASection from "../components/servicesCTA";


export const metadata: Metadata = {
  title: "Equipment",
  description: "CNC milling, CNC turning, CMMs, additive manufacturing, CNC accessories, coolant systems, chip conveyors, dust extraction, probing and tooling.",
  openGraph: {
    title: "Equipment | Bricklix",
    description: "CNC milling, CNC turning, CMMs, additive manufacturing, CNC accessories, coolant systems, chip conveyors, dust extraction, probing and tooling.",
    url: "https://www.bricklix.com/services",
  },
};

export default function servicesPage() {
  return (
    <div className="overflow-x-clip">
      <HeroSection />
      <IndustrialAccessories context="equipment" />
      <AgendaSection />
      <ServicesBentoGrid />
      <ServicesQuotation />
      <PricingSection />

      <CTASection />
    </div>
  );
}
