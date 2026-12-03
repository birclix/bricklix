import type { Metadata } from "next";
import Hero from "./components/Hero";
import AdditiveFlagship from "./components/AdditiveFlagship";
import ProcurementSequence from "./components/ProcurementSequence";
import SpotlightCardsSection from "./components/card";
import TiltedCardsSection from "./components/herocards";
import LogoLoopSection from "./components/logoloop";
// import ThreeCardsSection from "./components/whitebgcards";
import CTASection from "./components/Scale";
import TestimonialsSection from "./components/testimonial";
import FAQsSection from "./components/Faqs";
import TextLoop from "./components/textloop";
import BPOCTA from "./components/bpoCta";

export const metadata: Metadata = {
  title: "Home",
  description: "Industrial machinery, precision metrology, additive manufacturing and strategic procurement in Pakistan.",
  openGraph: {
    title: "Bricklix | Industrial Equipment & Engineering Procurement",
    description: "Industrial machinery and engineering procurement for public and private sector requirements.",
    url: "https://www.bricklix.com",
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <AdditiveFlagship />
      <ProcurementSequence />
      <SpotlightCardsSection />
      <BPOCTA />
      <LogoLoopSection />
      <TiltedCardsSection />
      <CTASection />
      <TestimonialsSection />
      <FAQsSection />
      <TextLoop texts={['Precision Machining Coordinate Metrology Additive Manufacturing Technical Sourcing Global Procurement Industrial Equipment Installation Operator Training']} />
    </>
  );
}
