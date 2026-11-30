import type { Metadata } from "next";
import { sections } from "../industrial-content";
export const metadata: Metadata={title:"Capabilities"};
export default function Page(){return <><div className="page-intro"><a href="/">HOME</a> / CAPABILITIES</div><div className="" dangerouslySetInnerHTML={{__html:sections.capabilities}}/></>}
