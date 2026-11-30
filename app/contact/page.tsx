import type { Metadata } from "next";
import { sections } from "../industrial-content";
export const metadata: Metadata={title:"Contact"};
export default function Page(){return <><div className="page-intro"><a href="/">HOME</a> / CONTACT</div><div className="" dangerouslySetInnerHTML={{__html:sections.rfq+sections.faq}}/></>}
