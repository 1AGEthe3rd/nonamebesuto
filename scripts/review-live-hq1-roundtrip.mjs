import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const require=createRequire(join(process.env.PLAYWRIGHT_ROOT,'package.json'));
const {chromium}=require('playwright');
const out=process.env.NNB_SCREENSHOTS;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const hq1='https://1age.space/hq1/',venue='hq1-nnb-gym',returnUrl=hq1+'?return='+venue;
try{
 for(const spec of [{name:'desktop',width:1280,height:720,touch:false},{name:'portrait',width:390,height:844,touch:true},{name:'landscape',width:844,height:390,touch:true}]){
  const ctx=await browser.newContext({viewport:{width:spec.width,height:spec.height},hasTouch:spec.touch,deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const act=async locator=>spec.touch?locator.tap():locator.click();
  try{
   const response=await page.goto(returnUrl,{waitUntil:'domcontentloaded',timeout:60000});
   assert.ok(response?.ok(),'Live HQ1 HTTP response '+response?.status());
   await page.locator('#district canvas').waitFor({state:'visible',timeout:45000});
   const entry=page.locator('#venue-entry');await entry.waitFor({state:'visible',timeout:45000});
   const map=page.locator('#hq1-map');await map.waitFor({state:'visible',timeout:45000});
   const destination=new URL(await entry.getAttribute('href'),page.url());
   assert.equal(destination.origin,'https://nonamebesuto.com');
   assert.equal(destination.searchParams.get('from'),'hq1');assert.equal(destination.searchParams.get('venue'),venue);
   await act(map);await page.locator('#hq1-map-panel canvas').waitFor({state:'visible'});await page.screenshot({path:join(out,spec.name+'-live-hq1-map.png')});await act(map);
   await act(entry);await page.waitForURL(u=>u.origin==='https://nonamebesuto.com'&&u.searchParams.get('venue')===venue,{timeout:60000});
   await page.locator('canvas').first().waitFor({state:'visible',timeout:45000});
   const exit=page.locator('#hq1-exit');await exit.waitFor({state:'visible',timeout:45000});
   assert.equal(await exit.getAttribute('href'),returnUrl);
   await page.screenshot({path:join(out,spec.name+'-live-nnb-gym.png')});
   // Exercise the actual proximity interaction on arrival, not a synthetic redirect.
   if(spec.touch)await act(page.locator('#interact'));else await page.keyboard.press('e');
   await page.waitForURL(u=>u.origin==='https://1age.space'&&u.searchParams.get('return')===venue,{timeout:60000});
   await page.locator('#venue-entry').waitFor({state:'visible',timeout:45000});await page.locator('#hq1-map').waitFor({state:'visible'});
   assert.equal(await page.locator('#hq1-map-panel').isVisible(),false);
   assert.match(await page.locator('#venue-entry').getAttribute('href'),/venue=hq1-nnb-gym/);
   await page.screenshot({path:join(out,spec.name+'-live-return.png')});
   assert.deepEqual(errors,[],spec.name+' browser exceptions');console.log(spec.name+': LIVE HQ1 → NNB → HQ1 proximity round trip passed');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
