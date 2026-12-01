'use client';

import type { SpringOptions } from 'framer-motion';
import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import Link from 'next/link';


// TiltedCard Component Interface
interface TiltedCardProps {
    imageSrc: React.ComponentProps<'img'>['src'];
    altText?: string;
    captionText?: string;
    containerHeight?: React.CSSProperties['height'];
    containerWidth?: React.CSSProperties['width'];
    imageHeight?: React.CSSProperties['height'];
    imageWidth?: React.CSSProperties['width'];
    scaleOnHover?: number;
    rotateAmplitude?: number;
    showMobileWarning?: boolean;
    showTooltip?: boolean;
    overlayContent?: React.ReactNode;
    displayOverlayContent?: boolean;
}

const springValues: SpringOptions = {
    damping: 30,
    stiffness: 100,
    mass: 2
};

// TiltedCard Component
function TiltedCard({
    imageSrc,
    altText = 'Tilted card image',
    captionText = '',
    containerHeight = '300px',
    containerWidth = '100%',
    imageHeight = '300px',
    imageWidth = '300px',
    scaleOnHover = 1.1,
    rotateAmplitude = 14,
    showMobileWarning = false,
    showTooltip = true,
    overlayContent = null,
    displayOverlayContent = false
}: TiltedCardProps) {
    const ref = useRef<HTMLElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useSpring(useMotionValue(0), springValues);
    const rotateY = useSpring(useMotionValue(0), springValues);
    const scale = useSpring(1, springValues);
    const opacity = useSpring(0);
    const rotateFigcaption = useSpring(0, {
        stiffness: 350,
        damping: 30,
        mass: 1
    });
    const [lastY, setLastY] = useState(0);

    function handleMouse(e: React.MouseEvent<HTMLElement>) {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const offsetX = e.clientX - rect.left - rect.width / 2;
        const offsetY = e.clientY - rect.top - rect.height / 2;
        const rotationX = (offsetY / (rect.height / 2)) * -rotateAmplitude;
        const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;
        rotateX.set(rotationX);
        rotateY.set(rotationY);
        x.set(e.clientX - rect.left);
        y.set(e.clientY - rect.top);
        const velocityY = offsetY - lastY;
        rotateFigcaption.set(-velocityY * 0.6);
        setLastY(offsetY);
    }

    function handleMouseEnter() {
        scale.set(scaleOnHover);
        opacity.set(1);
    }

    function handleMouseLeave() {
        opacity.set(0);
        scale.set(1);
        rotateX.set(0);
        rotateY.set(0);
        rotateFigcaption.set(0);
    }

    return (
        <figure
            ref={ref}
            className="relative w-full h-full [perspective:800px] flex flex-col items-center justify-center"
            style={{
                height: containerHeight,
                width: containerWidth
            }}
            onMouseMove={handleMouse}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {showMobileWarning && (
                <div className="absolute top-4 text-center text-sm block sm:hidden text-gray-400">
                    Check on desktop.
                </div>
            )}
            <motion.div
                className="relative max-w-full [transform-style:preserve-3d]"
                style={{
                    width: imageWidth,
                    height: imageHeight,
                    rotateX,
                    rotateY,
                    scale
                }}
            >
                <motion.img
                    src={imageSrc}
                    alt={altText}
                    className="absolute top-0 left-0 object-cover rounded-[15px] will-change-transform [transform:translateZ(0)]"
                    style={{
                        width: imageWidth,
                        height: imageHeight
                    }}
                />
                {displayOverlayContent && overlayContent && (
                    <motion.div className="absolute top-0 left-0 z-[2] will-change-transform [transform:translateZ(30px)]">
                        {overlayContent}
                    </motion.div>
                )}
            </motion.div>
            {showTooltip && (
                <motion.figcaption
                    className="pointer-events-none absolute left-0 top-0 rounded-[4px] bg-white px-[10px] py-[4px] text-[10px] text-[#2d2d2d] opacity-0 z-[3] hidden sm:block"
                    style={{
                        x,
                        y,
                        opacity,
                        rotate: rotateFigcaption
                    }}
                >
                    {captionText}
                </motion.figcaption>
            )}
        </figure>
    );
}

