import { sections } from "./industrial-content";
export default function Home(){return <div dangerouslySetInnerHTML={{__html:Object.values(sections).join("")}}/>}
