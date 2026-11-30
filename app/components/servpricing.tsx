"use client";

import React from "react";
// Removed useState and all click/state logic for 100% performance

// --- Data Structure ---
type TierName = "Equipment Supply" | "Supply & Installation" | "Turnkey Scope";

interface ServiceTier {
  name: TierName;
  tagline: string;
  style: "default" | "gradient";
  // The 'excludedFeatures' list is maintained to derive feature inclusion
  excludedFeatures: string[];
}

// Full list of all potential features (Features will become the rows of the table)
const allFeatures = [
  "Technical specification review",
  "Manufacturer evaluation",
  "Commercial quotation",
  "Delivery coordination",
  "Equipment documentation",
  "Installation coordination",
  "Commissioning support",
  "Operator training",
  "Project-specific technical support",
  "Agreed warranty service coordination",
];

const serviceTiers: ServiceTier[] = [
  // IMPORTANT: Ordered for logical comparison (lowest to highest)
  {
    name: "Equipment Supply",
    tagline: "Equipment sourcing and delivery.",
    style: "default",
    excludedFeatures: [
      "Installation coordination",
      "Commissioning support",
      "Operator training",
      "Project-specific technical support",
      "Agreed warranty service coordination",
    ],
  },
  {
    name: "Supply & Installation",
    tagline: "Equipment supply with agreed implementation support.",
    style: "gradient", // Highlighted style for the middle/recommended tier
    excludedFeatures: [
      "Project-specific technical support",
      "Agreed warranty service coordination",
    ],
  },
  {
    name: "Turnkey Scope",
    tagline: "Project-specific scope and support.",
    style: "default",
    excludedFeatures: [],
  },
];

// --- Sub Component: Check/X Icon ---
// Using static SVG for maximum performance over icon library imports
const Icon: React.FC<{ isIncluded: boolean }> = ({ isIncluded }) => (
  isIncluded ? (
    <svg
      className="w-5 h-5 lg:w-6 lg:h-6 text-red-700 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Included</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
        d="M5 13l4 4L19 7"
      />
    </svg>
  ) : (
    <svg
      className="w-5 h-5 lg:w-6 lg:h-6 text-stone-600 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Not Included</title>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  )
);

// --- Main Component: Static Comparative Pricing Table ---
export default function ComparisonPricingTable() {
  return (
    <section className="relative py-16 px-4 sm:px-6 lg:py-24 lg:px-8 bg-black">
      <div className="max-w-7xl mx-auto relative z-10">
        <h2 className="text-3xl lg:text-5xl font-extrabold text-stone-50 text-center mb-12 lg:mb-16">
          Compare Our <span className="text-red-600">Service Packages</span>
        </h2>

        {/* --- Comparison Table Structure (Semantic and Responsive) --- */}
        {/* On mobile, it will be a simple stack. On desktop, it's a full grid/table. */}
        
        <div className="grid gap-4 md:hidden">
          {serviceTiers.map(tier => <article key={tier.name} className="rounded-2xl border border-stone-800 bg-stone-950 p-5"><h3 className="text-xl font-extrabold text-white">{tier.name}</h3><p className="text-sm text-stone-400 mt-2 mb-4">{tier.tagline}</p><ul className="space-y-3">{allFeatures.map(feature => <li key={feature} className="flex items-center gap-3 text-sm text-stone-300"><span className="shrink-0"><Icon isIncluded={!tier.excludedFeatures.includes(feature)} /></span><span>{feature}</span></li>)}</ul></article>)}
        </div>
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-800 border-collapse">
            
            {/* Table Header (Package Names & Taglines) */}
            <thead className="sticky top-0 bg-black z-20">
              <tr>
                {/* Empty corner for the features column */}
                <th className="w-[30%] lg:w-[40%] px-4 py-4 text-left text-sm font-semibold text-stone-400 uppercase tracking-wider">
                  Features
                </th>

                {/* Package Headers */}
                {serviceTiers.map((tier, index) => (
                  <th
                    key={tier.name}
                    scope="col"
                    className={`
                      w-[20%] px-4 py-4 text-center 
                      transition-all duration-300 rounded-t-lg
                      ${tier.style === 'gradient' 
                        ? 'bg-gradient-to-br from-red-800/80 to-black/80 text-white shadow-2xl shadow-red-900/50' 
                        : 'bg-stone-900 text-stone-300'
                      }
                    `}
                  >
                    <h3 className="text-lg lg:text-xl font-extrabold mb-1">
                      {tier.name}
                    </h3>
                    <p className={`text-xs ${tier.style === 'gradient' ? 'text-red-200' : 'text-stone-500'}`}>
                      {tier.tagline}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            
            {/* Table Body (Feature Rows) */}
            <tbody className="divide-y divide-stone-900">
              {allFeatures.map((feature, featureIndex) => (
                <tr 
                  key={featureIndex} 
                  className={`
                    ${featureIndex % 2 === 0 ? 'bg-stone-950/50' : 'bg-stone-900/50'}
                    hover:bg-stone-800 transition-colors duration-200
                  `}
                >
                  {/* Feature Name (Row Header) */}
                  <th scope="row" className="px-4 py-4 text-left font-medium text-white text-base lg:text-lg">
                    {feature}
                  </th>

                  {/* Inclusion Cells (Package Columns) */}
                  {serviceTiers.map((tier) => {
                    const isIncluded = !tier.excludedFeatures.includes(feature);
                    
                    return (
                      <td 
                        key={`${tier.name}-${feature}`}
                        className="px-4 py-4 text-center align-middle"
                      >
                        <div className="flex justify-center">
                          <Icon isIncluded={isIncluded} />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="text-center mt-12">
            <p className="text-stone-400 text-sm italic">
                Note: The Turnkey Scope tier is highly flexible and includes additional features not listed here.
            </p>
        </div>

      </div>
    </section>
  );
}