'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

export default function IndustriesHero() {
    const videoRef = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        video.controls = false;
        video.loop = true;
        video.muted = true;
        const play = () => { if (!document.hidden) void video.play().catch(() => {}); };
        const restart = () => { video.currentTime = 0; play(); };
        const resume = () => { if (!document.hidden && video.paused) play(); };
        video.addEventListener('ended', restart);
        video.addEventListener('canplay', play);
        document.addEventListener('visibilitychange', resume);
        play();
        return () => {
            video.removeEventListener('ended', restart);
            video.removeEventListener('canplay', play);
            document.removeEventListener('visibilitychange', resume);
        };
    }, []);
    return (
        <section className="relative isolate min-h-screen flex items-end overflow-hidden bg-black text-white" aria-label="Industries overview">
            <video
                ref={videoRef}
                controls={false}
                disablePictureInPicture
                disableRemotePlayback
                tabIndex={-1}
                onContextMenu={(event) => event.preventDefault()}
                preload="auto"
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover z-0 opacity-100 pointer-events-none"
                aria-hidden="true"
                style={{ filter: "brightness(1.15) saturate(1.05)" }}
            >
                <source src="https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261130_204032_db1a8f7d-8a0a-46f7-a957-b04547eeac3a.mp4" type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-black/65 via-black/20 to-transparent" aria-hidden="true" />
            <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-black/45 via-transparent to-black/10" aria-hidden="true" />

            <div className="relative z-20 w-full px-4 sm:px-6 lg:px-8 pt-36 pb-16 sm:pb-20 md:pb-24">
                <div className="flex items-center gap-3 mb-6 text-sm font-light tracking-wide">
                    <span className="inline-block w-2 h-2 rounded-full bg-red-500" aria-hidden="true" />
                    INDUSTRIES WE SERVE
                </div>
                <h1 className="text-5xl sm:text-7xl lg:text-8xl xl:text-9xl font-extrabold leading-none tracking-tight drop-shadow-lg">
                    Advancing<br />
                    <span className="text-white">industry.</span>
                </h1>
                <p className="mt-6 text-lg sm:text-xl font-light text-stone-100 drop-shadow-lg max-w-xl">
                    One application at a time. Precision equipment for the industries shaping tomorrow.
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-6">
                    <Link href="/contact" className="group inline-flex items-center justify-center px-6 py-3 font-semibold text-lg bg-transparent border-2 border-white rounded-xl transition-all duration-300 hover:bg-white hover:text-black shadow-lg focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 focus-visible:outline-none">
                        Let&apos;s collaborate <span className="ml-3 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}
