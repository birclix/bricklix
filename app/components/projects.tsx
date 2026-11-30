import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, Factory, Building2, GraduationCap, FlaskConical, Settings, ScanLine, Layers3, ClipboardList, Truck, Wrench } from 'lucide-react';

const sectors = [
  {
    id: 'manufacturing', number: '01', title: 'Industrial manufacturing', eyebrow: 'PRODUCTION & QUALITY CONTROL', icon: Factory, diagram: 'machining',
    description: 'Equip production floors with machinery that meets the required machining capacity, dimensional accuracy and operational workflow. We assess equipment configurations against the parts, materials and processes involved.',
    applications: ['Component machining and fabrication', 'Repeatable production and tooling', 'Dimensional inspection of manufactured parts'],
    equipment: ['Vertical machining centres', 'CNC turning centres', 'Coordinate measuring machines', 'Tooling and chip-handling accessories'],
  },
  {
    id: 'institutions', number: '02', title: 'Public sector & institutions', eyebrow: 'SPECIFICATION-LED PROCUREMENT', icon: Building2, diagram: 'specification',
    description: 'Support institutional equipment procurement through a structured review of technical specifications and commercial requirements, from initial RFQ to the agreed supply and implementation scope.',
    applications: ['Tender-based equipment acquisition', 'Technical compliance and configuration review', 'Workshop and laboratory equipment supply'],
    equipment: ['Project-specific industrial machinery', 'Precision inspection equipment', 'CNC simulation systems', 'Engineering and commercial supplies'],
  },
  {
    id: 'education', number: '03', title: 'Technical education & training', eyebrow: 'ENGINEERING WORKSHOPS & LABS', icon: GraduationCap, diagram: 'training',
    description: 'Help technical institutes and engineering departments establish practical learning environments, with equipment selected for the curriculum, available workshop space and required operator capabilities.',
    applications: ['Hands-on CNC machining instruction', 'Controller programming and simulation', 'Additive manufacturing and design exercises'],
    equipment: ['CNC training and simulation systems', 'FDM and resin 3D printers', 'Scanning and measurement equipment', 'Workshop tools and consumables'],
  },
  {
    id: 'research', number: '04', title: 'Research & product development', eyebrow: 'PROTOTYPING & VALIDATION', icon: FlaskConical, diagram: 'prototype',
    description: 'Support engineering teams and research environments through equipment for developing, producing and evaluating prototypes. Selection is based on the intended geometry, material, accuracy and workflow.',
    applications: ['Rapid prototyping and iterative design', 'Reverse engineering and digitisation', 'Dimensional verification and material trials'],
    equipment: ['Professional 3D printers', '3D scanners', 'CMM and inspection systems', 'Resins, filaments and post-processing equipment'],
  },
  {
    id: 'commercial', number: '05', title: 'Commercial & engineering enterprises', eyebrow: 'PROJECT-SPECIFIC EQUIPMENT', icon: Settings, diagram: 'engineering',
    description: 'Source equipment and supporting accessories for engineering businesses, fabrication workshops and commercial projects with specific technical or operational requirements.',
    applications: ['Workshop setup and equipment replacement', 'Specialised fabrication and engineering tasks', 'Equipment, accessories and consumables sourcing'],
    equipment: ['Machining and workshop equipment', 'Industrial accessories and tooling', 'Extraction and chip conveyors', 'Project-specific engineering supplies'],
  },
] as const;

const capabilities = [
  { title: 'Precision machining', icon: Settings, summary: 'Material removal, turning, milling and component production.', tags: ['CNC milling', 'CNC turning', 'Controllers & tooling'] },
  { title: 'Dimensional metrology', icon: ScanLine, summary: 'Measurement, inspection and verification against dimensional requirements.', tags: ['CMM systems', 'Probing options', '3D scanning'] },
  { title: 'Additive manufacturing', icon: Layers3, summary: 'Prototyping, model production and iterative engineering development.', tags: ['FDM & resin', 'Post-processing', 'Materials'] },
];

const delivery = [
  { icon: ClipboardList, title: 'Understand the requirement', text: 'Review application, technical specifications, quantities and commercial conditions.' },
  { icon: ScanLine, title: 'Evaluate the configuration', text: 'Assess suitable equipment, manufacturer options and technical compliance.' },
  { icon: Truck, title: 'Coordinate supply', text: 'Define the quotation, delivery arrangements and required documentation.' },
  { icon: Wrench, title: 'Support implementation', text: 'Coordinate installation, commissioning, training and warranty support when included in the agreed scope.' },
];

