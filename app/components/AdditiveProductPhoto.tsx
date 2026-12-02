'use client';
import { useState } from 'react';
import cached from '../additive-manufacturing/media-cache.json';
export default function AdditiveProductPhoto({ id, name, images }: {id:string;name:string;images:string[]}) {
 const local=(cached as Record<string,string>)[id];
 const sources=[...new Set([...(local?[local]:[]),...images])];
 const [index,setIndex]=useState(0);
 const source=sources[index];
 return <div className="relative w-full h-full bg-white overflow-hidden">
 {source ? (
  // eslint-disable-next-line @next/next/no-img-element
  <img key={source} src={source} alt={name} loading="lazy" decoding="async" width={720} height={720} className="w-full h-full object-contain p-5 transition-transform duration-500 group-hover:scale-105" onError={()=>setIndex(i=>i+1)} />
 ) : <div role="img" aria-label={name+' — product photograph unavailable'} className="w-full h-full flex flex-col justify-center items-center text-center px-6 text-stone-500"><span className="text-sm font-semibold text-stone-700">{name}</span><span className="text-xs mt-2">Product photo temporarily unavailable</span></div>}
 </div>;
}
