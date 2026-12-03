'use client';
import HeroBackgroundVideo from './HeroBackgroundVideo';
import media from '../additive-manufacturing/media.json';
export default function AdditiveHeroVideo(){
 return <HeroBackgroundVideo src={media.hero.sources[0].src} className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/>;
}
