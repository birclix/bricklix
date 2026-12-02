// app/portfolio/page.tsx

import type { Metadata } from "next";
import React from 'react';
import PortHero from "../components/porthero";
import AdditiveFlagship from "../components/AdditiveFlagship";
import IndustrialAccessories from "../components/IndustrialAccessories";
import Projects from "../components/projects";


export const metadata: Metadata = {
  title: "Industries",
  description: "Equipment and procurement solutions for industrial manufacturing, institutions, engineering education and commercial requirements.",
  openGraph: {
    title: "Industries | Bricklix",
    description: "Equipment and procurement solutions for industrial manufacturing, institutions, engineering education and commercial requirements.",
    url: "https://www.bricklix.com/portfolio",
  },
};

export default function PortfolioPage() {
    return (
        <>
            <PortHero />
            <AdditiveFlagship />
            <Projects />
            <IndustrialAccessories context="industries" />

        </>
    );
}
