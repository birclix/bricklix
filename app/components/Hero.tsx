"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Instagram, Linkedin, Plus } from "lucide-react";

// --- Optimized Profile Avatar Component ---
// Added alt prop, removed inline styles for clarity, improved fallback text handling.
const ProfileAvatar: React.FC<{
  name: string;
  src: string; // Made src required for Image component
  className?: string;
  alt: string; // Added alt text prop
}> = ({
  name,
  src,
  className = "",
  alt,
}) => (
  <div
    // Use standard Tailwind class for border for consistency
    className={`w-8 h-8 rounded-full border-2 border-red-500 overflow-hidden bg-gray-700 flex items-center justify-center text-xs font-semibold ${className}`}
    title={name}
  >
    {/* Use src only, no need for complex ternary logic for simple fallback */}
    {src ? (
      <Image
        src={src}
        alt={alt} // IMPORTANT: Proper, descriptive alt text
        width={32}
        height={32}
        className="w-full h-full object-cover"
        // Avatars are generally non-critical, can use standard loading
      />
    ) : (
      // Improved fallback for better readability
      <span aria-hidden="true">{name.charAt(0)}</span>
    )}
  </div>
);

// --- Main Hero Section Component ---

const OptimizedHero: React.FC = () => {
  const [feedback, setFeedback] = useState<string>("");

  // Simplified and consolidated media state
  const [mediaFailed, setMediaFailed] = useState<boolean>(false);

  const handleAction = (action: string) => {
    setFeedback(`Action triggered: ${action}`);
    setTimeout(() => setFeedback(""), 3000);
  };

  const profiles = [
    { id: 1, name: "Ava", imageUrl: "/15.jpg", alt: "Ava's profile photo" },
    { id: 2, name: "Ben", imageUrl: "/16.jpg", alt: "Ben's profile photo" },
    { id: 3, name: "Mia", imageUrl: "/17.jpg", alt: "Mia's profile photo" },
    { id: 4, name: "Kai", imageUrl: "/18.jpg", alt: "Kai's profile photo" },
    { id: 5, name: "Leo", imageUrl: "/12.jpg", alt: "Leo's profile photo" }, // Changed name for uniqueness
    { id: 6, name: "Sam", imageUrl: "/19.jpg", alt: "Sam's profile photo" }, // Changed name for uniqueness
  ];

  const videoSrc = "https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261202_112805_cab18cbf-7486-4716-a54e-deea804a3dff.mp4";
  const imageFallbackSrc = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Close_up_view_of_industrial_machine_part_with_cooling_system.jpg/960px-Close_up_view_of_industrial_machine_part_with_cooling_system.jpg"; // Use existing optimized image


  return (
    // Accessibility: Main role for the section, using a full-page semantic tag is good
    <section className="relative min-h-screen bg-black text-white overflow-hidden" role="region" aria-label="Industrial Equipment Hero Section">
      
      {/* 1. Video/Image Background Layer (Performance & SEO: Critical) */}
      <div className="absolute inset-0 z-0">
        {!mediaFailed ? (
          // Use <video> for background
          <video poster="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Close_up_view_of_industrial_machine_part_with_cooling_system.jpg/960px-Close_up_view_of_industrial_machine_part_with_cooling_system.jpg"
            className="w-full h-full object-cover opacity-100 pointer-events-none"
            autoPlay
            loop
            muted
            playsInline
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
            preload="metadata"
            // Performance: Use metadata preload to reduce initial load
            // Controls are not needed for a background video
            aria-hidden="true" 
            onError={() => {
              // Failback to Image
              setMediaFailed(true);
            }}
          >
            <source src={videoSrc} type="video/mp4" />
            <source src="https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261202_093518_5b17aafd-6c26-48d1-8555-3e93ed495b7f.mp4" type="video/mp4" />
            <source src="https://upload.wikimedia.org/wikipedia/commons/8/86/CNC_lathe.webm" type="video/webm" />
          </video>
        ) : (
          /* Fallback to a static, optimized image */
          <Image
            src={imageFallbackSrc}
            alt=""
            fill
            className="object-cover opacity-85"
            priority={true}
            sizes="100vw"
            aria-hidden="true"
          />
        )}
        
        {/* Overlay gradient for better text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden="true" role="presentation"></div>
        <div className="absolute inset-x-0 bottom-0 h-32 sm:h-44 pointer-events-none" style={{background:"linear-gradient(to bottom, transparent, rgba(0,0,0,0.48) 48%, #000 100%)"}} aria-hidden="true" />
      </div>

      {/* 2. Main Content Wrapper */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 flex flex-col min-h-screen">
        
        {/* Top Right Header (Moved to a standard header tag) */}
        <header className="flex justify-end mb-12">
          {/* SEO/Accessibility: Use a div or p for this supporting text, NOT a heading */}
          <div className="max-w-xs text-right text-sm font-light leading-snug opacity-80 mt-10" role="doc-subtitle">
            Industrial equipment, technical precision, and a procurement team that delivers.
          </div>
        </header>

        {/* Main Grid Layout (Semantic main tag) */}
        <main className="flex-grow grid grid-cols-1 xl:grid-cols-3 gap-8 items-end">
          
          {/* 3. Left Column: Main Headline and CTA */}
          <div className="xl:col-span-2 min-w-0 flex flex-col justify-end">
            {/* SEO: The most important element, H1, is correctly placed and structured */}
            <h1 className="text-[clamp(2.5rem,10.8vw,3.75rem)] sm:text-7xl lg:text-8xl xl:text-[clamp(6rem,8.5vw,8rem)] font-extrabold leading-none tracking-tight">
              Engineering <br /> what’s next
            </h1>

            {/* Small 'From specification to supply' text */}
            <div className="mt-4 flex items-center text-lg font-light">
              {/* Decorative span, aria-hidden for accessibility */}
              <span className="inline-block border border-red-500 rounded-full h-1 w-1 mr-4" aria-hidden="true" role="presentation"></span>
              <span>From specification to supply</span>
            </div>

            {/* CTA Button and Description */}
            <div className="mt-12 flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-8">
              {/* Accessibility: Ensures Link is a proper button with descriptive text */}
              <Link
                href="/contact"
                onClick={() => handleAction("Request a quotation")}
                className="group relative flex items-center justify-center px-6 py-3 font-semibold text-lg bg-transparent border-2 border-white rounded-xl transition-all duration-300 hover:bg-white hover:text-black shadow-lg focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none"
                aria-label="Request a quotation - Contact us"
              >
                Request a quotation
                <ArrowRight className="ml-3 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              
              <p className="max-w-xs text-sm font-light opacity-80">
                Share your technical requirements and let us source the right equipment.
              </p>
            </div>

            {/* Statistics Boxes */}
            <div className="mt-10 md:mt-20 flex flex-wrap gap-4 md:gap-6" role="list" aria-label="Company statistics">
              {/* 30+ services */}
              <article
                className="w-full sm:w-64 p-6 rounded-2xl border-2 border-red-500/50 backdrop-blur-sm bg-red-900/10 cursor-pointer transition-all duration-300 hover:bg-red-900/30 focus-within:ring-2 focus-within:ring-red-500 focus-within:outline-none"
                role="listitem"
              >
                <Link href="/services" className="block focus:outline-none" onClick={() => handleAction("Explore equipment")} aria-label="Explore equipment">
                  <p className="text-4xl font-bold mb-2" aria-label="CNC">CNC</p>
                  <h2 className="text-sm font-semibold mb-3 opacity-90">
                    Machinery & Equipment
                  </h2>
                  <p className="text-xs font-light opacity-70">
                    Precision machining, metrology and additive manufacturing.
                  </p>
                </Link>
              </article>

              {/* 120+ projects */}
              <article className="w-full sm:w-64 p-6 rounded-2xl border-2 border-white/20 backdrop-blur-sm bg-black/30 cursor-pointer transition-all duration-300 hover:bg-black/50 focus-within:ring-2 focus-within:ring-white focus-within:outline-none" role="listitem">
                <Link href="/portfolio" className="block focus:outline-none" onClick={() => handleAction("Explore industries")} aria-label="Explore industries">
                  <p className="text-4xl font-bold mb-2" aria-label="RFQ">RFQ</p>
                  <h2 className="text-sm font-semibold mb-3 opacity-90">
                    Strategic Procurement
                  </h2>
                  <p className="text-xs font-light opacity-70">
                    For industrial, commercial and public sector requirements.
                  </p>
                </Link>
              </article>
            </div>
          </div>

          {/* 4. Right Column: Automation Card and Socials */}
          <div className="xl:col-span-1 min-w-0 flex flex-col items-center xl:items-end justify-end space-y-6">
            
            {/* Automation Card (Semantic article tag) */}
            <article className="w-full max-w-sm rounded-2xl p-6 bg-black/70 border border-red-500/50 backdrop-blur-md shadow-2xl transition-transform duration-300 hover:scale-[1.02] focus-within:ring-2 focus-within:ring-red-500 focus-within:outline-none" aria-labelledby="automation-card-title">
              <h3 id="automation-card-title" className="sr-only">Engineering support</h3>
              <div className="w-full h-32 rounded-lg mb-4 overflow-hidden bg-gradient-to-br from-red-900 to-rose-900 flex items-center justify-center" aria-hidden="true" role="presentation">
                {/* Animated pulse effect */}
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75" aria-hidden="true"></div>
                  <div className="relative bg-red-600 rounded-full w-20 h-20 flex items-center justify-center">
                    <span className="text-2xl" role="img" aria-label="Engineering technology">🤖</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <h4 className="text-3xl font-extrabold text-red-400">
                  Technical Support
                </h4>
                <Plus className="mx-auto my-3 w-5 h-5 text-red-400" aria-hidden="true" />
                <p className="text-sm font-light opacity-80 mb-4">
                  Equipment selection, installation and training as agreed.
                </p>

                {/* Profile Avatars */}
                <div className="flex justify-center -space-x-2" role="group" aria-label="Equipment categories">{["CNC","CMM","3D"].map((label) => <span key={label} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-black bg-stone-800 text-xs font-bold text-white">{label}</span>)}</div>
              </div>
            </article>

            {/* Social Media Links (Semantic navigation/list) */}
            <nav aria-label="Social media links" className="flex flex-row xl:flex-col pt-4 self-stretch sm:self-auto">
              <ul className="flex flex-row xl:flex-col gap-4">
                {/* LinkedIn */}
                <li>
                  <Link
                    href="https://www.linkedin.com/company/bricklix"
                    aria-label="Follow us on LinkedIn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-14 sm:w-16 h-14 sm:h-16 bg-black/60 border border-white/20 rounded-xl transition-all duration-300 hover:bg-white/10 hover:border-red-500/50 group focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none"
                  >
                    <Linkedin className="w-6 h-6 group-hover:text-blue-400" aria-hidden="true" />
                  </Link>
                </li>

                {/* Instagram */}
                <li>
                  <Link
                    href="https://www.instagram.com/bricklixofficial/"
                    aria-label="Follow us on Instagram"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAction("Navigate toInstagram")}
                    className="flex items-center justify-center w-14 sm:w-16 h-14 sm:h-16 bg-black/60 border border-white/20 rounded-xl transition-all duration-300 hover:bg-white/10 hover:border-red-500/50 group focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none"
                  >
                    <Instagram className="w-6 h-6 group-hover:text-pink-600" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </main>
      </div>

      {/* 5. Live Feedback Box (for demonstrative working state) */}
      <div
        className={`fixed bottom-0 left-1/2 transform -translate-x-1/2 p-3 px-6 bg-red-600 rounded-t-xl text-sm transition-opacity duration-300 z-50 ${
          feedback ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        role="status" // Accessibility: Indicates this is a live region for status updates
        aria-live="polite" // Accessibility: Screen reader will politely announce changes
      >
        {feedback || "Action Feedback"}
      </div>
    </section>
  );
};

export default OptimizedHero;
