'use client'
import Link from 'next/link';
import React, { useState } from 'react';
import { 
  Headphones, UserCheck, TrendingUp, Database, 
  Home, HeartPulse, ShoppingCart, Landmark, 
  FileText, Server, ArrowUpRight, CheckCircle2 
} from 'lucide-react';

interface ServiceItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  features: string[];
}

export default function BpoServices() {
  const [activeHover, setActiveHover] = useState<string | null>(null);

  const services: ServiceItem[] = [
    {
      id: 'customer-support',
      title: 'Equipment sourcing',
      icon: <Headphones className="w-6 h-6 text-indigo-400" />,
      description: 'Machinery selection aligned with your technical specifications.',
    features: ["CNC machining","CMM systems","3D printers","Engineering equipment"]
    },
    {
      id: 'virtual-assistants',
      title: 'Technical review',
      icon: <UserCheck className="w-6 h-6 text-purple-400" />,
      description: 'Assess configurations and requirements against the intended application.',
    features: ["Capacity","Accuracy","Controllers","Options"]
    },
    {
      id: 'sales-lead-gen',
      title: 'Supplier evaluation',
      icon: <TrendingUp className="w-6 h-6 text-pink-400" />,
      description: 'Compare technical and commercial proposals.',
    features: ["Manufacturer options","Scope comparison","Documentation","Delivery terms"]
    },
    {
      id: 'back-office',
      title: 'Tender support',
      icon: <Database className="w-6 h-6 text-blue-400" />,
      description: 'Specification-led procurement for institutions.',
    features: ["Compliance review","RFQ preparation","Technical comparison","Commercial offer"]
    },
    {
      id: 'real-estate',
      title: 'Import coordination',
      icon: <Home className="w-6 h-6 text-emerald-400" />,
      description: 'Coordinate equipment sourcing and delivery.',
    features: ["Supplier coordination","Shipping","Logistics","Delivery location"]
    },
    {
      id: 'healthcare',
      title: 'Installation',
      icon: <HeartPulse className="w-6 h-6 text-rose-400" />,
      description: 'Arrange agreed installation and commissioning.',
    features: ["Site readiness","Installation scope","Commissioning","Acceptance"]
    },
    {
      id: 'ecommerce',
      title: 'Training',
      icon: <ShoppingCart className="w-6 h-6 text-amber-400" />,
      description: 'Arrange operator training according to the agreed scope.',
    features: ["Operation","Safety","Maintenance basics","Training schedule"]
    },
    {
      id: 'finance-admin',
      title: 'Commercial coordination',
      icon: <Landmark className="w-6 h-6 text-cyan-400" />,
      description: 'Clearly defined equipment quotation terms.',
    features: ["Pricing","Payment terms","Delivery","Warranty"]
    },
    {
      id: 'tax-filing',
      title: 'Accessories & materials',
      icon: <FileText className="w-6 h-6 text-violet-400" />,
      description: 'Supply compatible CNC auxiliary systems, tooling, machine accessories and consumables.',
    features: ["Coolant, lubrication & chip flushing","Chip conveyors, mist collectors & dust extractors","Enclosures, guards & cooling systems","Transformers, leveling kits, probing, tooling & manuals"]
    },
    {
      id: 'it-bpo',
      title: 'After-sales support',
      icon: <Server className="w-6 h-6 text-teal-400" />,
      description: 'Coordinate manufacturer and contract-specific support.',
    features: ["Warranty","Service requests","Spare parts","Technical assistance"]
    }
  ];

  return (
    <section className="relative min-h-screen bg-black text-slate-100 py-24 px-6 overflow-hidden font-sans">
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-indigo-500/10 text-red-400 border border-red-500/20 mb-6 backdrop-blur-sm">
            ⚡ Flagship Solution
          </span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent mb-6">
            Industrial Procurement Services
          </h2>
          <p className="text-lg md:text-xl text-slate-400 leading-relaxed">
            A specification-led sourcing approach—<span className="text-white font-medium">from technical evaluation</span> to equipment delivery and implementation support.
          </p>
        </div>

        {/* Services Bento-Style Interactive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const isHovered = activeHover === service.id;
            return (
              <div
                key={service.id}
                className="group relative rounded-3xl border border-slate-800/80 bg-black-500/40 backdrop-blur-md p-8 transition-all duration-300 ease-out hover:border-red-700 hover:bg-red-900/80 hover:shadow-2xl hover:shadow-red-500/5 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
                onMouseEnter={() => setActiveHover(service.id)}
                onMouseLeave={() => setActiveHover(null)}
              >
                {/* Micro Gradient Reveal Layer */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div>
                  {/* Icon & Action Trigger Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 group-hover:border-slate-700 transition-colors shadow-inner">
                      {service.icon}
                    </div>
                    <div className="text-slate-600 group-hover:text-slate-300 transition-colors duration-300">
                      <ArrowUpRight className="w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-100 mb-3 group-hover:text-white transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6">
                    {service.description}
                  </p>
                </div>

                {/* Sub-features pills list */}
                <div className="border-t border-slate-800/60 pt-4 mt-auto">
                  <ul className="grid grid-cols-2 gap-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 shrink-0 transition-colors" />
                        <span className="truncate">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Global CTA Banner */}
        <div className="mt-16 rounded-3xl p-8 md:p-12 bg-gradient-to-r from-red-950/40 via-amber-950/20 to-amber-900/40 border border-indigo-500/20 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h4 className="text-xl md:text-2xl font-bold text-white mb-2">Ready to source your next machine?</h4>
            <p className="text-slate-400 max-w-xl text-sm md:text-base">Share your technical requirements and we will assess suitable sourcing options.</p>
          </div>
          
          <Link href="/contact" passHref>
  <button className="px-8 py-4 bg-white text-slate-950 rounded-2xl font-bold shadow-lg hover:bg-slate-100 hover:shadow-xl hover:shadow-indigo-500/10 active:scale-[0.98] transition-all whitespace-nowrap">
    Request a Quote
  </button>
</Link>
        </div>

      </div>
    </section>
  );
}
