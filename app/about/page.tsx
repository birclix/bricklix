import type { Metadata } from "next";
import { sections } from "../industrial-content";
export const metadata: Metadata={title:"About"};
export default function Page(){return <><div className="page-intro"><a href="/">HOME</a> / ABOUT</div><div className="page-about" dangerouslySetInnerHTML={{__html:sections.about}}/></>}
