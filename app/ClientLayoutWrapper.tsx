"use client";
import { useEffect, useState } from 'react';
import LoadingScreen from './components/loader';

export default function ClientLayoutWrapper(){
 const [loading,setLoading]=useState(true);
 const [leaving,setLeaving]=useState(false);
 useEffect(()=>{
  const started=performance.now();
  const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const minimumDisplayMs=reducedMotion?900:2600;
  const fadeMs=reducedMotion?0:900;
  let closed=false;
  let fadeTimer:ReturnType<typeof setTimeout>|undefined;
  const release=()=>{if(closed)return;closed=true;setLeaving(true);fadeTimer=setTimeout(()=>setLoading(false),fadeMs+30);};
  const check=()=>{
   const videos=Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-hero-video]'));
   const settled=videos.every(video=>video.dataset.heroReady==='true'||video.error!==null);
   if(performance.now()-started>=minimumDisplayMs&&document.readyState!=='loading'&&settled)release();
  };
  const poll=setInterval(check,80);
  const timeout=setTimeout(release,6500);
  check();
  return()=>{clearInterval(poll);clearTimeout(timeout);if(fadeTimer)clearTimeout(fadeTimer);};
 },[]);
 return loading?<LoadingScreen leaving={leaving}/>:null;
}