// Card data interface
interface CardData {
    id: number;
    title: string;
    description: string;
    image: string;
    altText: string;
    captionText: string;
}

// Sample card data
const cardData: CardData[] = [
    {
        id: 1,
        title: "Industrial Manufacturing",
        description: "Precision machining, production equipment and inspection systems for modern manufacturing environments.",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Machine_working_in_a_factory_while_cutting_material_on_a_production_line_in_the_workshop.jpg/960px-Machine_working_in_a_factory_while_cutting_material_on_a_production_line_in_the_workshop.jpg",
        altText: "Illustrative industrial equipment photograph",
        captionText: "Explore manufacturing solutions"
    },
    {
        id: 2,
        title: "Public Sector Procurement",
        description: "Specification-led machinery and equipment sourcing for institutional and public sector requirements.",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Container_Loading.jpg/960px-Container_Loading.jpg",
        altText: "Illustrative industrial equipment photograph",
        captionText: "Explore institutional procurement"
    },
    {
        id: 3,
        title: "Research & Education",
        description: "Prototyping, CNC training, simulation and laboratory equipment for engineering education and research.",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Worker_adjusts_a_metal_lathe_in_a_machine_workshop.jpg/960px-Worker_adjusts_a_metal_lathe_in_a_machine_workshop.jpg",
        altText: "Illustrative industrial equipment photograph",
        captionText: "Explore technical education"
    }
];

// Main TiltedCardsSection component
export default function TiltedCardsSection() {
    return (
        <section className="py-20 px-4 bg-gradient-to-b from-black  via-gray-800 to-black min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-5xl md:text-6xl font-light text-white mb-6">
                            Industrial   <span className="text-red-500 font-normal">Sectors</span>
                        </h2>
                        <p className="text-gray-100 font-light text-xl max-w-3xl mx-auto leading-relaxed">
                            Equipment and sourcing solutions for industry, institutions and research environments.
                        </p>
                    </motion.div>
                </div>


                {/* Cards Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 items-stretch gap-12 lg:gap-8">
                    {cardData.map((card, index) => (
                        <motion.div
                            key={card.id}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.8,
                                delay: index * 0.2,
                                ease: "easeOut"
                            }}
                            viewport={{ once: true }}
                            className="flex h-full min-w-0 flex-col items-center"
                        >
                            {/* Card Title */}
                            <div className="w-full text-center mb-6 lg:flex-1">
                                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                                    {card.title}
                                </h3>
                                <p className="text-gray-300 text-base leading-relaxed max-w-sm mx-auto">
                                    {card.description}
                                </p>
                            </div>

                            {/* Tilted Card */}
                            <div className="w-full max-w-sm mt-auto shrink-0">
                                <TiltedCard
                                    imageSrc={card.image}
                                    altText={card.altText}
                                    captionText={card.captionText}
                                    containerHeight="clamp(220px, 85vw, 350px)"
                                    containerWidth="100%"
                                    imageHeight="clamp(180px, 75vw, 300px)"
                                    imageWidth="min(300px, 100%)"
                                    scaleOnHover={1.15}
                                    rotateAmplitude={18}
                                    showMobileWarning={false}
                                    showTooltip={true}
                                />
                            </div>


                        </motion.div>
                    ))}
                </div>

                {/* Bottom CTA Section */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    viewport={{ once: true }}
                    className="text-center mt-20"
                >
                    <p className="text-gray-400 mb-8 text-lg font-light">
                        Looking for equipment tailored to your application?
                    </p>
                    <Link href="/services">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-6 py-3 bg-white text-black font-normal text-lg rounded-sm hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl"
                        >
                            Explore equipment
                        </motion.button>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}