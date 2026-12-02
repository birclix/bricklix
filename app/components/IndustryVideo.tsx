'use client';

import { useEffect, useRef } from 'react';

export const industryMedia = {
  "manufacturing": {
    "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261202_054807_e59b2768-ebca-48f3-a385-4fe2bec53630.mp4",
    "caption": "CNC component machining",
    "generated": true
  },
  "institutions": {
    "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261202_054807_85a9a8c8-8bd9-49ab-a07c-64ffd42f8134.mp4",
    "caption": "Technical equipment evaluation",
    "generated": true
  },
  "education": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a4/Denford_Novaturn_CNC_Lathe_%28video%29_-_Nottingham_Hackspace.webm/Denford_Novaturn_CNC_Lathe_%28video%29_-_Nottingham_Hackspace.webm.480p.vp9.webm",
    "poster": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Denford_Novaturn_CNC_Lathe_%28video%29_-_Nottingham_Hackspace.webm/640px--Denford_Novaturn_CNC_Lathe_%28video%29_-_Nottingham_Hackspace.webm.jpg",
    "caption": "Practical CNC lathe demonstration",
    "generated": false
  },
  "research": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/41/3D_printing_on_replicator_2.webm/3D_printing_on_replicator_2.webm.480p.vp9.webm",
    "poster": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/3D_printing_on_replicator_2.webm/640px--3D_printing_on_replicator_2.webm.jpg",
    "caption": "Additive manufacturing prototype",
    "generated": false
  },
  "commercial": {
    "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3J6KgGrUH6pDKxK9GXUcw0AS5j9/hf_20261202_054807_d4542f35-208a-4164-81d9-84d37a94fad0.mp4",
    "caption": "Sheet-metal fabrication",
    "generated": true
  }
} as const;

export default function IndustryVideo({ sector }: { sector: keyof typeof industryMedia }) {
  const ref = useRef<HTMLVideoElement>(null);
  const media = industryMedia[sector];

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const sync = () => {
      if (!motion.matches && visible && !document.hidden) {
        video.muted = true;
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: [0, 0.25] });
    observer.observe(video);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [sector]);

  return (
    <video ref={ref} src={media.src} poster={'poster' in media ? media.poster : undefined}
      muted loop playsInline preload="metadata" controls={false}
      disablePictureInPicture disableRemotePlayback tabIndex={-1}
      aria-label={media.caption}
      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
    />
  );
}