// Purpose-built schematic illustrations, not photographs of supplied machines.
function TechnicalDrawing({ kind, label }: { kind: string; label: string }) {
  const common = { fill: 'none', stroke: '#a8a29e', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 440 260" role="img" aria-label={label} className="w-full h-full max-h-[270px]">
      <defs>
        <pattern id={'grid-' + kind} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#ffffff" strokeOpacity=".055" /></pattern>
        <linearGradient id={'metal-' + kind} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3e3d3b"/><stop offset="1" stopColor="#171717"/></linearGradient>
      </defs>
      <rect x="12" y="12" width="416" height="236" rx="8" fill={'url(#grid-' + kind + ')'} />
      <g {...common}>
        {kind === 'machining' && <>
          <path d="M88 196V46H310V196M88 196H310L346 219H122Z" fill={'url(#metal-' + kind + ')'} />
          <rect x="104" y="62" width="190" height="118" rx="3" fill="#0b0b0b"/>
          <path d="M119 158H279V176H119ZM133 164H265M133 170H265"/>
          <path d="M179 63H220V116H179ZM192 116H207V140H192Z" fill="#55524f"/>
          <path d="M198 140V153" stroke="#ef4444" strokeWidth="3"/>
          <path d="M161 149H237V157H161Z" fill="#68635f"/>
          <rect x="318" y="70" width="33" height="65" rx="3" fill="#292524"/>
          <rect x="323" y="76" width="23" height="19" fill="#4b5563"/>
          <path d="M324 105H344M324 113H344M324 121H344"/>
          <path d="M65 196V46M59 46H71M59 196H71" stroke="#ef4444" strokeDasharray="4 4"/>
        </>}
        {kind === 'specification' && <>
          <rect x="89" y="42" width="124" height="178" rx="5" fill={'url(#metal-' + kind + ')'} />
          <path d="M108 67H192M108 80H166M108 106H190M108 132H190M108 158H190M108 184H190" strokeOpacity=".8"/>
          <rect x="236" y="64" width="112" height="154" rx="5" fill="#1c1917"/>
          <path d="M251 86H330M251 114H330M251 142H330M251 170H330M251 198H330"/>
          {[98,126,154,182].map(y=><path key={y} d={'M258 '+y+'l5 5 9 -10'} stroke="#ef4444" strokeWidth="2.5"/>)}
          <path d="M287 100H331M287 128H331M287 156H331M287 184H331" strokeOpacity=".65"/>
          <path d="M219 130H230" stroke="#ef4444" strokeWidth="2"/>
        </>}
        {kind === 'training' && <>
          <rect x="70" y="45" width="240" height="150" rx="6" fill={'url(#metal-' + kind + ')'} />
          <rect x="84" y="59" width="212" height="117" rx="2" fill="#0a0a0a"/>
          <path d="M100 149L143 105H188L222 79H278" stroke="#ef4444" strokeWidth="2.6"/>
          <path d="M102 75V157H279M123 75V157M145 75V157M167 75V157M189 75V157M211 75V157M233 75V157M255 75V157" strokeOpacity=".2"/>
          <path d="M110 215H270M168 195V215M212 195V215"/>
          <rect x="322" y="84" width="50" height="100" rx="4" fill="#292524"/>
          <rect x="330" y="92" width="34" height="22" fill="#57534e"/>
          {[124,136,148,160].map(y=><path key={y} d={'M330 '+y+'H364'} />)}
          <circle cx="347" cy="174" r="4" fill="#ef4444" stroke="none"/>
        </>}
        {kind === 'prototype' && <>
          <path d="M84 210V48H354V210Z" fill={'url(#metal-' + kind + ')'} />
          <path d="M102 196V64H336V196Z" fill="#0a0a0a"/>
          <path d="M114 78H324M150 78V100M292 78V100M150 100H292" />
          <rect x="206" y="93" width="34" height="38" rx="2" fill="#57534e"/>
          <path d="M218 131L223 144L228 131" fill="#ef4444" stroke="#ef4444"/>
          <path d="M123 187H314V195H123Z" fill="#57534e"/>
          <path d="M168 187V164L188 144H257L274 164V187ZM168 174H274M178 154H265M168 181H274" stroke="#ef4444"/>
          <circle cx="320" cy="55" r="3" fill="#ef4444" stroke="none"/>
        </>}
        {kind === 'engineering' && <>
          <path d="M78 187H362V207H78Z" fill={'url(#metal-' + kind + ')'} />
          <path d="M92 207V229M348 207V229M105 184V92H147V184M133 92V62H299V92H274V184" />
          <path d="M175 92H270V119H175ZM201 119H245V156H201Z" fill="#34312e"/>
          <path d="M212 156V173M234 156V173" stroke="#ef4444" strokeWidth="2"/>
          <rect x="155" y="174" width="134" height="12" fill="#55524f"/>
          <path d="M299 92L332 77V160L299 175ZM308 102L324 94V118L308 125Z" fill="#292524"/>
          <path d="M98 65H132M98 58V72M132 58V72" stroke="#ef4444"/>
        </>}
      </g>
      <g fill="#ef4444" opacity=".8"><circle cx="29" cy="29" r="3"/><circle cx="411" cy="231" r="3"/></g>
      <path d="M25 237H92M348 23H415" stroke="#ef4444" strokeOpacity=".6"/>
    </svg>
  );
}

