'use client';
import { useState } from 'react';
const media: Record<string, { illustration: string; image?: string; source?: string; credit?: string }> = {
  "CNC turning centres": {
    "illustration": "/catalogue-illustrations/cnc-turning-centres.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "CNC machining centres (VMC / HMC)": {
    "illustration": "/catalogue-illustrations/cnc-machining-centres-vmc-hmc.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-1.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Automatic Swiss-type lathes": {
    "illustration": "/catalogue-illustrations/automatic-swiss-type-lathes.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/JSL-32AB.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "CNC vertical lathes": {
    "illustration": "/catalogue-illustrations/cnc-vertical-lathes.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/asdasdas.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Special-purpose machines (SPM)": {
    "illustration": "/catalogue-illustrations/special-purpose-machines-spm.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/spm.jpeg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "CNC grinding machines": {
    "illustration": "/catalogue-illustrations/cnc-grinding-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/Untitled-2.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "EDM machines": {
    "illustration": "/catalogue-illustrations/edm-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/CNC-EDM-EB1000R.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Wire-cut EDM machines": {
    "illustration": "/catalogue-illustrations/wire-cut-edm-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Wi-L400S-.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Broaching machines": {
    "illustration": "/catalogue-illustrations/broaching-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/broaching-machine-1.png",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Gun drilling machines": {
    "illustration": "/catalogue-illustrations/gun-drilling-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gun-drill.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Gear hobbing machines": {
    "illustration": "/catalogue-illustrations/gear-hobbing-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gear-cutting-1.jpg",
    "source": "https://dts.com.pk/cnc-machines/",
    "credit": "DTS"
  },
  "Gear shaping machines": {
    "illustration": "/catalogue-illustrations/gear-shaping-machines.svg",
    "image": "https://i.machineryhost.com/eb1e78328c46506b46a4ac4a1e378b91/a5b0338d77b28bfa12eab700ebe25098/large-used-tos-oha-12-a-auto-cycle-high-speed-gear-shaper-machine.jpg",
    "source": "https://www.libertymachines.in/",
    "credit": "Liberty Metal & Machines"
  },
  "Gear shaving machines": {
    "illustration": "/catalogue-illustrations/gear-shaving-machines.svg"
  },
  "Gear skiving machines": {
    "illustration": "/catalogue-illustrations/gear-skiving-machines.svg"
  },
  "Conventional lathes": {
    "illustration": "/catalogue-illustrations/conventional-lathes.svg"
  },
  "Conventional milling machines": {
    "illustration": "/catalogue-illustrations/conventional-milling-machines.svg",
    "image": "https://cdn0.grizzly.com/pics/jpeg2000/g/g9901-bf07f1ace89116935406d26723f3e925.jpg",
    "source": "https://www.grizzly.com/products/grizzly-9-x-42-vertical-mill-w-power-feed/g9901",
    "credit": "Grizzly Industrial"
  },
  "Conventional grinding machines": {
    "illustration": "/catalogue-illustrations/conventional-grinding-machines.svg"
  },
  "Band saw machines": {
    "illustration": "/catalogue-illustrations/band-saw-machines.svg"
  },
  "Circular saw machines": {
    "illustration": "/catalogue-illustrations/circular-saw-machines.svg"
  },
  "Hacksaw machines": {
    "illustration": "/catalogue-illustrations/hacksaw-machines.svg"
  },
  "Drilling machines": {
    "illustration": "/catalogue-illustrations/drilling-machines.svg",
    "image": "https://i.ebayimg.com/images/g/s1AAAOSw0tBlapt~/s-l1200.jpg",
    "source": "https://www.ebay.com/itm/334890941945",
    "credit": "KAKA listing"
  },
  "Tapping machines": {
    "illustration": "/catalogue-illustrations/tapping-machines.svg"
  },
  "Thread rolling machines": {
    "illustration": "/catalogue-illustrations/thread-rolling-machines.svg"
  },
  "Shearing machines": {
    "illustration": "/catalogue-illustrations/shearing-machines.svg"
  },
  "Rolling machines": {
    "illustration": "/catalogue-illustrations/rolling-machines.svg"
  },
  "Bending machines": {
    "illustration": "/catalogue-illustrations/bending-machines.svg"
  },
  "Die spotting presses": {
    "illustration": "/catalogue-illustrations/die-spotting-presses.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/die.jpg",
    "source": "https://dts.com.pk/metal-forming-machines/",
    "credit": "DTS"
  },
  "Hydraulic presses": {
    "illustration": "/catalogue-illustrations/hydraulic-presses.svg",
    "image": "https://image.made-in-china.com/2f0j00QpuoNmtcEwry/Hydraulic-Deep-Drawing-Machine-Sheet-Metal-Forging-Stamping-and-Stretching-Hydraulic-Press-Machine.jpg",
    "source": "https://hycules.en.made-in-china.com/",
    "credit": "Hycules"
  },
  "Mechanical presses": {
    "illustration": "/catalogue-illustrations/mechanical-presses.svg",
    "image": "https://image.made-in-china.com/2f0j00NoHUgZrKAicb/25ton-Small-Straight-Side-Single-Mechanical-Power-Press-for-Machine-Part-Metal-Stamping.webp",
    "source": "https://aoxuancnc.en.made-in-china.com/",
    "credit": "Aoxuan CNC"
  },
  "Tube bending machines": {
    "illustration": "/catalogue-illustrations/tube-bending-machines.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/8.png",
    "source": "https://dts.com.pk/metal-forming-machines/",
    "credit": "DTS"
  },
  "Laser cutting machines": {
    "illustration": "/catalogue-illustrations/laser-cutting-machines.svg"
  },
  "Laser marking machines": {
    "illustration": "/catalogue-illustrations/laser-marking-machines.svg"
  },
  "Laser engraving machines": {
    "illustration": "/catalogue-illustrations/laser-engraving-machines.svg"
  },
  "Laser welding machines": {
    "illustration": "/catalogue-illustrations/laser-welding-machines.svg",
    "image": "https://image.made-in-china.com/2f0j00WoVcwQStLsqj/Hgtech-High-Quality-Portable-Handheld-Laser-Welding-Machine-1000W-1500W-2000W-3-in-1-Fiber-Laser-Cleaning-Welding-Cutting-Machine-Price.webp",
    "source": "https://hgtech-factory.en.made-in-china.com/",
    "credit": "HGTECH"
  },
  "Laser cleaning machines": {
    "illustration": "/catalogue-illustrations/laser-cleaning-machines.svg"
  },
  "Coordinate measuring machines (CMM)": {
    "illustration": "/catalogue-illustrations/coordinate-measuring-machines-cmm.svg",
    "image": "https://cn.pmt3d.com/wp-content/uploads/2025/07/%E6%B4%BE%E5%A7%86%E7%89%B9%E4%B8%89%E5%9D%90%E6%A0%87%E5%85%A8%E7%B3%BB%E5%88%97%E4%BA%A7%E5%93%81-1752803193.webp",
    "source": "https://cn.pmt3d.com/utilizing-coordinate-measuring-machines-in-reverse-engineering/",
    "credit": "PMT"
  },
  "Portable measuring arms": {
    "illustration": "/catalogue-illustrations/portable-measuring-arms.svg"
  },
  "3D laser scanners": {
    "illustration": "/catalogue-illustrations/3d-laser-scanners.svg"
  },
  "HyperScan & probe systems": {
    "illustration": "/catalogue-illustrations/hyperscan-probe-systems.svg"
  },
  "Structured-light scanners": {
    "illustration": "/catalogue-illustrations/structured-light-scanners.svg"
  },
  "Layout CMM machines": {
    "illustration": "/catalogue-illustrations/layout-cmm-machines.svg"
  },
  "Multisensor & optical CMMs": {
    "illustration": "/catalogue-illustrations/multisensor-optical-cmms.svg"
  },
  "Laser tracker systems": {
    "illustration": "/catalogue-illustrations/laser-tracker-systems.svg"
  },
  "Universal testing machines (UTM)": {
    "illustration": "/catalogue-illustrations/universal-testing-machines-utm.svg"
  },
  "Wireless handheld 3D scanners": {
    "illustration": "/catalogue-illustrations/wireless-handheld-3d-scanners.svg"
  },
  "Indexable inserts": {
    "illustration": "/catalogue-illustrations/indexable-inserts.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-16.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Insert holders": {
    "illustration": "/catalogue-illustrations/insert-holders.svg"
  },
  "Drills": {
    "illustration": "/catalogue-illustrations/drills.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-13.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "End mills": {
    "illustration": "/catalogue-illustrations/end-mills.svg"
  },
  "Taps": {
    "illustration": "/catalogue-illustrations/taps.svg"
  },
  "Gear cutting tools": {
    "illustration": "/catalogue-illustrations/gear-cutting-tools.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gear-2.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Special-purpose cutting tools": {
    "illustration": "/catalogue-illustrations/special-purpose-cutting-tools.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-18.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Grinding wheels": {
    "illustration": "/catalogue-illustrations/grinding-wheels.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gf.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Machine tool accessories": {
    "illustration": "/catalogue-illustrations/machine-tool-accessories.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-17.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Chucks": {
    "illustration": "/catalogue-illustrations/chucks.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/chucks-Arb.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Arbors": {
    "illustration": "/catalogue-illustrations/arbors.svg"
  },
  "Gun drills": {
    "illustration": "/catalogue-illustrations/gun-drills.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gundrill-gunreamer-2.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Gun reamers": {
    "illustration": "/catalogue-illustrations/gun-reamers.svg"
  },
  "Bandsaw blades": {
    "illustration": "/catalogue-illustrations/bandsaw-blades.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-11.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Carbide rods": {
    "illustration": "/catalogue-illustrations/carbide-rods.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/Carbide-Rods.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "CBN inserts": {
    "illustration": "/catalogue-illustrations/cbn-inserts.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/CBN-PCD-inserts.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "PCD inserts": {
    "illustration": "/catalogue-illustrations/pcd-inserts.svg"
  },
  "Thread rolling dies": {
    "illustration": "/catalogue-illustrations/thread-rolling-dies.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/thread.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Rack dies": {
    "illustration": "/catalogue-illustrations/rack-dies.svg"
  },
  "Rotary burrs": {
    "illustration": "/catalogue-illustrations/rotary-burrs.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/rotary.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "FDM / FFF 3D printers": {
    "illustration": "/catalogue-illustrations/fdm-fff-3d-printers.svg"
  },
  "Resin 3D printers": {
    "illustration": "/catalogue-illustrations/resin-3d-printers.svg"
  },
  "Dual-nozzle 3D printers": {
    "illustration": "/catalogue-illustrations/dual-nozzle-3d-printers.svg"
  },
  "Enclosed 3D printers": {
    "illustration": "/catalogue-illustrations/enclosed-3d-printers.svg"
  },
  "Large-format resin printers": {
    "illustration": "/catalogue-illustrations/large-format-resin-printers.svg",
    "image": "https://jp.elegoo.com/cdn/shop/files/JPT2_MPV3_2kg.jpg?v=1780024543",
    "source": "https://jp.elegoo.com/products/jupiter-2-complete-bundle-mercury-plus-v3-0-resin",
    "credit": "ELEGOO"
  },
  "Wash & cure stations": {
    "illustration": "/catalogue-illustrations/wash-cure-stations.svg"
  },
  "Filaments (1.75 mm)": {
    "illustration": "/catalogue-illustrations/filaments-1-75-mm.svg"
  },
  "Photopolymer resins (405 nm)": {
    "illustration": "/catalogue-illustrations/photopolymer-resins-405-nm.svg"
  },
  "3D printer maintenance supplies": {
    "illustration": "/catalogue-illustrations/3d-printer-maintenance-supplies.svg"
  },
  "CNC milling simulators": {
    "illustration": "/catalogue-illustrations/cnc-milling-simulators.svg"
  },
  "CNC turning simulators": {
    "illustration": "/catalogue-illustrations/cnc-turning-simulators.svg"
  },
  "CNC controller training systems": {
    "illustration": "/catalogue-illustrations/cnc-controller-training-systems.svg"
  },
  "Coolant tanks & pumps": {
    "illustration": "/catalogue-illustrations/coolant-tanks-pumps.svg",
    "image": "https://www.haascnc.com/content/dam/haascnc/pdp_feed/options/100GAL.jpg",
    "source": "https://www.haascnc.com/productivity/chip-and-coolant-management/100gal.html",
    "credit": "Haas Automation"
  },
  "Machine cleaning guns": {
    "illustration": "/catalogue-illustrations/machine-cleaning-guns.svg"
  },
  "Internal chip flushing": {
    "illustration": "/catalogue-illustrations/internal-chip-flushing.svg",
    "image": "https://generalplatform.blob.core.windows.net/wwwmidaco-corpcom/subcategory-images/aea0a732-3f11-4305-b75e-8e082fa31f07.jpg",
    "source": "https://www.midaco-corp.com/sc.76/cnc-chip-washdown-system/",
    "credit": "MIDACO"
  },
  "Chip conveyors": {
    "illustration": "/catalogue-illustrations/chip-conveyors.svg",
    "image": "https://www.jorgensenconveyors.com/wp-content/uploads/2021/04/Fully-Integrated-Conveyor-Filtration.jpg",
    "source": "https://www.jorgensenconveyors.com/product/integrated-conveyor-filtration-solutions/",
    "credit": "Jorgensen"
  },
  "Machine enclosures": {
    "illustration": "/catalogue-illustrations/machine-enclosures.svg"
  },
  "Machine guards": {
    "illustration": "/catalogue-illustrations/machine-guards.svg"
  },
  "Mist collectors": {
    "illustration": "/catalogue-illustrations/mist-collectors.svg"
  },
  "Dust extractors": {
    "illustration": "/catalogue-illustrations/dust-extractors.svg"
  },
  "Lubrication systems": {
    "illustration": "/catalogue-illustrations/lubrication-systems.svg"
  },
  "Heat exchangers": {
    "illustration": "/catalogue-illustrations/heat-exchangers.svg"
  },
  "Spindle coolers": {
    "illustration": "/catalogue-illustrations/spindle-coolers.svg"
  },
  "CNC transformers": {
    "illustration": "/catalogue-illustrations/cnc-transformers.svg"
  },
  "Leveling kits": {
    "illustration": "/catalogue-illustrations/leveling-kits.svg"
  },
  "Probing systems": {
    "illustration": "/catalogue-illustrations/probing-systems.svg"
  },
  "Tooling": {
    "illustration": "/catalogue-illustrations/tooling.svg"
  },
  "Operating & maintenance manuals": {
    "illustration": "/catalogue-illustrations/operating-maintenance-manuals.svg"
  }
};
export default function CatalogueProductImage({ name }: { name: string }) {
  const item = media[name];
  const [failed, setFailed] = useState(false);
  if (!item) return null;
  const showPhoto = Boolean(item.image && !failed);
  return (
    <figure className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 border-b border-stone-800">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={showPhoto ? item.image : item.illustration} alt={showPhoto ? name + ' — illustrative equipment photograph' : name + ' — illustrative schematic'} loading="lazy" decoding="async" width={640} height={400} className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.035] ${showPhoto ? 'object-contain p-3' : 'object-cover'}`} onError={() => setFailed(true)} />
      {showPhoto && item.source ? <a href={item.source} target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-1 text-[10px] text-white hover:underline">Reference: {item.credit}</a> : <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white">Illustration</span>}
    </figure>
  );
}
