const archiveUpload={items:[],busy:false};
function archiveSection(state){
 const active=state.archive?.letterhead;
 return '<section class="panel pad archive-section"><h2>AMF document archive</h2>'+
  '<p>File original RFQs, vendor documents, quotations and signed AMF contracts from the Drive ZIP.</p>'+
  '<p>'+pill(active?'Official letterhead active':'Letterhead not activated',active?'p4':'p2')+'</p>'+
  (active?'<div class="actions">'+openSource('/api/archive-download?id='+encodeURIComponent(active.pdf),'Blank PDF letterhead')+
  openSource('/api/archive-download?id='+encodeURIComponent(active.docx),'Blank Word letterhead')+'</div>':'')+
  (info.canImportArchive?'<form id="archive-import"><label class="field">Drive archive (.zip)<input id="archive-zip" type="file" accept=".zip,application/zip" required></label>'+
  '<div id="archive-preview" aria-live="polite"></div><button class="btn primary" type="submit" disabled>Import selected archive</button>'+
  '<p id="archive-progress" role="status"></p></form>':'')+'</section>';
}
function readArchive(buffer){
 let size=0,count=0;
 const entries=self.fflate.unzipSync(new Uint8Array(buffer),{filter:item=>{
   if(!archiveEntry(item.name))return false;
   size+=item.originalSize;count++;
   if(item.originalSize<1||item.originalSize>ARCHIVE_FILE_LIMIT||count>120||size>ARCHIVE_TOTAL_LIMIT)
     throw Error('The archive exceeds the supported number or size of documents.');
   return true;
 }});
 return Object.entries(entries).map(([path,bytes])=>({path,bytes,...archiveEntry(path)}));
}
async function archiveRequest(action,data,params=''){
 const raw=action==='part';
 const response=await fetch('/api/archive-'+action+params,{method:data?'POST':'GET',credentials:'same-origin',
   headers:data?{'content-type':raw?'application/octet-stream':'application/json'}:{},body:data?(raw?data:JSON.stringify(data)):undefined});
 let result;try{result=await response.json();}catch{}
 if(!response.ok)throw Error(result?.error||'Archive storage is temporarily unavailable.');
 return result;
}
const archiveHash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
let archiveCommit=Promise.resolve();
async function uploadArchiveFile({bytes,path}){
 const sha=await archiveHash(bytes);
 const base='?sha='+sha,size=bytes.byteLength;
 if((await archiveRequest('exists',null,base)).exists)return {id:'archive-'+sha,existing:true};
 const parts=[];
 for(let offset=0,index=0;offset<size;offset+=ARCHIVE_PART_BYTES,index++){
   const chunk=bytes.subarray(offset,offset+ARCHIVE_PART_BYTES),partSha=await archiveHash(chunk);
   const query=base+'&size='+size+'&part='+index;
   if(!(await archiveRequest('part',null,query+'&partSha='+partSha)).exists){
     const uploaded=await archiveRequest('part',chunk,query);
     if(uploaded.partSha!==partSha)throw Error('The stored part did not match the selected file.');
   }
   parts.push(partSha);
 }
 const filing=archiveCommit.then(()=>archiveRequest('file',{path,sha,size,parts}));
 archiveCommit=filing.catch(()=>{});
 return filing;
}
document.addEventListener('change',async ev=>{
 const el=ev.target;
 if(el.id!=='archive-zip'||archiveUpload.busy)return;
 archiveUpload.items=[];
 const form=el.form,preview=form.querySelector('#archive-preview'),submit=form.querySelector('button');
 submit.disabled=true;preview.textContent='';
 if(!el.files[0])return;
 try{
  if(el.files[0].size>64*1024*1024)throw Error('Choose a ZIP smaller than 64 MB.');
  archiveUpload.items=readArchive(await el.files[0].arrayBuffer());
  if(!archiveUpload.items.length)throw Error('No matching commercial documents were found.');
  const counts=new Map();
  for(const item of archiveUpload.items)counts.set(item.kind,(counts.get(item.kind)||0)+1);
  preview.innerHTML='<ul>'+Array.from(counts,([type,count])=>'<li>'+E(type)+' · '+count+'</li>').join('')+'</ul>';
  submit.disabled=false;
 }catch(e){preview.textContent=e.message;}
});
document.addEventListener('submit',async ev=>{
 const form=ev.target;
 if(form.id!=='archive-import')return;
 ev.preventDefault();
 if(archiveUpload.busy||!archiveUpload.items.length)return;
 archiveUpload.busy=true;
 const button=form.querySelector('button'),zip=form.querySelector('input[type="file"]'),status=form.querySelector('#archive-progress');
 button.disabled=true;zip.disabled=true;
 form.querySelector('.archive-errors')?.remove();
 const items=archiveUpload.items,selection={},errors=[],queue=items.slice();
 let done=0,added=0,existing=0;
 const update=()=>{status.textContent='Processed '+done+' of '+items.length+' files · '+added+' new · '+existing+' already filed'+(errors.length?' · '+errors.length+' pending':'');};
 update();
 async function worker(){
   for(let item;(item=queue.shift());){
     try{
       const result=await uploadArchiveFile(item);
       if(result.existing)existing++;else added++;
       if(item.kind==='Letterhead')selection[item.extension]=result.id;
     }catch(e){errors.push(item.title+' · '+e.message);}
     finally{done++;update();}
   }
 }
 try{
   await Promise.all([worker(),worker(),worker()]);
   if(selection.pdf&&selection.docx){
     try{await archiveRequest('activate',selection);}catch(e){errors.push('Letterhead · '+e.message);}
   }
   if(errors.length){
     const list=document.createElement('ul');list.className='notice error archive-errors';
     for(const error of errors){const item=document.createElement('li');item.textContent=error;list.append(item);}
     status.insertAdjacentElement('afterend',list);
     toast('Some files are pending. Select Import again to retry.');
     return;
   }
   archiveUpload.items=[];
   await refresh();
   commercial.view='Filed records';
   await loadCommercial();
   toast(added+' files imported · '+existing+' already present'+(selection.pdf&&selection.docx?' · Official letterhead active':''));
 }finally{archiveUpload.busy=false;button.disabled=!archiveUpload.items.length;zip.disabled=false;}
});