export default function IndustriesContent() {
  return (
    <div className="bg-black text-white">
      <section aria-labelledby="industry-intro" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28">
        <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-red-400 mb-6"><span className="h-2 w-2 bg-red-500 rounded-full"/>Our sector focus</div>
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-20 items-end">
          <h2 id="industry-intro" className="text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.04] tracking-tight">Different industries.<br/><span className="text-stone-400">Distinct requirements.</span></h2>
          <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-xl">We approach equipment procurement through the application, not simply a product catalogue. Whether the objective is production, inspection, practical training or prototyping, the equipment specification should reflect the environment in which it will operate.</p>
        </div>
        <nav aria-label="Explore industry sectors" className="mt-12 grid sm:grid-cols-2 lg:grid-cols-5 border-y border-white/15 divide-y sm:divide-y-0 lg:divide-x divide-white/10">
          {sectors.map(({id,number,title})=><a key={id} href={'#'+id} className="group flex flex-col justify-between gap-4 px-4 py-6 hover:bg-white/5 transition-colors focus-visible:outline focus-visible:outline-red-500"><span className="text-red-400 text-xs tracking-widest">{number} /</span><span className="font-semibold leading-snug flex items-end justify-between gap-2">{title}<ArrowDown aria-hidden="true" className="shrink-0 w-4 h-4 text-stone-500 group-hover:text-red-400 group-hover:translate-y-1 transition-all"/></span></a>)}
        </nav>
      </section>

      <section aria-label="Industry applications" className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        {sectors.map((sector)=><article key={sector.id} id={sector.id} className="scroll-mt-28 grid lg:grid-cols-[1fr_1.2fr] gap-8 lg:gap-16 border-t border-white/15 py-12 md:py-16">
          <div className="relative min-h-[270px] rounded-2xl border border-white/10 bg-gradient-to-br from-stone-900 via-neutral-950 to-black overflow-hidden flex flex-col justify-between p-5 sm:p-7">
            <div className="flex justify-between items-center gap-3"><span className="text-xs tracking-[0.16em] text-stone-400">APPLICATION / {sector.number}</span><sector.icon aria-hidden="true" className="w-6 h-6 text-red-400"/></div>
            <TechnicalDrawing kind={sector.diagram} label={sector.title + ' — illustrative technical schematic'}/>
            <div className="flex items-center justify-between text-[10px] sm:text-xs text-stone-500 tracking-widest uppercase"><span>Illustrative schematic</span><span className="text-red-400">BRICKLIX / {sector.number}</span></div>
          </div>
          <div className="flex flex-col justify-center">
            <div className="text-xs font-semibold tracking-[0.16em] text-red-400 mb-3">{sector.eyebrow}</div>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-5">{sector.title}</h3>
            <p className="text-stone-300 leading-relaxed mb-7">{sector.description}</p>
            <div className="grid sm:grid-cols-2 gap-6 border-t border-white/10 pt-6">
              <div><h4 className="font-semibold text-sm text-white mb-4">Typical applications</h4><ul className="space-y-3 text-sm text-stone-400">{sector.applications.map(item=><li key={item} className="flex gap-2 items-start"><CheckCircle2 aria-hidden="true" className="w-4 h-4 text-red-400 shrink-0 mt-0.5"/>{item}</li>)}</ul></div>
              <div><h4 className="font-semibold text-sm text-white mb-4">Relevant equipment</h4><ul className="space-y-3 text-sm text-stone-400">{sector.equipment.map(item=><li key={item} className="flex gap-2 items-start"><span className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0 mt-1.5" aria-hidden="true"/>{item}</li>)}</ul></div>
            </div>
            <Link href="/contact" className="group inline-flex items-center gap-3 mt-8 self-start text-sm font-semibold text-white border-b border-red-500/70 pb-2 hover:text-red-400 transition-colors">Discuss your requirements <ArrowUpRight aria-hidden="true" className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"/></Link>
          </div>
        </article>)}
      </section>

      <section aria-labelledby="technology-heading" className="border-y border-white/10 bg-stone-950">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-24">
          <p className="text-xs font-semibold tracking-[0.2em] text-red-400 uppercase mb-5">Cross-industry capabilities</p>
          <h2 id="technology-heading" className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-5">Technology that connects sectors.</h2>
          <p className="text-stone-300 max-w-2xl leading-relaxed mb-12">The same equipment families can serve different objectives across manufacturing, institutional procurement, engineering education and research. Configuration and scope depend on the application.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {capabilities.map(({title,icon:Icon,summary,tags})=><article key={title} className="rounded-2xl border border-white/10 bg-black p-5 lg:p-7 min-w-0 hover:border-red-500/40 transition-colors flex flex-col"><Icon aria-hidden="true" className="w-9 h-9 text-red-400 mb-8"/><h3 className="text-xl lg:text-2xl font-bold tracking-tight mb-3 break-words">{title}</h3><p className="text-stone-400 text-sm leading-relaxed mb-6">{summary}</p><div className="flex flex-wrap gap-2 mt-auto">{tags.map(tag=><span key={tag} className="text-xs border border-white/10 rounded-full px-3 py-1.5 text-stone-300">{tag}</span>)}</div></article>)}
          </div>
          <Link href="/services" className="mt-10 inline-flex items-center gap-3 font-semibold text-sm hover:text-red-400 transition-colors">Explore equipment <ArrowRight aria-hidden="true" className="w-4 h-4"/></Link>
        </div>
      </section>

      <section aria-labelledby="delivery-heading" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28">
        <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-12 lg:gap-24">
          <div><p className="text-xs font-semibold tracking-[0.2em] text-red-400 uppercase mb-5">Our procurement approach</p><h2 id="delivery-heading" className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">From specification<br/>to supply.</h2><p className="text-stone-400 leading-relaxed max-w-md">A structured approach to technical evaluation, equipment sourcing and commercial coordination. Final equipment, delivery and implementation terms are confirmed in the quotation.</p><Link href="/bpo" className="mt-8 inline-flex gap-3 items-center text-sm font-semibold hover:text-red-400 transition-colors">Explore procurement <ArrowRight aria-hidden="true" className="w-4 h-4"/></Link></div>
          <ol className="border-t border-white/15">{delivery.map(({icon:Icon,title,text},i)=><li key={title} className="grid grid-cols-[2rem_1fr_2rem] gap-4 sm:gap-6 py-6 border-b border-white/15 items-start"><span className="text-red-400 text-xs mt-1">{String(i+1).padStart(2,'0')}</span><div><h3 className="font-bold text-lg sm:text-xl mb-2">{title}</h3><p className="text-stone-400 text-sm leading-relaxed">{text}</p></div><Icon aria-hidden="true" className="w-6 h-6 text-stone-500"/></li>)}</ol>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 md:pb-28" aria-labelledby="industries-cta">
        <div className="relative overflow-hidden rounded-3xl border border-red-900/50 bg-gradient-to-br from-red-950/60 via-stone-950 to-black p-8 sm:p-12 lg:p-16">
          <div className="relative grid lg:grid-cols-[1.3fr_.7fr] items-end gap-8"><div><p className="text-xs font-semibold tracking-[0.18em] text-red-400 uppercase mb-5">Start with your requirements</p><h2 id="industries-cta" className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">Let’s equip your<br/>next project.</h2></div><div><p className="text-stone-300 leading-relaxed mb-7">Share your technical specification, intended use, quantities and required delivery location. Our team can assess suitable sourcing options.</p><Link href="/contact" className="inline-flex gap-4 items-center bg-red-700 hover:bg-red-600 text-white font-semibold rounded-full px-6 py-3 transition-colors">Request a quotation <ArrowRight aria-hidden="true" className="w-5 h-5"/></Link></div></div>
        </div>
      </section>
    </div>
  );
}
