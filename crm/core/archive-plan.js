const ARCHIVE_PART_BYTES=3*1024*1024;
const ARCHIVE_FILE_LIMIT=32*1024*1024;
const ARCHIVE_TOTAL_LIMIT=96*1024*1024;
const ARCHIVE_GROUPS={
  cnc:{id:'amf-cnc-cmm',ref:'AMF-CNC-CMM',title:'AMF · CNC and CMM',stage:'Quoted'},
  printing:{id:'amf-3d-printing',ref:'AMF-3D',title:'AMF · 3D Printing',stage:'Awarded'}
};
function archiveEntry(path){
  if(typeof path!=='string'||path.length>500||/[\\\x00-\x1f\x7f]/.test(path))return null;
  const pieces=path.split('/');
  if(pieces.length<2||pieces.length>5||pieces.some(s=>!s||s==='.'||s==='..'))return null;
  const [folder,sub]=pieces,title=pieces.at(-1);
  const extension=title.split('.').at(-1).toLowerCase();
  if(!['pdf','docx'].includes(extension)||title.length>218)return null;
  const group=/3d[\s_-]*print/i.test(title+' '+sub)?'printing':'cnc';
  if(folder==='FINAL QUOTATONS FOR AMF')return {title,extension,kind:'Customer quotation',group,contact:'AMF'};
  if(folder==='VENDOR QOUTES'&&pieces.length>=4){
    const known=new Map([['DTS','DTS'],['INTERA TRADE','Intera Trade'],['PAK MECHATRONICS','Park Mechatronics'],['SELJUK','Seljuk Traders']]);
    const supplier=known.get(pieces[2])||pieces[2];
    return {title,extension,kind:'Vendor quote',group,contact:supplier.slice(0,140)};
  }
  if(folder==='RFQ')return {title,extension,kind:'RFQ sent',group,contact:''};
  if(folder==='APPROVED CONTRACTS B_W BRICKLIX AND AMF'&&extension==='pdf')
    return {title,extension,kind:'Signed contract',group,contact:'AMF'};
  if(folder==='Letterhead'&&/^Bricklix_Official_Blank_Letterhead\.(pdf|docx)$/i.test(title))
    return {title,extension,kind:'Letterhead',group:'',contact:''};
  return null;
}
export { ARCHIVE_PART_BYTES, ARCHIVE_FILE_LIMIT, ARCHIVE_TOTAL_LIMIT, ARCHIVE_GROUPS, archiveEntry };
