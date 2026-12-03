'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

/** One current source only. Never display a poster or older hero while decoding. */
export default function HeroBackgroundVideo({src,className,style}:{src:string;className?:string;style?:CSSProperties}) {
 const ref=useRef<HTMLVideoElement>(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  const video=ref.current;if(!video)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reveal=()=>{if(video.readyState>=2)setReady(true);};
  const sync=()=>{if(document.hidden||motion.matches){video.pause();}else{video.muted=true;void video.play().catch(()=>{});}};
  reveal();sync();
  video.addEventListener('loadeddata',reveal);
  video.addEventListener('canplay',reveal);
  video.addEventListener('playing',reveal);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  return()=>{video.removeEventListener('loadeddata',reveal);video.removeEventListener('canplay',reveal);video.removeEventListener('playing',reveal);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);video.pause();};
 },[src]);
 return <video key={src} ref={ref} src={src} data-hero-video="" data-hero-ready={ready?'true':'false'} autoPlay muted loop playsInline preload="auto" controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" onLoadedData={()=>setReady(true)} onPlaying={()=>setReady(true)} onError={()=>setReady(false)} className={className} style={{...style,opacity:ready?1:0,transition:'opacity 220ms ease',pointerEvents:'none'}}/>;
}
