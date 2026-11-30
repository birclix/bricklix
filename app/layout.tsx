import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { header, footer } from "./industrial-content";
export const metadata: Metadata={metadataBase:new URL("https://www.bricklix.com"),title:{default:"Bricklix | Industrial Equipment & Engineering Procurement",template:"%s | Bricklix"},description:"Industrial machinery, CNC machines, CMMs, 3D printing and strategic equipment procurement in Pakistan.",icons:{icon:"/logo1.svg"},openGraph:{type:"website",siteName:"Bricklix (Pvt.) Ltd.",title:"Bricklix | Industrial Equipment & Engineering Procurement",description:"Engineering progress. Delivering precision."},robots:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main-content">Skip to main content</a><div dangerouslySetInnerHTML={{__html:header}}/><main id="main-content">{children}</main><div dangerouslySetInnerHTML={{__html:footer}}/><Script src="/industrial-rfq.js" strategy="afterInteractive"/></body></html>}
