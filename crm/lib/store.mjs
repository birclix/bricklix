const filename='crm/state-v1.json';
export function emptyState(){return {events:[],accounts:{},calendar:'',credential:null,delivery:{},job:{},version:1};}
const loadBlob=()=>import('@vercel/blob');
export async function readState() {
  const {get}=await loadBlob();
  const blob=await get(filename,{access:'private',useCache:false,headers:{'accept-encoding':'identity'}});
  if (!blob) return {state:emptyState(),etag:null};
  if(blob.statusCode!==200 || !blob.blob?.etag || !blob.stream) throw Error('Private store returned an unexpected response.');
  const state=await new Response(blob.stream).json();
  if(state.version!==1 || !Array.isArray(state.events)) throw Error('Invalid workspace data format.');
  return {state,etag:blob.blob.etag};
}
export async function mutate(change) {
  const {put,head,BlobNotFoundError,BlobPreconditionFailedError,BlobAlreadyExistsError}=await loadBlob();
  for(let attempt=0;attempt<5;attempt++) {
    // The Blob API's metadata ETag identifies the stored bytes. The CDN's
    // response ETag can instead identify a representation of those bytes.
    // Read metadata first, then bypass the CDN. A later change makes the
    // conditional write fail even if it was visible in the body read.
    let meta;
    try {meta=await head(filename);}
    catch(e){if(!(e instanceof BlobNotFoundError))throw e;}
    const {state,etag:readTag}=await readState(),etag=meta?.etag;
    if(meta&&!etag)throw Error('Private store metadata did not have a version.');
    if(Boolean(meta)!==Boolean(readTag))continue;
    const result=await change(state);
    if (result?.unchanged) return result.value;
    const raw=JSON.stringify(state);
    if(Buffer.byteLength(raw)>3_500_000)throw Error('Workspace size limit reached. Contact your administrator.');
    try {
      await put(filename,raw,{access:'private',addRandomSuffix:false,
        contentType:'application/json',cacheControlMaxAge:60,
        ...(etag?{allowOverwrite:true,ifMatch:etag}:{allowOverwrite:false})});
      return result?.value;
    } catch(e) {
      if(!(e instanceof BlobPreconditionFailedError) && !(BlobAlreadyExistsError && e instanceof BlobAlreadyExistsError) &&
       !(e?.name==='BlobError'&&String(e.message).includes('already exists'))) throw e;
      await new Promise(resolve=>setTimeout(resolve,40+60*attempt+Math.random()*80));
    }
  }
  throw Error('Several changes arrived together. Refresh and try again.');
}

