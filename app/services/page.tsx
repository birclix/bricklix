// app/services/page.tsx

import type { Metadata } from "next";
import React from "react";
import HeroSection from "../components/serviceshero";
import AdditiveFlagship from "../components/AdditiveFlagship";
import ProductCatalogue from "../components/ProductCatalogue";
import IndustrialAccessories from "../components/IndustrialAccessories";
import AgendaSection from "../components/circles";
import ServicesBentoGrid from "../components/bento";
import PricingSection from "../components/servpricing";
import ServicesQuotation from "../components/servicesqutation";
import CTASection from "../components/servicesCTA";


export const metadata: Metadata = {
  title: "Equipment",
  description: "Explore Bricklix machinery: CNC and conventional machine tools, metal forming, lasers, CMMs, cutting tools, 3D printers, CNC simulation and industrial accessories.",
  openGraph: {
    title: "Equipment | Bricklix",
    description: "Explore Bricklix machinery: CNC and conventional machine tools, metal forming, lasers, CMMs, cutting tools, 3D printers, CNC simulation and industrial accessories.",
    url: "https://www.bricklix.com/services",
  },
};

export default function servicesPage() {
  return (
    <div className="overflow-x-clip">
      <HeroSection />
      <AdditiveFlagship />
      <ProductCatalogue />
      <AgendaSection />
      <ServicesBentoGrid />
      <ServicesQuotation />

      <CTASection />
      <IndustrialAccessories context="equipment" />
      <PricingSection />
    </div>
  );
}
