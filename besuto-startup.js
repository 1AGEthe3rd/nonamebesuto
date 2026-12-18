// Start independently of WebGL and its imports; never reveal until a frame is ready.
(() => {
 const overlay=document.querySelector('#startup');
 const message=document.querySelector('#startupMessage');
 const retry=document.querySelector('#startupRetry');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const started=performance.now();
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,Math.max(0,ms)));
 let failed=false;
 retry.addEventListener('click',()=>location.reload());
 const watchdog=setTimeout(()=>{
  if(overlay.hidden||failed)return;
  message.textContent='Still loading Besuto…';
  retry.hidden=false;
 },30000);
 window.nnbStartup={
  fail(){
   failed=true;clearTimeout(watchdog);
   overlay.dataset.phase='hold';
   message.textContent='Besuto could not load. Please retry.';
   retry.hidden=false;
  },
  async reveal(activate){
   // Hold completed lockup while models are still loading.
   await wait((reduced?250:15000)-(performance.now()-started));
   if(failed)return;
   overlay.dataset.phase='hold';
   clearTimeout(watchdog);message.textContent='';retry.hidden=true;
   overlay.dataset.phase='fade';
   await wait(reduced?0:450);
   overlay.dataset.phase='reveal';
   await wait(reduced?0:320);
   activate();
   overlay.hidden=true;
   overlay.dataset.phase='ready';
  }
 };
})();
