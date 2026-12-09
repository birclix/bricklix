import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
const read=async path=>(await readFile(new URL(path,import.meta.url),'utf8')).replace(/\r\n?/g,'\n');
const [template,style,model,app,views,setup,planner,commercial,operationsStyle,archivePlan,archiveClient,fflate,workbench,workbenchCss]=await Promise.all([
 './ui/index.html','./ui/style.css','./core/model.js','./ui/app.js','./ui/views.js','./ui/setup.js','./ui/planner.js','./ui/commercial.js','./ui/operations.css','./core/archive-plan.js','./ui/archive.js','./node_modules/fflate/umd/index.js','./ui/workbench.js','./ui/workbench.css'
].map(read));
const client=[model.replace(/export \{[^}]+\};\s*$/, ''),fflate,archivePlan.replace(/export \{[^}]+\};\s*$/, ''),planner,commercial,workbench,app,views,setup,archiveClient].join('\n');
new Script(client);
const dashboard=template.replace('/*STYLE*/',()=>style+'\n'+operationsStyle+'\n'+workbenchCss).replace('/*MODEL*/\n/*APP*/',()=>client);
if(!dashboard.includes(client)) throw Error('Dashboard compilation did not match source.');
const hash=createHash('sha256').update(client).digest('base64');
await writeFile(new URL('./lib/dashboard.mjs',import.meta.url),'export const dashboard = '+JSON.stringify(dashboard)+';\nexport const scriptHash = '+JSON.stringify(hash)+';\n');



