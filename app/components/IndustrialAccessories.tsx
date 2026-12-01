import Link from 'next/link';
import { Droplets, Shield, Thermometer, Settings, ArrowUpRight, CheckCircle2 } from 'lucide-react';

const groups = [
  {
    number: '01',
    title: 'Coolant & chip management',
    icon: Droplets,
    items: [
      { name: 'Coolant tanks & pumps', detail: 'Coolant storage, circulation and delivery to the machining zone.' },
      { name: 'Machine cleaning guns', detail: 'Cleaning and chip removal around the machine work area.' },
      { name: 'Internal chip flushing', detail: 'Flush chips from the internal machining area.' },
      { name: 'Chip conveyors', detail: 'Collect and transport machining chips for removal.' },
    ],
  },
  {
    number: '02',
    title: 'Safety & environmental control',
    icon: Shield,
    items: [
      { name: 'Machine enclosures', detail: 'Contain coolant splash and machining debris.' },
      { name: 'Machine guards', detail: 'Protect access to moving parts and machining areas.' },
      { name: 'Mist collectors', detail: 'Capture airborne coolant and oil mist.' },
      { name: 'Dust extractors', detail: 'Extract process dust using application-appropriate equipment.' },
    ],
  },
  {
    number: '03',
    title: 'Lubrication & temperature control',
    icon: Thermometer,
    items: [
      { name: 'Lubrication systems', detail: 'Supply lubricant to designated machine components.' },
      { name: 'Heat exchangers', detail: 'Manage heat transfer in compatible machine systems.' },
      { name: 'Spindle coolers', detail: 'Support spindle temperature control during operation.' },
    ],
  },
  {
    number: '04',
    title: 'Electrical, installation & precision',
    icon: Settings,
    items: [
      { name: 'CNC transformers', detail: 'Match electrical supply to machine requirements.' },
      { name: 'Leveling kits', detail: 'Support machine alignment and leveling during installation.' },
      { name: 'Probing systems', detail: 'Workpiece measurement, setting and inspection options.' },
      { name: 'Tooling', detail: 'Application-specific cutting tools, holders and related accessories.' },
      { name: 'Operating & maintenance manuals', detail: 'Machine-specific operating and maintenance documentation.' },
    ],
  },
] as const;

export default function IndustrialAccessories({ context = 'equipment' }: { context?: 'equipment' | 'industries' }) {
  return (
    <section id="cnc-accessories" aria-labelledby="accessories-heading" className="relative isolate scroll-mt-24 overflow-hidden bg-black text-white py-20 md:py-24 px-5 sm:px-8 lg:px-12">
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none bg-gradient-to-b from-black via-stone-900/60 to-black" />
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end mb-12">
          <div>
            <div className="flex items-center gap-3 text-xs sm:text-sm font-medium tracking-widest uppercase text-red-400 mb-5">
              <span className="w-2 h-2 rounded-full bg-red-500" aria-hidden="true" />
              {context === 'industries' ? 'Supporting industrial operations' : 'CNC auxiliary equipment'}
            </div>
            <h2 id="accessories-heading" className="text-4xl sm:text-5xl lg:text-6xl font-light leading-tight tracking-tight">
              Industrial <span className="text-red-500 font-normal">Accessories.</span>
            </h2>
          </div>
          <p className="text-stone-300 text-base md:text-lg leading-relaxed max-w-xl">
            {context === 'industries'
              ? 'From machine cooling and chip removal to operator protection and precision measurement, we supply supporting systems for production floors, engineering workshops and institutional facilities.'
              : 'Explore our complete range of CNC milling and turning accessories, auxiliary systems, tooling and machine support equipment.'}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {groups.map(group => (
            <article key={group.number} className="flex flex-col rounded-2xl border border-stone-700 bg-stone-900/70 overflow-hidden">
              <div className="flex items-start gap-4 p-6 border-b border-stone-700">
                <div className="shrink-0 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-400">
                  <group.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-medium tracking-widest text-red-400">SYSTEM {group.number}</span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-semibold leading-tight text-white">{group.title}</h3>
                </div>
              </div>
              <ul className="flex-1 divide-y divide-stone-800 px-6">
                {group.items.map(item => (
                  <li key={item.name} className="flex items-start gap-3 py-4">
                    <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0 text-red-400" aria-hidden="true" />
                    <div className="min-w-0">
                      <h4 className="font-semibold text-white text-base sm:text-lg">{item.name}</h4>
                      <p className="mt-1 text-sm text-stone-300 leading-relaxed">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-9 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between border-t border-stone-800 pt-8">
          <p className="text-sm text-stone-400 max-w-2xl">Equipment configurations, specifications, compatibility and supply inclusions are confirmed in the quotation.</p>
          <Link href="/contact" className="shrink-0 inline-flex items-center justify-center gap-3 rounded-full bg-red-600 hover:bg-red-700 px-6 py-3 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-400">
            Request a quotation <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
