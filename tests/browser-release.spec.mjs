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
