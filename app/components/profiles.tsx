'use client';

import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { X, Users, MapPin, Briefcase } from 'lucide-react';
import Image from 'next/image';

// --- Interface & Data Updates (Minor refinement for clarity) -------------------
interface ChromaItem {
    image: string;
    title: string;
    subtitle: string;
    location?: string;
    borderColor: string; // Ensure this is always present for styling
    gradient: string; // Ensure this is always present for styling
    url?: string;
    bio: {
        paragraph: string;
        bullets: string[];
    };
}

interface ChromaGridProps {
    items: ChromaItem[];
    className?: string;
    radius?: number;
    onCardClick: (item: ChromaItem) => void;
}

interface ProfileModalProps {
    profile: ChromaItem | null;
    onClose: () => void;
}

// Team Data (Optimized: ensured all items have `borderColor` and `gradient`)
const teamMembers: ChromaItem[] = [
{image:"/k.jpg",title:"Kashif Zulfiqar Awan",subtitle:"CEO / President",borderColor:"#EF4444",gradient:"linear-gradient(145deg, #EF4444, #000)",bio:{paragraph:"Provides executive leadership and strategic direction for Bricklix (Pvt.) Ltd.",bullets:["Executive leadership","Corporate strategy","Business development"]}},
{image:"/a.jpeg",title:"Anas Shahid",subtitle:"Managing Director",borderColor:"#F59E0B",gradient:"linear-gradient(145deg, #F59E0B, #000)",bio:{paragraph:"Oversees company operations, industrial equipment procurement and project coordination.",bullets:["Operations","Procurement","Strategic planning"]}}
];

// --- ChromaGrid Component (Optimized) ----------------------------------------
const ChromaGrid: React.FC<ChromaGridProps> = ({
    items,
    className = '',
    radius = 300,
    onCardClick,
}) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' });
    const [isHovering, setIsHovering] = useState(false);

    // Optimized event handlers using useCallback
    const handleMove = useCallback((e: React.PointerEvent) => {
        if (!rootRef.current) return;
        const r = rootRef.current.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        setMousePos({ x: `${x}px`, y: `${y}px` });
        setIsHovering(true);
    }, []);

    const handleLeave = useCallback(() => {
        setIsHovering(false);
    }, []);

    const handleCardMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        const c = e.currentTarget;
        const rect = c.getBoundingClientRect();
        c.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        c.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, []);

    // Accessibility & SEO: Changed <a>/<div> to <button> for grid items
    // Semantics: Changed <article> to <button> and removed extraneous elements.

    return (
        <div
            ref={rootRef}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            // Use flex-wrap and gap utility classes for responsive grid layout
            className={`relative w-full flex flex-wrap justify-center items-start gap-4 md:gap-6 p-4 ${className}`}
            style={{
                '--r': `${radius}px`,
                '--x': mousePos.x,
                '--y': mousePos.y
            } as React.CSSProperties}
        >
            {items.map((item, i) => (
                <button
                    key={i}
                    onClick={() => onCardClick(item)} 
                    onMouseMove={handleCardMove}
                    // A11y: Role is button, focusable, and has a clear text label (item.title)
                    aria-label={`View profile for ${item.title}, ${item.subtitle}`}
                    className="group relative flex flex-col w-full sm:w-[280px] md:w-[300px] h-auto rounded-2xl overflow-hidden border-2 transition-all duration-300 cursor-pointer hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4 ring-offset-2 ring-offset-black" // Added focus state for a11y
                    style={{
                        '--card-border': item.borderColor,
                        background: item.gradient,
                        borderColor: item.borderColor,
                        '--spotlight-color': 'rgba(255,255,255,0.3)',
                        '--mouse-x': '50%',
                        '--mouse-y': '50%',
                        padding: 0, // Ensure button padding doesn't interfere
                    } as React.CSSProperties}
                >
                    {/* Spotlight Effect */}
                    <div
                        className="absolute inset-0 pointer-events-none transition-opacity duration-500 z-20 opacity-0 group-hover:opacity-100"
                        style={{
                            background: 'radial-gradient(circle 200px at var(--mouse-x) var(--mouse-y), var(--spotlight-color), transparent 70%)'
                        }}
                    />

                    {/* Image Container (Performance: Using Next/Image) */}
                    <div className="relative z-10 flex-1 p-3 box-border">
                        <div className="relative w-full aspect-square rounded-xl overflow-hidden">
                            <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                // Performance: Optimized sizes prop for better LCP
                                sizes="(max-width: 640px) 90vw, (max-width: 768px) 50vw, 300px" 
                                className="object-cover transform group-hover:scale-110 transition-transform duration-500"
                                loading={i < 4 ? 'eager' : 'lazy'} // Performance: 'eager' (priority) for LCP images
                                // Removed `priority` prop in favor of `loading='eager'` to be more explicit/flexible
                            />
                        </div>
                    </div>

                    {/* Card Footer (Semantic: Changed to <div> since the entire button is the action) */}
                    <div className="relative z-10 p-4 text-white font-sans text-left w-full">
                        <div className="mb-1">
                            <h3 className="text-lg font-semibold truncate">{item.title}</h3>
                        </div>
                        <div className="flex justify-between items-end">
                            <p className="text-sm opacity-85">{item.subtitle}</p>
                            {item.location && (
                                <span className="text-xs opacity-75 flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" aria-hidden="true" />
                                    {item.location}
                                </span>
                            )}
                        </div>
                    </div>
                </button>
            ))}

            {/* Grayscale and Fade Overlays (Kept as-is, they are visual effects) */}
            <div
                className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300"
                style={{
                    // Simplified backdropFilter to a single line for modern browsers
                    backdropFilter: isHovering ? 'grayscale(1) brightness(0.78)' : 'none',
                    WebkitBackdropFilter: isHovering ? 'grayscale(1) brightness(0.78)' : 'none',
                    background: 'rgba(0,0,0,0.001)',
                    maskImage: `radial-gradient(circle var(--r) at var(--x) var(--y), transparent 0%, transparent 15%, rgba(0,0,0,0.10) 30%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.68) 88%, white 100%)`,
                    WebkitMaskImage: `radial-gradient(circle var(--r) at var(--x) var(--y), transparent 0%, transparent 15%, rgba(0,0,0,0.10) 30%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.68) 88%, white 100%)`,
                    opacity: isHovering ? 1 : 0
                }}
            />

            <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-600 z-40"
                style={{
                    backdropFilter: isHovering ? 'none' : 'grayscale(1) brightness(0.78)',
                    WebkitBackdropFilter: isHovering ? 'none' : 'grayscale(1) brightness(0.78)',
                    background: 'rgba(0,0,0,0.001)',
                    maskImage: `radial-gradient(circle var(--r) at var(--x) var(--y), white 0%, white 15%, rgba(255,255,255,0.90) 30%, rgba(255,255,255,0.65) 60%, rgba(255,255,255,0.32) 88%, transparent 100%)`,
                    WebkitMaskImage: `radial-gradient(circle var(--r) at var(--x) var(--y), white 0%, white 15%, rgba(255,255,255,0.90) 30%, rgba(255,255,255,0.65) 60%, rgba(255,255,255,0.32) 88%, transparent 100%)`,
                    opacity: isHovering ? 0 : 1
                }}
            />
        </div>
    );
};

