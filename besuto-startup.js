// Keep startup visible until the application reports readiness.
(() => {
 const overlay=document.querySelector('#startup');
 const message=document.querySelector('#startupMessage');
 const retry=document.querySelector('#startupRetry');
 const lockup=document.querySelector('#introLockup');
 const meter=document.createElement('div');
 meter.style.cssText='width:76%;margin:24px auto 0;color:#fff;font:600 13px system-ui;text-align:center';
 const bar=document.createElement('progress');
 bar.max=100;bar.value=0;bar.setAttribute('aria-label','Loading progress');
 bar.style.cssText='display:block;width:100%;height:8px;accent-color:#39ff14;margin:0 0 8px';
 const label=document.createElement('span');
 meter.append(bar,label);lockup.append(meter);
 const started=performance.now();
 let failed=false;
 function progress(n){bar.value=n;label.textContent=n+'%';}
 progress(0);
 const timer=setInterval(()=>progress(Math.min(95,Math.floor(95*(1-Math.exp(-(performance.now()-started)/3500))))),100);
 retry.addEventListener('click',()=>location.reload());
 const watchdog=setTimeout(()=>{
  if(overlay.hidden||failed)return;
  message.textContent='Still loading Besuto…';retry.hidden=false;
 },30000);
 window.nnbStartup={
  fail(){
   failed=true;clearInterval(timer);clearTimeout(watchdog);
   overlay.dataset.phase='hold';
   message.textContent='Besuto could not load. Please retry.';retry.hidden=false;
  },
  async reveal(activate){
   if(failed)return;
   clearInterval(timer);clearTimeout(watchdog);
   progress(100);message.textContent='';retry.hidden=true;
   await new Promise(resolve=>setTimeout(resolve,250));
   activate();overlay.hidden=true;overlay.dataset.phase='ready';
  }
 };
})();
