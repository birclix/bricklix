// app/team/page.tsx

import type { Metadata } from "next";
import React from "react";
import TeamHeroSection from "../components/teamhero";
import ProfilesSection from "../components/profiles";
import TeamIntroSection from "../components/teams";


export const metadata: Metadata = {
  title: "About Us",
  description: "Meet the leadership of Bricklix (Pvt.) Ltd., a Pakistan-based industrial machinery and engineering procurement company.",
  openGraph: {
    title: "About Us | Bricklix",
    description: "Meet the leadership of Bricklix (Pvt.) Ltd., a Pakistan-based industrial machinery and engineering procurement company.",
    url: "https://www.bricklix.com/team",
  },
};

export default function TeamPage() {
  return (
    <>
      <TeamHeroSection />

      <ProfilesSection />
      <TeamIntroSection />
    </>
  );
}