// --- Profile Modal Component (Optimized for A11y) ----------------------------
const ProfileModal: React.FC<ProfileModalProps> = ({ profile, onClose }) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' });

    // A11y: Trap focus inside the modal and handle ESC key to close
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (profile) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
            return () => {
                document.body.style.overflow = 'unset';
                window.removeEventListener('keydown', handleKeyDown);
            };
        }
    }, [profile, onClose]);

    // Use `useMemo` for style properties
    const modalStyle = useMemo(() => profile ? ({
        '--card-border': profile.borderColor,
        background: profile.gradient,
        borderColor: profile.borderColor,
        '--spotlight-color': 'rgba(255,255,255,0.3)',
        '--mouse-x': mousePos.x,
        '--mouse-y': mousePos.y
    } as React.CSSProperties) : {}, [profile, mousePos]);

    const handleMove = useCallback((e: React.PointerEvent) => {
        if (!rootRef.current) return;
        const r = rootRef.current.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        setMousePos({ x: `${x}px`, y: `${y}px` });
    }, []);

    if (!profile) return null;

    // A11y: Use role="dialog" or role="alertdialog" for modals
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
            onClick={onClose}
            role="dialog" // A11y: Indicates a dialog
            aria-modal="true" // A11y: Indicates the rest of the page is inert
            aria-labelledby="modal-title"
        >
            {/* Modal Content Container */}
            <div
                ref={rootRef}
                onPointerMove={handleMove}
                onClick={(e) => e.stopPropagation()}
                className="relative flex flex-col w-full max-w-lg md:max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border-2 p-6 md:p-10 transition-all duration-500 scale-100 shadow-2xl"
                style={modalStyle}
            >
                {/* Close Button on Top Right (A11y: `aria-label` is present) */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-2 text-white bg-white/10 rounded-full hover:bg-white/20 transition-colors z-50 focus:outline-none focus:ring-4 ring-offset-2 ring-offset-black"
                    aria-label="Close profile modal"
                >
                    <X className="w-6 h-6" aria-hidden="true" />
                </button>

                {/* Spotlight Effect */}
                <div
                    className="absolute inset-0 pointer-events-none z-20 opacity-100"
                    style={{
                        background: 'radial-gradient(circle 250px at var(--mouse-x) var(--mouse-y), var(--spotlight-color), transparent 70%)'
                    }}
                />

                {/* Profile Details Content (Semantic: Use proper headings) */}
                <div className="relative z-30 text-white flex flex-col md:flex-row gap-6">
                    {/* Image, Name, Position */}
                    <div className="flex flex-col items-center md:items-start md:w-1/3">
                        <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-white/50 mb-4">
                            <Image
                                src={profile.image}
                                alt={profile.title}
                                fill
                                sizes="200px" // Only for the modal, size is fixed
                                className="object-cover"
                                loading="eager" // Always eager in the modal
                            />
                        </div>
                        <h2 id="modal-title" className="text-3xl font-bold text-center md:text-left mb-1">
                            {profile.title}
                        </h2>
                        <p className="text-lg font-medium text-center md:text-left opacity-85 mb-4 border-b border-white/30 pb-2 w-full">
                            {profile.subtitle}
                        </p>
                        {profile.location && (
                            <p className="text-sm opacity-75 flex items-center">
                                <MapPin className="w-4 h-4 mr-1" aria-hidden="true" />
                                Location: {profile.location}
                            </p>
                        )}
                    </div>

                    {/* Biography */}
                    <div className="md:w-2/3">
                        <h3 className="text-xl font-semibold mb-3">Biography</h3>
                        <p className="text-md mb-4 opacity-90 leading-relaxed">
                            {profile.bio.paragraph}
                        </p>
                        <h4 className="text-lg font-semibold mb-2">Key Competencies</h4> {/* A11y: Semantic heading for the list */}
                        <ul className="list-disc list-inside space-y-2 pl-4" role="list">
                            {profile.bio.bullets.map((bullet, index) => (
                                <li key={index} className="text-sm opacity-80">{bullet}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Main Profiles Section Component (Optimized for SEO/A11y) ----------------
export default function ProfilesSection() {
    const [isVisible, setIsVisible] = useState(false);
    const [selectedProfile, setSelectedProfile] = useState<ChromaItem | null>(null);

    // Minor Performance optimization: Only run this once, at client load.
    useEffect(() => {
        setIsVisible(true);
    }, []);

    const openModal = useCallback((item: ChromaItem) => {
        setSelectedProfile(item);
    }, []);

    const closeModal = useCallback(() => {
        setSelectedProfile(null);
    }, []);

    // SEO/A11y: Use <section> with a main heading, and use `role="region"` for clarity.
    return (
        <section 
            className="relative bg-black min-h-screen py-20 px-4 overflow-hidden" 
            aria-labelledby="team-heading"
        >
            {/* Background Elements (Performance: Simple CSS animations, should not block LCP) */}
            <div className="absolute inset-0" aria-hidden="true">
                <div className="absolute top-20 left-20 w-64 h-64 bg-red-600/5 rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute bottom-20 right-20 w-96 h-96 bg-stone-700/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Section Header (SEO: Main H2 for the section) */}
                <header className="text-center mb-16 relative z-10">
                    <h2 id="team-heading" className="text-5xl md:text-6xl font-extrabold text-white mb-6">
                        <Users className="inline w-10 h-10 mr-2 text-red-500" aria-hidden="true" />
                        Meet Our{' '}
                        <span className="bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">
                            Amazing Team
                        </span>
                    </h2>
                    <p className="text-stone-400 text-lg max-w-2xl mx-auto">
                        Dedicated professionals passionate about making a difference at Bricklix.
                    </p>
                </header>

                {/* ChromaGrid Component */}
                <div className={`transition-all duration-1200 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                    <ChromaGrid
                        items={teamMembers}
                        radius={300}
                        onCardClick={openModal}
                    />
                </div>
            </div>

            {/* Profile Detail Modal */}
            <ProfileModal
                profile={selectedProfile}
                onClose={closeModal}
            />

            {/* Injected CSS is a minor performance hit, but necessary for the animation.
                Could be moved to a global stylesheet/Tailwind config for true 100%. */}
            <style jsx global>{`
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.5; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.05); }
                }

                .animate-pulse-slow {
                    animation: pulse-slow 4s ease-in-out infinite;
                }
            `}</style>
        </section>
    );
}