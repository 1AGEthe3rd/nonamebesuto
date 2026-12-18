// Install once in the application shell. The shell owns gameplay and audio.
const domains={'1age.world':'world','northleftchef.com':'nlc','nonamebesuto.com':'nnb'};
let active;
export function explore({app,base='/geography/',params={},venue=null,suspendControls,restoreControls}){
 const expected=domains[location.hostname.replace(/^www\./,'')];
 if(!Object.values(domains).includes(app)||(expected?app!==expected:!['localhost','127.0.0.1'].includes(location.hostname)))throw Error('Unexpected application origin');
 if(active)return active;
 const url=new URL(app+'/',new URL(base,location.href));
 if(url.origin!==location.origin)throw Error('Geography must use the application origin');
 for(const [key,value] of new URLSearchParams(params)){
  if(['region','place','headwear','nlcGrade','route'].includes(key))url.searchParams.set(key,value);
 }
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe'),back=document.createElement('button');
 dialog.style.cssText='padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#102933';
 back.textContent='Return to '+({nlc:'NorthLeftChef',nnb:'NNB',world:'1AGE World'})[app];
 back.style.cssText='display:block;width:100%;height:48px;background:#102933;color:white;font:600 16px system-ui;border:none';
 frame.title='Regional explorer';frame.style.cssText='display:block;border:none;width:100%;height:calc(100% - 48px)';
 if(venue){
  if(!url.searchParams.has('region'))url.searchParams.set('region','pdx');
  const local=new URL('/hq1/',location.origin);local.search=new URL(venue,location.href).search;local.searchParams.set('app',app);
  const regions=document.createElement('button');regions.textContent='Regional explorer';regions.style.cssText=back.style.cssText;
  back.style.width=regions.style.width='50%';regions.style.float='right';dialog.append(regions);
  regions.onclick=()=>{frame.src=url.href;regions.remove();back.style.width='100%'};
  frame.onload=()=>{try{if(['/', '/index.html','/suite-2021-space.html'].includes(frame.contentWindow.location.pathname))close()}catch{close()}};
  frame.src=local.href;
 }else frame.src=url.href;
 const previous=document.activeElement;
 function close(){
  if(active!==close)return;
  active=null;dialog.close();dialog.remove();
  try{restoreControls()}finally{previous?.focus()}
 }
 if(typeof suspendControls!=='function'||typeof restoreControls!=='function')throw Error('Supply application control hooks');
 back.onclick=close;dialog.onclose=close;
 dialog.append(back,frame);
 document.exitPointerLock?.();
 suspendControls();active=close;
 try{document.body.append(dialog);dialog.showModal()}catch(error){close();throw error}
 return close;
}
