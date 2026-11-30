import type { Metadata } from "next";
import { sections } from "../industrial-content";
export const metadata: Metadata={title:"Equipment"};
export default function Page(){return <><div className="page-intro"><a href="/">HOME</a> / EQUIPMENT</div><div className="" dangerouslySetInnerHTML={{__html:sections.equipment}}/></>}
