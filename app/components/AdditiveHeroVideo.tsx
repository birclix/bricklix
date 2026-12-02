'use client';
import { useEffect, useRef } from 'react';
import media from '../additive-manufacturing/media.json';
export default function AdditiveHeroVideo(){
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
   const video=ref.current;if(!video)return;
   const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>{if(motion.matches||document.hidden){video.pause();return;} video.muted=true;void video.play().catch(()=>{});};
   sync();motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
   return()=>{motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};
 },[]);
 return <video ref={ref} autoPlay muted loop playsInline controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" poster={media.hero.poster} preload="metadata" className="absolute inset-0 -z-20 h-full w-full object-cover object-center pointer-events-none motion-reduce:opacity-60">{media.hero.sources.map(s=><source key={s.src} src={s.src} type={s.type}/>)}</video>;
}
