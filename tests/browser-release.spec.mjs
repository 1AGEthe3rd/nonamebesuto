import {test,expect} from '@playwright/test';
test('gym starts and survives viewport changes',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/suite-2021-space.html',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#startup')).toBeHidden({timeout:65000});
 await expect(page.locator('canvas').first()).toBeVisible();
 await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w');
 for(const [width,height] of [[390,844],[844,390],[1280,720]]){await page.setViewportSize({width,height});await page.waitForTimeout(500);await expect(page.locator('canvas').first()).toBeVisible();}
 expect(errors).toEqual([]);
});

test('extended rendering remains responsive',async({page})=>{
 test.setTimeout(240000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000/suite-2021-space.html',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#startup')).toBeHidden({timeout:65000});
 const samples=[];
 for(let i=0;i<12;i++){
  await page.keyboard.down(i%2?'a':'w');await page.waitForTimeout(400);await page.keyboard.up(i%2?'a':'w');
  await page.waitForTimeout(9600);
  samples.push(await page.evaluate(async()=>{const start=performance.now();await new Promise(r=>requestAnimationFrame(r));return {frameWaitMs:performance.now()-start,heap:performance.memory?.usedJSHeapSize??null,canvases:document.querySelectorAll('canvas').length};}));
 }
 console.log('STABILITY_SAMPLES',JSON.stringify(samples));
 expect(samples.every(s=>s.frameWaitMs<2000&&s.canvases===samples[0].canvases)).toBe(true);
 expect(errors).toEqual([]);
});
