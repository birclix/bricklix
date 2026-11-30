import type { Metadata } from "next";
export const metadata: Metadata = { title: "Image credits", description: "Attribution for illustrative industrial imagery on the Bricklix website." };
const credits = [
  {
    "title": "CNC milling machine.jpg",
    "author": "Impressionmanufacturer",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:CNC_milling_machine.jpg"
  },
  {
    "title": "Industrial manufacturing machine operating in a well organized factory workshop.jpg",
    "author": "Shixart1985 / Nenad Stojković",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Industrial_manufacturing_machine_operating_in_a_well_organized_factory_workshop.jpg"
  },
  {
    "title": "Small CNC Turning Center.jpg",
    "author": "Nathaniel C. Sheetz (Spangineer)",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Small_CNC_Turning_Center.jpg"
  },
  {
    "title": "Coordinate Measuring Machines (5885465714).jpg",
    "author": "Barry Gardner / National Institute of Standards and Technology",
    "license": "US public domain",
    "licenseUrl": "https://www.nist.gov/disclaimer",
    "source": "https://commons.wikimedia.org/wiki/File:Coordinate_Measuring_Machines_(5885465714).jpg"
  },
  {
    "title": "3DprinterPrinting.jpg",
    "author": "NicolasVenturini",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:3DprinterPrinting.jpg"
  },
  {
    "title": "Lathe machinist.jpg",
    "author": "Shadychiri",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Lathe_machinist.jpg"
  },
  {
    "title": "Warehouse and logistics hub.jpg",
    "author": "Naveenp69",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Warehouse_and_logistics_hub.jpg"
  },
  {
    "title": "Loading palletized cargo inside a shipping container.jpg",
    "author": "Goterrestrial",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Loading_palletized_cargo_inside_a_shipping_container.jpg"
  },
  {
    "title": "CNC Mill 1.jpg",
    "author": "Stilfehler",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:CNC_Mill_1.jpg"
  },
  {
    "title": "CNC lathe.webm",
    "author": "Vandurit inserti",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:CNC_lathe.webm"
  }
];
export default function ImageCredits(){return <section className="bg-black text-white min-h-screen px-6 py-28"><div className="max-w-4xl mx-auto"><h1 className="text-4xl md:text-6xl font-light mb-6">Image <span className="text-red-500">credits</span></h1><p className="text-gray-300 mb-10">These illustrative photographs and video depict industrial equipment and environments. They are not representations of Bricklix-owned facilities, delivered installations or endorsed products. Images are displayed with responsive cropping and scaling; background video is muted and looped.</p><ul className="space-y-6">{credits.map(item=><li key={item.title} className="border-b border-white/10 pb-5"><a href={item.source} className="text-white underline underline-offset-4" target="_blank" rel="noreferrer">{item.title}</a><p className="text-gray-400">{item.author} · <a href={item.licenseUrl} target="_blank" rel="noreferrer" className="underline">{item.license}</a></p></li>)}</ul></div></section>}