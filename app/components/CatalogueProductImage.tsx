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
    "illustration": "/catalogue-illustrations/gear-shaving-machines.svg",
    "image": "https://cdn.emag.com/fileadmin/_processed_/c/d/csm_J045_RASO400_ff53377771.jpg",
    "source": "https://www.emag.com/products-services/machines/gear-cutting-machines/shaving-machines/raso-400/",
    "credit": "www.emag.com"
  },
  "Gear skiving machines": {
    "illustration": "/catalogue-illustrations/gear-skiving-machines.svg",
    "image": "https://i.machineryhost.com/335f5352088d7d9bf74191e006d8e24c/a5f7246a6729bab727afb0ebb210efde/original-yunil-neops-200.png",
    "source": "https://www.rikienterprises.com/en/listings/6039800-yunil-neops-200",
    "credit": "www.rikienterprises.com"
  },
  "Conventional lathes": {
    "illustration": "/catalogue-illustrations/conventional-lathes.svg",
    "image": "https://www.cormak.pl/31484-medium_default/conventional-universal-lathe-cormak-460x1500.jpg",
    "source": "https://www.cormak.pl/gb/511-conventional-lathes",
    "credit": "www.cormak.pl"
  },
  "Conventional milling machines": {
    "illustration": "/catalogue-illustrations/conventional-milling-machines.svg",
    "image": "https://www.colchester.co.uk/media/oi1ltpfy/cmtsproductwebassetsbridgeportseries1kneemill800_800px.png",
    "source": "https://www.colchester.co.uk/products/bridgeport/bridgeport-series-1-knee-mill/",
    "credit": "www.colchester.co.uk"
  },
  "Conventional grinding machines": {
    "illustration": "/catalogue-illustrations/conventional-grinding-machines.svg",
    "image": "https://www.fortunepacific.net/u_file/2202/products/20/9cd415de2b.webp",
    "source": "https://www.fortunepacific.net/sg2550f-ah-ahr-ahd-saddle-moving-surface-grinder-p00220p1.html",
    "credit": "www.fortunepacific.net"
  },
  "Band saw machines": {
    "illustration": "/catalogue-illustrations/band-saw-machines.svg",
    "image": "https://www.bandsaw.com.tw/images/184755/0/800",
    "source": "https://www.bandsaw.com.tw/h-400",
    "credit": "www.bandsaw.com.tw"
  },
  "Circular saw machines": {
    "illustration": "/catalogue-illustrations/circular-saw-machines.svg",
    "image": "https://cdn11.bigcommerce.com/s-4s9liwcv/images/stencil/original/products/100227/831143/BA9-1002535-baileigh-CS-350EU-manual-circular-cold-saw-pic1__36205.1685984430.jpg?c=2&imbypass=on",
    "source": "https://www.penntoolco.com/baileigh-cs-350eu-manual-circular-cold-saw-14-blade-ba9-1002535/",
    "credit": "www.penntoolco.com"
  },
  "Hacksaw machines": {
    "illustration": "/catalogue-illustrations/hacksaw-machines.svg",
    "image": "https://www.ajax-mach.co.uk/wp-content/uploads/2020/02/AJph200_big.png",
    "source": "https://www.ajax-mach.co.uk/sawing-machines/power-hacksaws/",
    "credit": "www.ajax-mach.co.uk"
  },
  "Drilling machines": {
    "illustration": "/catalogue-illustrations/drilling-machines.svg",
    "image": "https://content.sgs-engineering.com/upload/images/original/10016243-SIP-Workshop%20Tools-Woodworking%20%26%20Metalworking%20-%20Hero%207.jpg",
    "source": "https://www.sgs-engineering.com/sip-industrial-f40-ida-vari-speed-2.2kw-400v-floor-pillar-drill",
    "credit": "www.sgs-engineering.com"
  },
  "Tapping machines": {
    "illustration": "/catalogue-illustrations/tapping-machines.svg",
    "image": "https://www.sytbrother.com/upLoad/product/month_2003/202003241847084835.jpg",
    "source": "https://www.sytbrother.com/html/product/2017-3-27/132.html",
    "credit": "www.sytbrother.com"
  },
  "Thread rolling machines": {
    "illustration": "/catalogue-illustrations/thread-rolling-machines.svg",
    "image": "https://www.hesindustries.com.my/img/ThreadRollMac.jpg",
    "source": "https://www.hesindustries.com.my/service.html",
    "credit": "www.hesindustries.com.my"
  },
  "Shearing machines": {
    "illustration": "/catalogue-illustrations/shearing-machines.svg",
    "image": "https://d91ztqmtx7u1k.cloudfront.net/ClientContent/Images/ExtraLarge/q11k-guillotine-shearing-machine-max-shear-width-1000-20230720123432.png",
    "source": "https://www.aajjo.com/product/q11k-guillotine-shearing-machine-max-shear-width-1000-2000-mm-in-ahmedabad-adk-engineering-solutions",
    "credit": "www.aajjo.com"
  },
  "Rolling machines": {
    "illustration": "/catalogue-illustrations/rolling-machines.svg",
    "image": "https://shopcdnpro.grainajz.com/category/368606/2243/cd407f4ccd6f1d921ec58131210c2575/2.jpg",
    "source": "https://www.yeshunmachinery.com/fr/w11-3-roller-mechanical-symmetric-plate-rolling-machine-w11-25x3100",
    "credit": "www.yeshunmachinery.com"
  },
  "Bending machines": {
    "illustration": "/catalogue-illustrations/bending-machines.svg",
    "image": "https://5jrorwxhlploiik.leadongcdn.com/cloud/irBplKimRikSjrqpioloj/6.jpg",
    "source": "https://pt.harsle.com/how-a-cnc-press-brake-machine-work",
    "credit": "pt.harsle.com"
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
    "illustration": "/catalogue-illustrations/laser-cutting-machines.svg",
    "image": "https://www.ifrontiers.lk/wp-content/uploads/2025/07/gweike_lf3015E-main.png",
    "source": "https://www.ifrontiers.lk/machineries/g-weike-lf3015e/",
    "credit": "www.ifrontiers.lk"
  },
  "Laser marking machines": {
    "illustration": "/catalogue-illustrations/laser-marking-machines.svg",
    "image": "https://a0.leadongcdn.com/cloud/loBqnKqpSRlijqorjpkq/fiber-laser-marking.jpg",
    "source": "https://es.speedy-laser.com/Grabador-l%C3%A1ser-de-fibra-Raycus-de-50-W-para-trabajos-en-metal-pd41326915.html",
    "credit": "es.speedy-laser.com"
  },
  "Laser engraving machines": {
    "illustration": "/catalogue-illustrations/laser-engraving-machines.svg",
    "image": "https://de.omtech.com/cdn/shop/files/USB-5701-D1_12e3d6f9-6ef8-4589-a0cb-14b0fe70a718.jpg?v=1776667605",
    "source": "https://de.omtech.com/products/omtech-60w-700x500mm-co2-laser-graviermaschine-gravurmaschine-schneider-engraver-cutter-engraving",
    "credit": "de.omtech.com"
  },
  "Laser welding machines": {
    "illustration": "/catalogue-illustrations/laser-welding-machines.svg",
    "image": "https://image.made-in-china.com/2f0j00WoVcwQStLsqj/Hgtech-High-Quality-Portable-Handheld-Laser-Welding-Machine-1000W-1500W-2000W-3-in-1-Fiber-Laser-Cleaning-Welding-Cutting-Machine-Price.webp",
    "source": "https://hgtech-factory.en.made-in-china.com/",
    "credit": "HGTECH"
  },
  "Laser cleaning machines": {
    "illustration": "/catalogue-illustrations/laser-cleaning-machines.svg",
    "image": "https://www.sfxindustrial.com/cdn/shop/files/BLC_series_laser_rust_removal_1500W.webp?v=1734914312&width=533",
    "source": "https://www.sfxindustrial.com/collections/continuous-laser-cleaner",
    "credit": "www.sfxindustrial.com"
  },
  "Coordinate measuring machines (CMM)": {
    "illustration": "/catalogue-illustrations/coordinate-measuring-machines-cmm.svg",
    "image": "https://cn.pmt3d.com/wp-content/uploads/2025/07/%E6%B4%BE%E5%A7%86%E7%89%B9%E4%B8%89%E5%9D%90%E6%A0%87%E5%85%A8%E7%B3%BB%E5%88%97%E4%BA%A7%E5%93%81-1752803193.webp",
    "source": "https://cn.pmt3d.com/utilizing-coordinate-measuring-machines-in-reverse-engineering/",
    "credit": "PMT"
  },
  "Portable measuring arms": {
    "illustration": "/catalogue-illustrations/portable-measuring-arms.svg",
    "image": "https://img.directindustry.com/images_di/photo-g/8896-16583263.jpg",
    "source": "https://www.directindustry.com/prod/kreon-technologies/product-8896-1570087.html",
    "credit": "www.directindustry.com"
  },
  "3D laser scanners": {
    "illustration": "/catalogue-illustrations/3d-laser-scanners.svg",
    "image": "https://cdn11.bigcommerce.com/s-uupc0w6sy7/images/stencil/1280x1280/products/145/632/HandySCAN_BLACK_Elite_Dynamic_3D__18203.1669062362.1280.1280__52228.1677950391.png?c=1",
    "source": "https://dynamic-3d.com/handyscan-black-elite-limited/",
    "credit": "dynamic-3d.com"
  },
  "HyperScan & probe systems": {
    "illustration": "/catalogue-illustrations/hyperscan-probe-systems.svg",
    "image": "https://www.mena3d.com/storage/scantech-trackscan-sharp-s-cTPo.png",
    "source": "https://www.mena3d.com/products/1",
    "credit": "www.mena3d.com"
  },
  "Structured-light scanners": {
    "illustration": "/catalogue-illustrations/structured-light-scanners.svg",
    "image": "https://primalecco.it/media/2023/05/Qualita.jpg",
    "source": "https://primalecco.it/economia/record-di-ordini-per-costamp-group/",
    "credit": "primalecco.it"
  },
  "Layout CMM machines": {
    "illustration": "/catalogue-illustrations/layout-cmm-machines.svg",
    "image": "https://img.directindustry-china.cn/images_di/photo-mg/5623-12409812.jpg",
    "source": "https://www.directindustry-china.cn/prod/hexagon-manufacturing-intelligence/product-5623-1131253.html",
    "credit": "www.directindustry-china.cn"
  },
  "Multisensor & optical CMMs": {
    "illustration": "/catalogue-illustrations/multisensor-optical-cmms.svg",
    "image": "https://www.zeiss.ch/content/dam/iqs/r/systems/cmm/optical-measurement/o-inspect/zeiss-o-inspect-543.jpg/_jcr_content/renditions/original.image_file.1639.1639.0%2C209%2C1639%2C1848.file/zeiss-o-inspect-543.jpg",
    "source": "https://www.zeiss.ch/messtechnik/systeme/koordinatenmessgeraete/optische-messgeraete/o-inspect.html",
    "credit": "www.zeiss.ch"
  },
  "Laser tracker systems": {
    "illustration": "/catalogue-illustrations/laser-tracker-systems.svg",
    "image": "https://harpersurveying.com/wp-content/uploads/2024/12/Leica-AT402-19.jpg",
    "source": "https://harpersurveying.com/shop/leica-at402/",
    "credit": "harpersurveying.com"
  },
  "Universal testing machines (UTM)": {
    "illustration": "/catalogue-illustrations/universal-testing-machines-utm.svg",
    "image": "https://www.cometech.com.tw/upload_files/products/272/201903201356274jtdyicmX1.png",
    "source": "https://www.cometech.com.tw/tensile-testing-machine/QC-505M1F.html",
    "credit": "www.cometech.com.tw"
  },
  "Wireless handheld 3D scanners": {
    "illustration": "/catalogue-illustrations/wireless-handheld-3d-scanners.svg",
    "image": "https://i.ebayimg.com/images/g/DdMAAOSwdzNnBI7X/s-l1200.jpg",
    "source": "https://www.ebay.com.au/itm/235782753574",
    "credit": "www.ebay.com.au"
  },
  "Indexable inserts": {
    "illustration": "/catalogue-illustrations/indexable-inserts.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-16.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Insert holders": {
    "illustration": "/catalogue-illustrations/insert-holders.svg",
    "image": "https://gw.alicdn.com/imgextra/O1CN01MjKBnn24grsjucuJ6_%21%216000000007421-0-yinhe.jpg_540x540.jpg",
    "source": "https://www.ebuy7.com/de/cnc-tool-lathe-turning-tool-bar-95-degrees-outer-circle-turning-tool-mclnr2020k12-diamond-end-face-machine-clip-bar.html",
    "credit": "www.ebuy7.com"
  },
  "Drills": {
    "illustration": "/catalogue-illustrations/drills.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/01/Untitled-1-13.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "End mills": {
    "illustration": "/catalogue-illustrations/end-mills.svg",
    "image": "https://ultra-shear.com/cdn/shop/files/uf35074-4x-main_908d94f1-3c9b-4b68-9141-634c1d5befdb.jpg?v=1742573673",
    "source": "https://ultra-shear.com/products/uf35074u-4x",
    "credit": "ultra-shear.com"
  },
  "Taps": {
    "illustration": "/catalogue-illustrations/taps.svg",
    "image": "https://image.made-in-china.com/202f0j00necWZPwbpvrj/Machine-Taps-DIN-376-Form-C-Spiral-Flute-Hsse-Tin-M14-X-2-0.webp",
    "source": "https://m.made-in-china.com/product/Machine-Taps-DIN-376-Form-C-Spiral-Flute-Hsse-Tin-M14-X-2-0-1934798582.html",
    "credit": "m.made-in-china.com"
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
    "illustration": "/catalogue-illustrations/arbors.svg",
    "image": "https://cnctechnology.ru/upload/iblock/689/b7mkwjbb4fjmj8ecuzprl629zlak513n/opravka_frezernaya_patron_bt50_fmb32_60_00_61ecd1ce4873a263.jpg",
    "source": "https://cnctechnology.ru/catalog/komplektuyushchie_k_chpu/shpindeli_elektricheskie/aksessuary_dlya_shpindelej_s_avtosmenoy_instrumenta/9468/",
    "credit": "cnctechnology.ru"
  },
  "Gun drills": {
    "illustration": "/catalogue-illustrations/gun-drills.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/gundrill-gunreamer-2.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Gun reamers": {
    "illustration": "/catalogue-illustrations/gun-reamers.svg",
    "image": "https://www.optcuttingtools.com/uploads/ComfyUI_0004.jpg",
    "source": "https://www.optcuttingtools.com/hard-alloy-gun-reamer-machining-depth-product/",
    "credit": "www.optcuttingtools.com"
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
    "illustration": "/catalogue-illustrations/pcd-inserts.svg",
    "image": "https://img.directindustry.es/images_di/photo-g/8425-19202002.jpg",
    "source": "https://www.directindustry.es/prod/tungaloy-europe/product-8425-2639920.html",
    "credit": "www.directindustry.es"
  },
  "Thread rolling dies": {
    "illustration": "/catalogue-illustrations/thread-rolling-dies.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/thread.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "Rack dies": {
    "illustration": "/catalogue-illustrations/rack-dies.svg",
    "image": "https://tools.metiz.com.tw/images/rolling-dies/hy-pro.png",
    "source": "https://tools.metiz.com.tw/rolling-dies-flat-high-performance.html",
    "credit": "tools.metiz.com.tw"
  },
  "Rotary burrs": {
    "illustration": "/catalogue-illustrations/rotary-burrs.svg",
    "image": "https://dts.com.pk/wp-content/uploads/2022/02/rotary.jpg",
    "source": "https://dts.com.pk/cutting-tools/",
    "credit": "DTS"
  },
  "FDM / FFF 3D printers": {
    "illustration": "/catalogue-illustrations/fdm-fff-3d-printers.svg",
    "image": "https://www.polyfab3d.nl/7751-large_default/creality-ender-3-v3-se.jpg",
    "source": "https://www.polyfab3d.nl/3d-printer/3033-creality-ender-3-v3-se.html",
    "credit": "www.polyfab3d.nl"
  },
  "Resin 3D printers": {
    "illustration": "/catalogue-illustrations/resin-3d-printers.svg",
    "image": "https://stomamart.ru/upload/iblock/0dd/mnyp93b62d5q3la203kmln1knwpxap7c/izobrazhenie_2021_04_20_235347.png",
    "source": "https://stomamart.ru/rubric/product/3d-printer-anycubic-photon-mono/",
    "credit": "stomamart.ru"
  },
  "Dual-nozzle 3D printers": {
    "illustration": "/catalogue-illustrations/dual-nozzle-3d-printers.svg",
    "image": "https://ik.imagekit.io/3dpros/content/The_Bambu_Lab_H2D_img1.jpg?tr=w-800",
    "source": "https://3dpros.com/printers/bambu-lab-h2d",
    "credit": "3dpros.com"
  },
  "Enclosed 3D printers": {
    "illustration": "/catalogue-illustrations/enclosed-3d-printers.svg",
    "image": "https://static.ticimax.cloud/cdn-cgi/image/width%3D-%2Cquality%3D99/75111/uploads/urunresimleri/buyuk/bambu-lab-p2s-3d-yazici-90f7.jpg",
    "source": "https://filamentdepom.com/bambu-lab-p2s-3d-yazici-959",
    "credit": "filamentdepom.com"
  },
  "Large-format resin printers": {
    "illustration": "/catalogue-illustrations/large-format-resin-printers.svg",
    "image": "https://jp.elegoo.com/cdn/shop/files/JPT2_MPV3_2kg.jpg?v=1780024543",
    "source": "https://jp.elegoo.com/products/jupiter-2-complete-bundle-mercury-plus-v3-0-resin",
    "credit": "ELEGOO"
  },
  "Wash & cure stations": {
    "illustration": "/catalogue-illustrations/wash-cure-stations.svg",
    "image": "https://image.made-in-china.com/2f0j00KMviReBCAlfp/Anycubic-Wash-Cure-Plus-3-0-Powerful-Curing-Light-Large-Size-for-Anycubic-Mono-M5s-LCD-Msla-SLA-3D-Printer-.jpg",
    "source": "https://jxnsr2022.en.made-in-china.com/product/LZlGeBKyLIaV/China-Anycubic-Wash-Cure-Plus-3-0-Powerful-Curing-Light-Large-Size-for-Anycubic-Mono-M5s-LCD-Msla-SLA-3D-Printer-.html",
    "credit": "jxnsr2022.en.made-in-china.com"
  },
  "Filaments (1.75 mm)": {
    "illustration": "/catalogue-illustrations/filaments-1-75-mm.svg",
    "image": "https://www.cdiscount.com/pdt2/8/9/6/1/700x700/1971713180600896/rw/3d-printer-filament-pla-1-75mm-1kg-bobine-materiau.jpg",
    "source": "https://www.cdiscount.com/informatique/cartouche-encre-toner/3d-printer-filament-pla-1-75mm-1kg-bobine-materiau/f-1070618-1971713180600896.html",
    "credit": "www.cdiscount.com"
  },
  "Photopolymer resins (405 nm)": {
    "illustration": "/catalogue-illustrations/photopolymer-resins-405-nm.svg",
    "image": "https://jmrorwxhimimlq5p.ldycdn.com/cloud/pjBplKkilpSRolrorqjikq/1.jpg",
    "source": "https://www.vnici.com/pt/405-nm-engineering-like-photosensitive-resin-for-3d-printing.html",
    "credit": "www.vnici.com"
  },
  "3D printer maintenance supplies": {
    "illustration": "/catalogue-illustrations/3d-printer-maintenance-supplies.svg",
    "image": "https://3d.nice-cdn.com/upload/image/product/large/default/bambu-lab-lubricant-grease-and-lubricant-oil-1-set-734280-nl.png",
    "source": "https://www.3djake.nl/bambu-lab/lubricant-grease-and-lubricant-oil",
    "credit": "www.3djake.nl"
  },
  "CNC milling simulators": {
    "illustration": "/catalogue-illustrations/cnc-milling-simulators.svg",
    "image": "https://cdn.craft.cloud/6166486b-1eb4-43d5-990c-ea573de4e750/assets/images/simulator-point-1.jpg?fit=cover&format=webp&s=PejKESfU_c_yI_ifUeZ_YvesZJ0XGKIGHFLhIAqYKho&width=1120",
    "source": "https://www.fanucamerica.com/products/simulator",
    "credit": "www.fanucamerica.com"
  },
  "CNC turning simulators": {
    "illustration": "/catalogue-illustrations/cnc-turning-simulators.svg",
    "image": "https://abplanalp.ua/image/cache/catalog/products/haasdesctoplathe/znimokekrana2024-11-18212159-600x600.png",
    "source": "https://abplanalp.ua/ru/simulyator-haas-next-generation-control-ngc",
    "credit": "abplanalp.ua"
  },
  "CNC controller training systems": {
    "illustration": "/catalogue-illustrations/cnc-controller-training-systems.svg",
    "image": "https://www.fanucamerica.com/images/default-source/cnc-images/simulators/machining-simulator-and-computer.jpg?sfvrsn=d410f59f_1",
    "source": "https://www.fanucamerica.com/solutions/applications/cnc-turning",
    "credit": "www.fanucamerica.com"
  },
  "Coolant tanks & pumps": {
    "illustration": "/catalogue-illustrations/coolant-tanks-pumps.svg",
    "image": "https://www.haascnc.com/content/dam/haascnc/pdp_feed/options/100GAL.jpg",
    "source": "https://www.haascnc.com/productivity/chip-and-coolant-management/100gal.html",
    "credit": "Haas Automation"
  },
  "Machine cleaning guns": {
    "illustration": "/catalogue-illustrations/machine-cleaning-guns.svg",
    "image": "https://yhbeco.com/board/data/file/kor_product1/1028343255_7Cyski2t_b80e5ab009204df8f63684c0ea3d5e2154d22908.png",
    "source": "https://yhbeco.com/board/bbs/board.php?bo_table=kor_product1&wr_id=65",
    "credit": "yhbeco.com"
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
    "illustration": "/catalogue-illustrations/machine-enclosures.svg",
    "image": "https://www.leinuojx.com/public/uploads/20221230/b0947d59d0f6c5367334920a989e0e39.jpg",
    "source": "https://www.leinuojx.com/sbwk.html",
    "credit": "www.leinuojx.com"
  },
  "Machine guards": {
    "illustration": "/catalogue-illustrations/machine-guards.svg",
    "image": "https://www.hellopro.fr/images/produit-2/7/7/7/protection-machines-version-grillagee-6014777.jpg",
    "source": "https://www.hellopro.fr/protection-machines-version-grillagee-x-guard-1001943-6014777-produit.html",
    "credit": "www.hellopro.fr"
  },
  "Mist collectors": {
    "illustration": "/catalogue-illustrations/mist-collectors.svg",
    "image": "https://cncmarket.ca/storage/media/catalog_file/016/2b9/dff/eomc-75c-x9r7.jpg",
    "source": "https://cncmarket.ca/catalog/metalworking-fluids/mist-collectors/p_easycut-eomc-75c",
    "credit": "cncmarket.ca"
  },
  "Dust extractors": {
    "illustration": "/catalogue-illustrations/dust-extractors.svg",
    "image": "https://primeindustrialusa.com/cdn/shop/files/bartell-global-R2D2-dust-extractors-480V-3PH_1200x1200.png?v=1741250395",
    "source": "https://primeindustrialusa.com/products/dust-extractors-480v-3ph-bartell-global-r2d2",
    "credit": "primeindustrialusa.com"
  },
  "Lubrication systems": {
    "illustration": "/catalogue-illustrations/lubrication-systems.svg",
    "image": "https://www.emosmarketing.com/idea/bf/63/myassets/categories/12566/cnc-kizak-yaglama-pompasi.png?revision=1759697118",
    "source": "https://www.emosmarketing.com/urun/cnc-kizak-yaglama-pompasi",
    "credit": "www.emosmarketing.com"
  },
  "Heat exchangers": {
    "illustration": "/catalogue-illustrations/heat-exchangers.svg",
    "image": "https://bermo.com.br/arquivos/produtos/imagens_adicionais/trocador-de-calor-a-placas-gaxetado-bl100_1036.jpg",
    "source": "https://bermo.com.br/produtos/detalhes/bl100-trocador-de-calor-a-placas-gaxetado/",
    "credit": "bermo.com.br"
  },
  "Spindle coolers": {
    "illustration": "/catalogue-illustrations/spindle-coolers.svg",
    "image": "https://imgbd.weyesimg.com/prod/moving/img/d51e5df12d4abfc4a1f12cee2e848fbd/6e14cfa12fc740d76520b8c34ec53fe5/bd132d1a487e6d2471423d93ebf9b690.jpg",
    "source": "https://www.teyuchiller.com/cnc-spindle-refrigeration-air-cooled-water-chillers_p39.html",
    "credit": "www.teyuchiller.com"
  },
  "CNC transformers": {
    "illustration": "/catalogue-illustrations/cnc-transformers.svg",
    "image": "https://image.made-in-china.com/2f0j00JHnbOZWEMtos/Customized-6kVA-8kVA-Distribution-Three-Phase-Down-Step-up-Dry-Type-Transformer.jpg",
    "source": "https://simoncnc.en.made-in-china.com/product/OErpUYhMvHkQ/China-Customized-6kVA-8kVA-Distribution-Three-Phase-Down-Step-up-Dry-Type-Transformer.html",
    "credit": "simoncnc.en.made-in-china.com"
  },
  "Leveling kits": {
    "illustration": "/catalogue-illustrations/leveling-kits.svg",
    "image": "https://content.misumi-ec.com/image/upload/t_product_zoom_a/v1/p/jp/product/series/110300476370/110300476370_20210528151152.jpg",
    "source": "https://uk.misumi-ec.com/vona2/detail/110300476370/?HissuCode=HAJPS5050-20",
    "credit": "uk.misumi-ec.com"
  },
  "Probing systems": {
    "illustration": "/catalogue-illustrations/probing-systems.svg",
    "image": "https://www.renishaw.com/media/img/gen/9d3a8a1c79db40c5b08a6d9eadf2b2f5.jpg",
    "source": "https://www.renishaw.com/en/renishaw-and-hartford-combine-to-deliver-intelligent-smart-factory-solutions--43702",
    "credit": "www.renishaw.com"
  },
  "Tooling": {
    "illustration": "/catalogue-illustrations/tooling.svg",
    "image": "https://i.ebayimg.com/images/g/ZwMAAeSwFPZpf~wK/s-l1600.jpg",
    "source": "https://www.ebay.com/itm/177828118081",
    "credit": "www.ebay.com"
  },
  "Operating & maintenance manuals": {
    "illustration": "/catalogue-illustrations/operating-maintenance-manuals.svg",
    "image": "https://d30jruhmdicmo0.cloudfront.net/general/_zPattern/okuma_manuals_714x714__grid_-1.jpg",
    "source": "https://www.okuma.com/handbook",
    "credit": "www.okuma.com"
  }
};
export default function CatalogueProductImage({ name }: { name: string }) {
  const item = media[name];
  const [failed, setFailed] = useState(false);
  if (!item) return null;
  const showPhoto = Boolean(item.image && !failed);
  return (
    <figure className="relative h-56 sm:h-64 w-full overflow-hidden bg-white border-b border-stone-800">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={showPhoto ? item.image : item.illustration} alt={showPhoto ? name + ' — illustrative equipment photograph' : name + ' — illustrative schematic'} loading="lazy" decoding="async" width={640} height={400} className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.035] ${showPhoto ? 'object-contain p-4' : 'object-cover'}`} onError={() => setFailed(true)} />
      {!showPhoto && <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white">Photo unavailable · illustration</span>}
    </figure>
  );
}
