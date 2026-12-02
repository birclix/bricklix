'use client';
import { useMemo, useState } from 'react';
import CatalogueProductImage from './CatalogueProductImage';
import Link from 'next/link';
import { ArrowUpRight, Search, CheckCircle2 } from 'lucide-react';

const categories = [
  {
    "id": "additive",
    "title": "Additive manufacturing & 3D printing",
    "description": "Professional filament and resin systems, scanning and post-processing.",
    "items": [
      [
        "FDM / FFF 3D printers",
        "Filament-based prototyping and component fabrication."
      ],
      [
        "Resin 3D printers",
        "Photopolymer printing for detailed components."
      ],
      [
        "Dual-nozzle 3D printers",
        "Multi-material and support-material workflows."
      ],
      [
        "Enclosed 3D printers",
        "Controlled build environments for compatible materials."
      ],
      [
        "Large-format resin printers",
        "Large-volume photopolymer fabrication."
      ],
      [
        "Wash & cure stations",
        "Post-processing for compatible resin prints."
      ],
      [
        "Filaments (1.75 mm)",
        "PLA, ABS and other compatible material options."
      ],
      [
        "Photopolymer resins (405 nm)",
        "Compatible resin printing materials."
      ],
      [
        "3D printer maintenance supplies",
        "Lubricants, thermal grease and build-plate adhesives."
      ]
    ]
  },
  {
    "id": "cnc",
    "title": "CNC machine tools",
    "description": "Precision machining, turning and specialised metalworking systems.",
    "items": [
      [
        "CNC turning centres",
        "Programmable turning of cylindrical and complex components."
      ],
      [
        "CNC machining centres (VMC / HMC)",
        "Vertical and horizontal machining configurations for milling and drilling."
      ],
      [
        "Automatic Swiss-type lathes",
        "Precision machining of small and slender components."
      ],
      [
        "CNC vertical lathes",
        "Turning of large-diameter and heavy workpieces."
      ],
      [
        "Special-purpose machines (SPM)",
        "Application-specific machining systems."
      ],
      [
        "CNC grinding machines",
        "Precision abrasive finishing and dimensional control."
      ],
      [
        "EDM machines",
        "Electrical discharge machining for conductive materials."
      ],
      [
        "Wire-cut EDM machines",
        "Precision contour cutting using a travelling wire electrode."
      ],
      [
        "Broaching machines",
        "Machining internal or external profiles with broaching tools."
      ],
      [
        "Gun drilling machines",
        "Deep-hole drilling applications."
      ],
      [
        "Gear hobbing machines",
        "Gear tooth generation using hobs."
      ],
      [
        "Gear shaping machines",
        "Internal and external gear shaping applications."
      ],
      [
        "Gear shaving machines",
        "Gear tooth finishing."
      ],
      [
        "Gear skiving machines",
        "Specialised gear machining and finishing."
      ]
    ]
  },
  {
    "id": "conventional",
    "title": "Conventional machine tools",
    "description": "Manual and conventional workshop equipment.",
    "items": [
      [
        "Conventional lathes",
        "General-purpose turning and facing."
      ],
      [
        "Conventional milling machines",
        "Manual milling and component machining."
      ],
      [
        "Conventional grinding machines",
        "Surface and component grinding."
      ],
      [
        "Band saw machines",
        "Cutting bars, stock and profiles."
      ],
      [
        "Circular saw machines",
        "Disc-based stock cutting."
      ],
      [
        "Hacksaw machines",
        "Reciprocating metal cutting."
      ],
      [
        "Drilling machines",
        "Workshop drilling and hole preparation."
      ],
      [
        "Tapping machines",
        "Internal thread machining."
      ],
      [
        "Thread rolling machines",
        "Thread formation by material displacement."
      ]
    ]
  },
  {
    "id": "forming",
    "title": "Metal forming & fabrication",
    "description": "Sheet, tube and press-based metalworking equipment.",
    "items": [
      [
        "Shearing machines",
        "Sheet metal cutting and blank preparation."
      ],
      [
        "Rolling machines",
        "Curving and forming metal sheets or plates."
      ],
      [
        "Bending machines",
        "Forming sheet metal to required profiles."
      ],
      [
        "Die spotting presses",
        "Die fitting and contact verification."
      ],
      [
        "Hydraulic presses",
        "Controlled force for forming and assembly."
      ],
      [
        "Mechanical presses",
        "Press-based production and forming."
      ],
      [
        "Tube bending machines",
        "Forming tubes and tubular profiles."
      ]
    ]
  },
  {
    "id": "laser",
    "title": "Laser processing machines",
    "description": "Laser-based fabrication, marking and surface processing.",
    "items": [
      [
        "Laser cutting machines",
        "Precision cutting with laser energy."
      ],
      [
        "Laser marking machines",
        "Permanent product identification and marking."
      ],
      [
        "Laser engraving machines",
        "Surface engraving and pattern generation."
      ],
      [
        "Laser welding machines",
        "Focused thermal joining of compatible materials."
      ],
      [
        "Laser cleaning machines",
        "Laser-based removal of surface contaminants."
      ]
    ]
  },
  {
    "id": "metrology",
    "title": "Metrology & quality control",
    "description": "Dimensional measurement, inspection and materials testing.",
    "items": [
      [
        "Coordinate measuring machines (CMM)",
        "Three-dimensional dimensional inspection."
      ],
      [
        "Portable measuring arms",
        "Flexible contact measurement and inspection."
      ],
      [
        "3D laser scanners",
        "Digitisation and surface measurement."
      ],
      [
        "HyperScan & probe systems",
        "Combined scanning and contact probing configurations."
      ],
      [
        "Structured-light scanners",
        "Optical capture of surface geometry."
      ],
      [
        "Layout CMM machines",
        "Large-component and layout inspection."
      ],
      [
        "Multisensor & optical CMMs",
        "Optical and multisensor measurement."
      ],
      [
        "Laser tracker systems",
        "Large-volume dimensional measurement."
      ],
      [
        "Universal testing machines (UTM)",
        "Mechanical testing under controlled loads."
      ],
      [
        "Wireless handheld 3D scanners",
        "Portable digitisation and reverse engineering."
      ]
    ]
  },
  {
    "id": "tooling",
    "title": "Cutting tools & workholding",
    "description": "Production tooling, holding systems and workshop consumables.",
    "items": [
      [
        "Indexable inserts",
        "Replaceable cutting edges."
      ],
      [
        "Insert holders",
        "Toolholding for indexable inserts."
      ],
      [
        "Drills",
        "Hole-making tools."
      ],
      [
        "End mills",
        "Milling and contouring tools."
      ],
      [
        "Taps",
        "Internal threading tools."
      ],
      [
        "Gear cutting tools",
        "Gear manufacturing tooling."
      ],
      [
        "Special-purpose cutting tools",
        "Application-specific tooling."
      ],
      [
        "Grinding wheels",
        "Abrasive machining and finishing."
      ],
      [
        "Machine tool accessories",
        "Supporting tooling and machine hardware."
      ],
      [
        "Chucks",
        "Workholding and toolholding."
      ],
      [
        "Arbors",
        "Mounting and holding rotary tools."
      ],
      [
        "Gun drills",
        "Deep-hole cutting tools."
      ],
      [
        "Gun reamers",
        "Deep-hole sizing and finishing tools."
      ],
      [
        "Bandsaw blades",
        "Replacement blades for stock cutting."
      ],
      [
        "Carbide rods",
        "Toolmaking blanks and carbide stock."
      ],
      [
        "CBN inserts",
        "Cubic boron nitride cutting inserts."
      ],
      [
        "PCD inserts",
        "Polycrystalline diamond cutting inserts."
      ],
      [
        "Thread rolling dies",
        "Thread-forming dies."
      ],
      [
        "Rack dies",
        "Thread rolling rack tooling."
      ],
      [
        "Rotary burrs",
        "Deburring, shaping and finishing tools."
      ]
    ]
  },
  {
    "id": "training",
    "title": "CNC simulation & technical training",
    "description": "Equipment for engineering laboratories and operator development.",
    "items": [
      [
        "CNC milling simulators",
        "Controller-based milling instruction."
      ],
      [
        "CNC turning simulators",
        "Controller-based lathe operation and programming."
      ],
      [
        "CNC controller training systems",
        "Simulation configurations selected against training objectives."
      ]
    ]
  },
  {
    "id": "accessories",
    "title": "Industrial accessories & auxiliary systems",
    "description": "Complete supporting systems for CNC machines and manufacturing operations.",
    "items": [
      [
        "Coolant tanks & pumps",
        "Coolant storage and circulation."
      ],
      [
        "Machine cleaning guns",
        "Machine-area cleaning and chip removal."
      ],
      [
        "Internal chip flushing",
        "Internal machining-area chip removal."
      ],
      [
        "Chip conveyors",
        "Collection and transport of machining chips."
      ],
      [
        "Machine enclosures",
        "Machining-area containment."
      ],
      [
        "Machine guards",
        "Machine access protection."
      ],
      [
        "Mist collectors",
        "Coolant and oil mist capture."
      ],
      [
        "Dust extractors",
        "Application-specific dust extraction."
      ],
      [
        "Lubrication systems",
        "Machine component lubrication."
      ],
      [
        "Heat exchangers",
        "Heat transfer and thermal management."
      ],
      [
        "Spindle coolers",
        "Spindle temperature management."
      ],
      [
        "CNC transformers",
        "Machine electrical supply matching."
      ],
      [
        "Leveling kits",
        "Machine leveling and installation."
      ],
      [
        "Probing systems",
        "Workpiece measurement and setup."
      ],
      [
        "Tooling",
        "Cutting tools, holders and accessories."
      ],
      [
        "Operating & maintenance manuals",
        "Machine-specific technical documentation."
      ]
    ]
  }
];
const total = categories.reduce((sum, category) => sum + category.items.length, 0);
export default function ProductCatalogue() {
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories.filter(category => active === 'all' || category.id === active).map(category => ({
      ...category, items: category.items.filter(([name, detail]) => !term || (category.title + ' ' + name + ' ' + detail).toLowerCase().includes(term))
    })).filter(category => category.items.length > 0);
  }, [active, query]);
  const visible = filtered.reduce((sum, category) => sum + category.items.length, 0);
  return (
    <section id="product-catalogue" aria-labelledby="product-catalogue-title" className="scroll-mt-24 bg-black text-white px-5 sm:px-8 lg:px-12 py-20 md:py-24">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 lg:items-end mb-10">
          <div>
            <p className="flex items-center gap-3 text-red-400 text-xs uppercase tracking-widest font-semibold mb-5"><span className="w-2 h-2 rounded-full bg-red-500" aria-hidden="true" /> EQUIPMENT PORTFOLIO</p>
            <h2 id="product-catalogue-title" className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight">Our <span className="text-red-500 font-normal">Products.</span></h2>
          </div>
          <p className="text-stone-300 text-base md:text-lg leading-relaxed">Explore our industrial equipment and sourcing portfolio, from precision machine tools and metrology to additive manufacturing, tooling and auxiliary systems.</p>
        </div>
        <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-4 sm:p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
            <label className="flex items-center gap-3 flex-1 rounded-xl border border-stone-700 bg-black px-4 py-3 focus-within:border-red-500">
              <Search className="w-5 h-5 text-stone-400 shrink-0" aria-hidden="true" />
              <span className="sr-only">Search products</span>
              <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search machines, tools or equipment..." className="min-w-0 w-full bg-transparent text-white outline-none placeholder:text-stone-500" />
            </label>
            <p role="status" className="text-sm text-stone-300 tabular-nums">{visible} of {total} product types</p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Product category filters">
            {[{id:'all',title:'All products'},...categories].map(category => <button type="button" key={category.id} aria-pressed={active === category.id} onClick={() => setActive(category.id)} className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400 ${active === category.id ? 'border-red-500 bg-red-600 text-white' : 'border-stone-700 bg-black text-stone-300 hover:border-red-500 hover:text-white'}`}>{category.title}</button>)}
          </div>
        </div>
        {filtered.length === 0 && <div className="border border-stone-800 rounded-2xl p-8 text-center text-stone-300">No matching products. <button className="text-red-400 underline" onClick={() => {setActive('all');setQuery('');}}>Clear filters</button></div>}
        <div className="space-y-10">
          {filtered.map(category => (
            <article key={category.id} id={`products-${category.id}`} className="scroll-mt-24 border border-stone-700 rounded-2xl overflow-hidden bg-stone-900/50">
              <header className="p-5 sm:p-7 border-b border-stone-800 bg-stone-900">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl sm:text-2xl font-semibold text-white">{category.title}</h3>
                  <span className="shrink-0 text-xs sm:text-sm text-red-400">{category.items.length} types</span>
                </div>
                <p className="mt-2 text-sm sm:text-base text-stone-400">{category.description}</p>
                {category.id === "additive" && <Link href="/additive-manufacturing" className="inline-flex items-center gap-2 text-sm text-red-400 font-semibold mt-4">Explore flagship printers and services <ArrowUpRight className="w-4 h-4"/></Link>}
              </header>
              <ul className="grid grid-cols-2 xl:grid-cols-6 gap-px bg-stone-800">
                {category.items.map(([name, detail], index) => { const count = category.items.length; const remaining = count % 3; const lastRow = remaining > 0 && index >= count - remaining; const desktopSpan = lastRow ? (remaining === 1 ? "xl:col-span-6" : "xl:col-span-3") : "xl:col-span-2"; const tabletSpan = count % 2 === 1 && index === count - 1 ? "md:col-span-2" : "md:col-span-1"; return <li key={name} className={`group flex flex-col bg-black/80 min-w-0 col-span-2 ${tabletSpan} ${desktopSpan}`}>
                  <CatalogueProductImage name={name} />
                  <div className="p-5 sm:p-6 flex items-start gap-3 flex-1">
                    <CheckCircle2 className="w-5 h-5 text-red-400 mt-0.5 shrink-0" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-white text-base">{name}</h4>
                      <p className="mt-1 text-sm text-stone-300 leading-relaxed">{detail}</p>
                      <Link href="/contact" className="inline-flex mt-4 items-center gap-2 text-xs font-semibold text-red-400 hover:text-white">Request quote <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" /></Link>
                    </div>
                  </div>
                </li>; })}
              </ul>
              <div className="px-5 sm:px-7 py-4 flex justify-end border-t border-stone-800">
                <Link href="/contact" className="inline-flex items-center gap-2 text-sm font-semibold text-red-400 hover:text-white transition-colors">Request a quotation <ArrowUpRight className="w-4 h-4" aria-hidden="true" /></Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-sm text-stone-400 leading-relaxed">Products are supplied or sourced on request. Availability, manufacturer, model, technical compliance, configuration, accessories, delivery and warranty are confirmed in each quotation. Product images and schematics are illustrative references, not confirmations of the supplied model or available stock. No claim of exclusive distributorship is made.</p>
      </div>
    </section>
  );
}
