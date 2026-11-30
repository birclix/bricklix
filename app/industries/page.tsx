import type { Metadata } from "next";
import { sections } from "../industrial-content";
export const metadata: Metadata={title:"Industries"};
export default function Page(){return <><div className="page-intro"><a href="/">HOME</a> / INDUSTRIES</div><div className="" dangerouslySetInnerHTML={{__html:sections.industries}}/></>}
