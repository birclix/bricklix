import { mkdir, writeFile } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const media=JSON.parse(await readFile(path.join(root,'app/additive-manufacturing/media.json'),'utf8'));
const destination=path.join(root,'public','additive-media');
await mkdir(destination,{recursive:true});
const items=[...media.products,...media.materialImages];
const manifest={};
function extension(b){if(b.length<256)return null;if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';if(b.toString('ascii',0,3)==='GIF')return 'gif';return null;}
async function cache(item){
 for(const source of item.images){try{
 const response=await fetch(source,{redirect:'follow',signal:AbortSignal.timeout(8500),headers:{'User-Agent':'Mozilla/5.0 (compatible; BricklixCatalogue/1.0)','Accept':'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8'}});
 if(!response.ok)throw Error('HTTP '+response.status);
 const announced=Number(response.headers.get('content-length')||0);if(announced>12000000)throw Error('image too large');
 const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>12000000)throw Error('image too large');
 const ext=extension(bytes);if(!ext)throw Error('not a supported raster image');
 const filename=item.id+'.'+ext;await writeFile(path.join(destination,filename),bytes);manifest[item.id]='/additive-media/'+filename;
 console.log('[additive media] cached '+item.id+' ('+bytes.length+' bytes)');return;
 }catch(e){console.warn('[additive media] '+item.id+': '+e.message);}}
 console.warn('[additive media] all cache sources failed: '+item.id);
}
let cursor=0;await Promise.all(Array.from({length:6},async()=>{while(cursor<items.length){const item=items[cursor++];await cache(item);}}));
await writeFile(path.join(root,'app/additive-manufacturing/media-cache.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('[additive media] Cached '+Object.keys(manifest).length+'/'+items.length+' photos. Remaining cards use remote photo candidates.');
