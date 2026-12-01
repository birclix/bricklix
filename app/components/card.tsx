import { SpotlightCard } from './SpotlightCard';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

// TypeScript interface for card data
interface CardData {
  id: number;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tag: string;
}

// Sample card data
const cardData: CardData[] = [
  {
    id: 1,
    title: "CNC Machining",
    description: "Vertical machining centres, CNC milling machines and precision turning systems for industrial manufacturing.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/CNC_milling_machine.jpg/960px-CNC_milling_machine.jpg",
    imageAlt: "Illustrative industrial equipment photograph",
    tag: "CNC"
  },
  {
    id: 2,
    title: "Precision Metrology",
    description: "Coordinate measuring machines, probing systems and dimensional inspection solutions.",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Coordinate_Measuring_Machines_(5885465714).jpg",
    imageAlt: "Illustrative industrial equipment photograph",
    tag: "CMM"
  },
  {
    id: 3,
    title: "Additive Manufacturing",
    description: "Industrial and professional 3D printers, scanning systems, resins and filaments.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/3DprinterPrinting.jpg/960px-3DprinterPrinting.jpg",
    imageAlt: "Illustrative industrial equipment photograph",
    tag: "3D Printing"
  },
  {
    id: 4,
    title: "Engineering Equipment",
    description: "CNC simulation, machine accessories, coolant and lubrication systems, chip conveyors, extraction, probing and tooling.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Industrial_manufacturing_machine_operating_in_a_well_organized_factory_workshop.jpg/960px-Industrial_manufacturing_machine_operating_in_a_well_organized_factory_workshop.jpg",
    imageAlt: "Illustrative industrial equipment photograph",
    tag: "Industrial Supply"
  }
];

// Card Content Component - Server Component
interface CardContentProps {
  card: CardData;
}

const CardContent = ({ card }: CardContentProps) => (
  <div className="flex flex-col h-full">
    {/* Image Section - Now at top */}
    <div className="w-full mb-6">
      <div className="relative h-48 w-full rounded-lg overflow-hidden border border-stone-700 bg-stone-800">
        <Image
          src={card.image}
          alt={card.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" role="presentation" />
      </div>
    </div>

    {/* Content Section */}
    <div className="flex-1 flex flex-col">
      {/* Tag */}
      <div className="mb-4">
        <span className="inline-block px-3 py-1 text-xs font-medium text-gray-400 bg-stone-900/10 rounded-full border border-stone-400/20">
          {card.tag}
        </span>
      </div>

      {/* Title and Description */}
      <div className="flex-1">
        <h3 className="text-lg font-bold text-white mb-3 group-hover:text-gray-300 transition-colors duration-300">
          {card.title}
        </h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4">
          {card.description}
        </p>
      </div>

      {/* CTA with Arrow Icon */}
      <div className="mt-auto">
        <Link href="/services" className="inline-flex items-center text-gray-400 hover:text-white font-medium text-sm transition-colors duration-200 group focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none rounded" aria-label={`Learn more about ${card.title}`}>
          Learn More
          <ArrowUpRight className="ml-2 w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" aria-hidden="true" />
        </Link>
      </div>
    </div>
  </div>
);

// Main SpotlightCardsSection component - Server Component
const SpotlightCardsSection = () => {
  return (
    <section className="py-16 px-4 bg-black min-h-screen" aria-labelledby="solutions-heading">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <h2 id="solutions-heading" className="text-4xl md:text-5xl font-normal text-white mb-6">
                Our <span className="text-red-700">Solutions</span>
              </h2>
            </div>
            <Link href="/services" className="inline-flex items-center text-gray-50 hover:text-white font-medium text-sm transition-colors duration-200 group focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none rounded" aria-label="Explore all services">
              Explore
              <ArrowUpRight className="ml-2 w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" aria-hidden="true" />
            </Link>
          </div>
          <p className="text-gray-200 font-light text-lg max-w-2xl mx-auto">
            Explore our range of machinery, precision technologies and industrial equipment, sourced to your technical requirements.
          </p>
        </div>

        {/* Cards Grid - 4 in a row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cardData.map((card) => (
            <SpotlightCard
              key={card.id}
              className="h-full"
              spotlightColor="rgba(218, 101, 66, 0.4)"
            >
              <CardContent card={card} />
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SpotlightCardsSection;