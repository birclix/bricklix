import { createHash } from 'node:crypto';
import { applyChange } from '../core/model.js';
import { ARCHIVE_PART_BYTES, ARCHIVE_FILE_LIMIT, ARCHIVE_GROUPS, archiveEntry } from '../core/archive-plan.js';
import { portfolio } from './records.mjs';
import { mutate, readState } from './store.mjs';

const shaPattern=/^[a-f0-9]{64}$/;
const filePattern=/^archive-[a-f0-9]{64}$/;
const mime={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
const partPath=(sha,i,checksum)=>'crm/archive/v1/'+sha+'/'+i+'-'+checksum;
const loadBlob=()=>import('@vercel/blob');
const partCount=size=>Math.ceil(size/ARCHIVE_PART_BYTES);
const partSize=(size,i)=>Math.min(ARCHIVE_PART_BYTES,size-i*ARCHIVE_PART_BYTES);
const fileOf=(state,id)=>state.commercial?.files?.[id]||state.archiveTemplates?.[id];
export class ArchiveError extends Error {}
export function requireArchive(ok,message){if(!ok)throw new ArchiveError(message);}
function integer(value,min,max){
  const n=Number(value);
  requireArchive(value!==null&&value!==''&&Number.isSafeInteger(n)&&n>=min&&n<=max,'Invalid file size or part number.');
  return n;
}
function identity(sha,size){
  requireArchive(typeof sha==='string'&&shaPattern.test(sha),'Invalid file checksum.');
  return {sha,size:integer(size,1,ARCHIVE_FILE_LIMIT)};
}
const checksum=bytes=>createHash('sha256').update(bytes).digest('hex');

export async function hasPart(params){
  const {sha,size}=identity(params.get('sha'),params.get('size'));
  const index=integer(params.get('part'),0,partCount(size)-1),partSha=params.get('partSha');
  requireArchive(typeof partSha==='string'&&shaPattern.test(partSha),'Invalid archive part checksum.');
  const {head,BlobNotFoundError}=await loadBlob();
  try {
    const part=await head(partPath(sha,index,partSha));
    return {exists:part.size===partSize(size,index)};
  }catch(e){
    if(e instanceof BlobNotFoundError)return {exists:false};
    throw e;
  }
}
export async function uploadPart(req,params){
  const {sha,size}=identity(params.get('sha'),params.get('size'));
  const index=integer(params.get('part'),0,partCount(size)-1),expected=partSize(size,index);
  requireArchive(req.headers.get('content-type')==='application/octet-stream','Choose an archive file part.');
  const reader=req.body?.getReader();
  requireArchive(reader,'Choose an archive file part.');
  const chunks=[];let received=0;
  for(;;){
    const part=await reader.read();
    if(part.done)break;
    received+=part.value.length;
    if(received>expected){
      await reader.cancel();
      throw new ArchiveError('The file part exceeds its expected size.');
    }
    chunks.push(part.value);
  }
  requireArchive(received===expected,'The file part is incomplete.');
  const bytes=Buffer.concat(chunks),partSha=checksum(bytes),{put}=await loadBlob();
  await put(partPath(sha,index,partSha),bytes,{
    access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/octet-stream',cacheControlMaxAge:60
  });
  return {partSha};
}
async function getPart(file,i){
  const {get}=await loadBlob(),part=await get(partPath(file.sha,i,file.parts[i]),{access:'private',useCache:false});
  requireArchive(part?.statusCode===200&&part.stream,'Upload every file part before filing.');
  return part.stream;
}
async function* readParts(file){
  for(let i=0;i<partCount(file.size);i++){
    const stream=await getPart(file,i);
    let length=0;
    for await(const chunk of stream){length+=chunk.length;yield chunk;}
    requireArchive(length===partSize(file.size,i),'The file part has the wrong size. Reimport the archive.');
  }
}
async function verifyFile(file,extension){
  const digest=createHash('sha256');let lead=Buffer.alloc(0);
  for await(const chunk of readParts(file)){
    if(lead.length<5)lead=Buffer.concat([lead,Buffer.from(chunk).subarray(0,5-lead.length)]);
    digest.update(chunk);
  }
  const marker=extension==='pdf'?lead.toString('ascii')==='%PDF-':lead.subarray(0,4).equals(Buffer.from([80,75,3,4]));
  requireArchive(marker,'The file does not match its PDF or Word extension.');
  requireArchive(digest.digest('hex')===file.sha,'The file checksum did not match. Reimport the archive.');
}
export const archiveView=state=>({letterhead:state.letterhead||null});
export async function archiveExists(sha){
  identity(sha,1);
  const {state}=await readState();
  return {exists:Boolean(fileOf(state,'archive-'+sha))};
}
function ensureOpportunity(state,group,email,at){
  const target=ARCHIVE_GROUPS[group];
  const existing=portfolio(state.events).find(d=>d.id===target.id||d.ref===target.ref||d.title.toLowerCase()===target.title.toLowerCase());
  if(existing)return existing.id;
  const cmd={id:target.id,key:'archive-import-'+group,action:'opportunity',version:0,data:{
    title:target.title,client:'AMF',ref:target.ref,channel:'Commercial',stage:target.stage,owner:email,estimate:0,
    notes:'Historical opportunity for the AMF archive. Refer to the filed quotation and contract originals.'
  }};
  applyChange(null,cmd,email,at);
  state.events.push({cmd,who:email,at});
  return target.id;
}
export async function fileArchive(input,email){
  const entry=identity(input?.sha,input?.size),meta=archiveEntry(input?.path);
  requireArchive(meta,'Choose a recognized AMF archive document or official letterhead.');
  const {sha,size}=entry,id='archive-'+sha,parts=input.parts;
  if((await archiveExists(sha)).exists)return {id,existing:true};
  requireArchive(Array.isArray(parts)&&parts.length===partCount(size)&&parts.every(p=>typeof p==='string'&&shaPattern.test(p)),
    'Upload every part before filing.');
  await verifyFile({...entry,parts},meta.extension);
  return mutate(state=>{
    if(fileOf(state,id))return {unchanged:true,value:{id,existing:true}};
    const {title,kind,extension,group,contact}=meta,at=new Date().toISOString();
    const file={id,sha,size,parts,extension,title,at,kind,filedBy:email,filedAt:at,
      url:'/api/archive-download?id='+id,source:'Archive',direction:'Imported',contact,attachments:[],summary:''};
    if(kind==='Letterhead'){
      requireArchive(size<1024*1024,'Use a letterhead below 1 MB.');
      (state.archiveTemplates||={})[id]=file;
    }else{
      const commercial=state.commercial??={queue:{},files:{},drafts:{},folders:[],lastScan:'',scanErrors:[],driveCursors:{}};
      commercial.files[id]={...file,deal:ensureOpportunity(state,group,email,at)};
    }
    return {value:{id,existing:false}};
  });
}
export async function archiveBytes(file){
  const chunks=[];
  for await(const chunk of readParts(file))chunks.push(chunk);
  return Buffer.concat(chunks);
}
export async function downloadArchive(id,headers){
  requireArchive(typeof id==='string'&&filePattern.test(id),'Choose a filed archive document.');
  const {state}=await readState(),file=fileOf(state,id);
  requireArchive(file,'Choose a filed archive document.');
  const first=await getPart(file,0);
  const iterator=(async function*(){
    yield* first;
    for(let i=1;i<partCount(file.size);i++)yield* await getPart(file,i);
  })();
  const stream=new ReadableStream({
    async pull(controller){
      try{
        const part=await iterator.next();
        if(part.done)controller.close();else controller.enqueue(part.value);
      }catch(e){controller.error(e);}
    },
    cancel(){return iterator.return();}
  });
  const name=file.title.replace(/[^a-zA-Z0-9 ._()-]/g,'_');
  return new Response(stream,{headers:{...headers,'content-type':mime[file.extension],
    'content-disposition':'attachment; filename="'+name+'"','content-length':String(file.size)}});
}
