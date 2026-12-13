import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';

async function saveArt(locator,out,vector=false){
  const b64=await locator.evaluate(async (el,vector)=>{
    let canvas=el;
    if(vector){
      canvas=document.createElement('canvas');
      canvas.width=1000;canvas.height=558;
      const image=new Image();
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(el));
      await image.decode();
      canvas.getContext('2d').drawImage(image,0,0,1000,558);
    }
    return canvas.toDataURL('image/webp',.93).split(',')[1];
  },vector);
  const bytes=Buffer.from(b64,'base64');
  expect(bytes.length).toBeGreaterThan(5000);
  await writeFile('public/'+out+'.webp',bytes);
}
test('generate orthographic world and house previews, game artwork and social card',async({page})=>{
  test.skip(process.env.UPDATE_ASSETS!=='1','Explicit asset update only');
  await page.addInitScript(()=>localStorage.setItem('studio-lighting-mode','day'));
  await page.setViewportSize({width:1460,height:940});
  await page.goto('/?capture=sky');
  await expect(page.locator('.sky-map')).toHaveClass(/sky-ready/);
  await page.addStyleTag({content:'.sky-map{width:1460px;height:940px}'});
  const world=page.locator('.sky-engine canvas');
  await expect(world).toHaveAttribute('width','1460');
  await page.waitForTimeout(400);
  await saveArt(world,'sky-base');
  await page.setViewportSize({width:1200,height:960});
  for(const [route,file] of [['place=house','room-preview'],['capture=house','house-base']]){
    await page.goto('/?'+route);
    await expect(page.locator('.room canvas')).toBeVisible();
    await page.addStyleTag({content:'.house-toolbar,.player-hud,.movement-pad,.reset,.house-controls,.room-hint{visibility:hidden}.room{width:1080px;height:680px}'});
    await page.waitForTimeout(900);
    await page.locator('.room canvas').screenshot({path:'public/'+file+'.png'});
  }
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/?game=windward');
  await expect(page.locator('.ww canvas')).toBeVisible();
  await page.waitForTimeout(600);
  await saveArt(page.locator('.ww canvas'),'flight');
  await page.goto('/?game=garden');
  await expect(page.locator('.sg-map-art')).toBeVisible();
  await saveArt(page.locator('.sg-map-art'),'bloom',true);
  await page.setViewportSize({width:1200,height:630});
  await page.goto('/scripts/og-card.html');
  await page.locator('img').evaluate(img=>img.decode());
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'public/og-image.png'});
});
