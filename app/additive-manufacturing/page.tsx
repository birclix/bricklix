import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers3 } from 'lucide-react';

export const metadata: Metadata = {title:'Additive Manufacturing & 3D Printing',description:'Bricklix flagship additive manufacturing division: professional FDM and resin 3D printers, scanning, prototyping, materials, installation and training in Pakistan.',alternates:{canonical:'https://www.bricklix.com/additive-manufacturing'},openGraph:{title:'Additive Manufacturing | Bricklix',description:'From 3D printing systems to complete additive workflows.',url:'https://www.bricklix.com/additive-manufacturing'}};
const products = [
  [
    "Bambu Lab X2D Combo",
    "Dual-nozzle FDM",
    "256 × 256 × 260 mm (main nozzle)",
    "Dual-nozzle extrusion; 65°C active chamber; AMS 2 Pro",
    "https://img-artline.ams3.cdn.digitaloceanspaces.com/images/products/55267/gallery/535257/1400_gallery_1776793157889227_0.webp"
  ],
  [
    "Bambu Lab H2S AMS Combo",
    "Large-format FDM",
    "340 × 320 × 340 mm",
    "Enclosed single-nozzle platform; AMS 2 Pro",
    "https://images.prom.ua/6828232464_w640_h640_3d-printer-bambu-lab.jpg"
  ],
  [
    "Bambu Lab P2S Combo",
    "Professional FDM",
    "Enclosed FDM platform",
    "Automatic material system; 5-inch touchscreen; quick-change nozzle",
    "https://cdn.x-kom.pl/i/setup/images/prod/big/product-large%2C%2C2025/11/pr_2025_11_26_14_17_0_14_00.jpg"
  ],
  [
    "Creality K2 Pro Combo",
    "Multi-colour FDM",
    "Active chamber heating up to 60°C",
    "CFS material feeding; enclosed construction; multi-colour printing",
    "https://www.crealityofficial.co.uk/files/webmenu/20250820/Creality-official-3d-printer-online-store-K2_Pro_Combo_3D_Printer-on-sale1.jpg"
  ],
  [
    "Creality K1C",
    "Carbon-fibre-capable FDM",
    "220 × 220 × 250 mm",
    "Enclosed CoreXY; compatible reinforced filaments",
    "https://3dprintersuperstore.com.au/cdn/shop/files/k1c-right_760x.png?v=1714812698"
  ],
  [
    "Phrozen Sonic Mega 8K S",
    "Large-format LCD resin",
    "330 × 185 × 300 mm",
    "15-inch 8K LCD; 43 μm XY resolution; 405 nm",
    "https://eu.phrozen3d.com/cdn/shop/products/SonicMega8KS_1400x1600_1_03859aca-2744-4efd-9d81-41c6d7ccca36.png?v=1698289697&width=1400"
  ],
  [
    "Bambu Lab H3C",
    "New-generation FFF — sourcing inquiry",
    "330 × 320 × 325 mm",
    "Swaptek tool changer; 350°C nozzle; 65°C chamber",
    "https://storage.ghost.io/c/8d/d9/8dd9f85b-21c3-4782-bba8-8778cd8f2f93/content/images/size/w1200/2026/10/BBL-H3C-001-2.jpg"
  ],
  [
    "Bambu Lab P3C Combo",
    "New-generation FFF — sourcing inquiry",
    "256 × 256 × 260 mm",
    "Seven-slot tool changer; AMS 3P; five standard PrintTools",
    "https://storage.ghost.io/c/8d/d9/8dd9f85b-21c3-4782-bba8-8778cd8f2f93/content/images/size/w1200/2026/11/P3C-001.jpg"
  ],
  [
    "Creality CR-Scan RaptorX",
    "Wireless hybrid 3D scanner",
    "Blue laser & near-infrared scanning",
    "Wireless data transfer; handheld geometry capture",
    "https://www.crealityofficial.co.uk/files/goods/20241016/Creality-official-3d-printer-store-cr-scan-raptorx-3d-scanner-on-sale930.jpg"
  ],
  [
    "Anycubic Wash & Cure 3 Plus",
    "Resin post-processing",
    "7.6 L washing-basket capacity",
    "12 L washing bucket; integrated UV curing",
    "https://store.anycubic.com/cdn/shop/files/Wash_Cure3Plus_4.jpg?v=1740043788&width=1000"
  ]
];
const services = [["Equipment selection & supply","Evaluate print technology, material compatibility, build volume and operating requirements."],["Rapid prototyping","Request functional samples, concept models and iterative engineering prototypes from your CAD files."],["Low-volume additive production","Request small batches of suitable polymer parts, fixtures, jigs and tooling aids."],["3D scanning & reverse engineering","Request geometry capture, mesh preparation and CAD reconstruction to an agreed scope."],["Design for additive manufacturing","Review orientation, supports, materials and design changes for printability."],["Installation & operator training","Arrange commissioning, calibration, slicing workflow guidance and operator training."],["Resin post-processing","Coordinate washing, curing, support removal and appropriate finishing."],["Maintenance & consumables","Source compatible nozzles, plates, parts and materials; coordinate warranty support."]];
const sectors = [["Industrial manufacturing","Jigs, fixtures, prototypes and non-critical replacement parts"],["Universities & technical institutes","Practical engineering, design and fabrication laboratories"],["Research & development","Iterative prototypes, test pieces and proof-of-concept models"],["Architecture & product design","Scale models, visual prototypes and design validation"],["Public institutions","Specification-led equipment procurement and lab implementation"],["Commercial engineering","Small-batch fabrication and project-specific polymer components"]];
function ProductCards({items,columns=3}:{items:string[][];columns?:number}) {
 return <div className={`grid sm:grid-cols-2 gap-4 ${columns===3?'lg:grid-cols-3':'lg:grid-cols-2'}`}>{items.map(([name,type,primary,detail,image])=><article key={name} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-stone-950">
   <div className="h-64 sm:h-72 bg-white overflow-hidden">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={image} alt={name} loading="lazy" decoding="async" width={720} height={720} className="w-full h-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"/>
   </div>
   <div className="flex flex-col flex-1 p-6"><p className="text-xs uppercase tracking-widest text-red-400 mb-2">{type}</p><h3 className="text-xl font-bold text-white mb-4">{name}</h3><p className="flex items-start gap-2 text-sm text-white mb-3"><CheckCircle2 className="h-4 w-4 mt-0.5 text-red-400 shrink-0"/>{primary}</p><p className="text-sm leading-relaxed text-stone-300 mb-6">{detail}</p><Link href="/contact" className="mt-auto inline-flex items-center gap-2 font-semibold text-sm text-red-400 hover:text-white">Request quotation <ArrowUpRight className="h-4 w-4" aria-hidden="true"/></Link></div>
 </article>)}</div>;
}
export default function AdditiveManufacturingPage(){
 return <main className="bg-black text-white overflow-x-clip">
 <section className="relative min-h-[580px] lg:min-h-[680px] isolate overflow-hidden flex items-center">
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img src="https://kartmaster.ru/upload/iblock/f7f/y6824oqd18qkpqdlbx0sunkcbn8uvp2r.jpg" alt="Bambu Lab X2D printing a multi-material model" fetchPriority="high" className="absolute inset-0 -z-20 w-full h-full object-cover object-center sm:object-right"/>
  <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/25"/>
  <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20"><div className="max-w-3xl"><p className="text-xs sm:text-sm tracking-[.22em] uppercase font-semibold text-red-400 mb-6">BRICKLIX / FLAGSHIP DIVISION</p><h1 className="text-5xl sm:text-6xl lg:text-8xl font-extrabold leading-[1.02] tracking-tight">Additive <span className="text-red-500">manufacturing.</span></h1><p className="mt-6 text-xl sm:text-2xl text-white font-light">From digital design to physical production.</p><p className="mt-5 max-w-xl text-stone-200 leading-relaxed">Professional 3D printers, scanning systems, materials and project-based additive manufacturing solutions for engineering, education and industry in Pakistan.</p><div className="flex flex-wrap gap-3 mt-8"><Link href="#featured-printers" className="rounded-full bg-red-600 hover:bg-red-700 px-6 py-3 font-semibold inline-flex items-center gap-3">Explore printers <ArrowRight className="w-4 h-4"/></Link><Link href="#additive-services" className="rounded-full border border-white/50 bg-black/30 hover:bg-white hover:text-black px-6 py-3 font-semibold transition-colors">Explore services</Link></div></div></div>
 </section>
 <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
 <section id="featured-printers" className="scroll-mt-24 py-20 md:py-24"><p className="text-red-400 text-xs tracking-widest uppercase mb-4">Professional printing systems</p><h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight mb-5">Featured <span className="text-red-500">3D printers.</span></h2><p className="text-stone-300 max-w-3xl leading-relaxed mb-10">Our selected FDM and resin portfolio covers multi-material printing, large-format production, functional prototypes and high-detail photopolymer models. Configurations and availability are confirmed by quotation.</p><ProductCards items={products.slice(0,6)}/></section>
 <section className="border-t border-white/10 py-16"><p className="text-red-400 text-xs uppercase tracking-widest mb-4">New-generation sourcing</p><h2 className="text-3xl sm:text-5xl font-light tracking-tight mb-5">Advanced tool-changing systems.</h2><p className="text-stone-300 mb-8 max-w-2xl">Explore recently introduced H3C and P3C platforms for advanced multi-material workflows. Sourcing inquiries are subject to regional availability and configuration.</p><ProductCards items={products.slice(6,8)} columns={2}/></section>
 <section className="border-t border-white/10 py-16"><p className="text-red-400 text-xs uppercase tracking-widest mb-4">Complete digital-to-physical workflow</p><h2 className="text-3xl sm:text-5xl font-light tracking-tight mb-8">Scanning &amp; post-processing.</h2><ProductCards items={products.slice(8)} columns={2}/></section>
 <section id="additive-services" className="scroll-mt-24 border-t border-white/10 py-20"><p className="text-red-400 text-xs tracking-widest uppercase mb-4">Project-based solutions</p><h2 className="text-4xl sm:text-6xl font-light tracking-tight mb-5">Beyond the <span className="text-red-500">printer.</span></h2><p className="text-stone-300 max-w-2xl mb-10">Discuss your CAD files, application, quantities, material, tolerance and finish. Our team assesses the appropriate equipment and project delivery arrangements before confirming the scope.</p><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{services.map(([title,detail],i)=><article key={title} className="p-6 rounded-2xl border border-white/10 bg-stone-950 flex flex-col"><span className="text-red-400 text-xs tracking-widest mb-6">0{i+1} /</span><h3 className="font-bold text-xl mb-3">{title}</h3><p className="text-stone-300 leading-relaxed text-sm mb-6">{detail}</p><Link href="/contact" className="mt-auto text-red-400 hover:text-white text-sm font-semibold">Discuss project ↗</Link></article>)}</div></section>
 <section className="border-t border-white/10 py-16"><h2 className="text-3xl sm:text-5xl font-light tracking-tight mb-8">Materials &amp; consumables.</h2><div className="grid md:grid-cols-3 gap-4">{[["FDM filaments","1.75 mm PLA, ABS, PETG and compatible engineering materials, including reinforced and flexible options on request."],["LCD printing resins","405 nm photopolymer resins in compatible general-purpose and application-specific formulations."],["Accessories & maintenance","Compatible nozzles, build plates, filament drying and feeding accessories, grease, lubricant and build-plate adhesives."]].map(([title,detail])=><article key={title} className="p-6 border border-white/10 bg-stone-950 rounded-2xl"><Layers3 className="w-7 h-7 text-red-400 mb-4"/><h3 className="text-xl font-bold mb-3">{title}</h3><p className="text-sm text-stone-300 leading-relaxed">{detail}</p></article>)}</div></section>
 <section className="border-t border-white/10 py-16"><p className="text-red-400 text-xs uppercase tracking-widest mb-4">Industries we serve</p><h2 className="text-3xl sm:text-5xl font-light mb-8">Engineered for real applications.</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{sectors.map(([title,detail])=><article key={title} className="p-6 rounded-xl border border-white/10"><h3 className="font-semibold mb-2">{title}</h3><p className="text-sm text-stone-300">{detail}</p></article>)}</div></section>
 <section className="my-12 md:my-20 p-8 lg:p-14 rounded-3xl border border-red-900/60 bg-gradient-to-br from-red-950/70 via-stone-950 to-black"><h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-5">Build your next project with Bricklix.</h2><p className="text-stone-300 max-w-2xl mb-7">Request a machine quotation or discuss your additive manufacturing project. Equipment availability, materials, technical requirements, delivery, warranty and service scope are confirmed in writing.</p><Link href="/contact" className="inline-flex items-center gap-3 rounded-full bg-red-600 hover:bg-red-700 px-6 py-3 font-semibold">Talk to our team <ArrowRight className="w-5 h-5"/></Link></section>
 </div></main>;
}
