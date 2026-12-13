import {test,expect} from '@playwright/test';

test.use({reducedMotion:'reduce'});
import {campaignInfo,retiredRoutes} from '../src/world/campaigns.js';

test('all new campaigns open from their islands without script errors',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /^webgl/.test(k)?null:get.call(this,k,...a);};});
  for(const {id,name,short} of campaignInfo.filter(g=>g.id!=='windward')){
    await page.goto('/');
    await expect(page.locator('.sky-ready')).toBeVisible();
    await page.getByRole('navigation',{name:'시점 바로가기'}).getByRole('button',{name:short,exact:true}).click();
    await page.locator('.view-note').getByRole('button',{name:'게임 시작'}).click();
    await expect(page).toHaveURL(new RegExp('[?&]game='+id+'$'));
    const game=page.getByRole('dialog',{name,exact:true});
    await expect(game).toBeVisible();
    await expect(game.getByRole('heading',{level:1}).first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test('old bookmarks resolve to replacements, not deleted game bundles',async({page})=>{
  for (const [old,id] of Object.entries(retiredRoutes)){
    await page.goto('/?game='+old);
    await expect(page).toHaveURL(new RegExp('[?&]game='+id+'$'));
    await expect(page.locator('.campaign')).toHaveAttribute('aria-label',campaignInfo.find(g=>g.id===id).name);
  }
});
test('the new world keeps the themed controls in a narrow viewport',async({browser})=>{
  const context=await browser.newContext({viewport:{width:360,height:820},hasTouch:true});
  const page=await context.newPage();
  await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /^webgl/.test(k)?null:get.call(this,k,...a);};});
  await page.goto('/');
  await expect(page.locator('.sky-flat.sky-ready')).toBeVisible({timeout:18000});
  await expect(page.getByRole('heading',{name:'일곱 개의 모험'})).toBeVisible();
  const ui=page.getByRole('group',{name:'구름섬 시간'});
  await ui.getByRole('button',{name:'시간 정지'}).tap();
  await expect(ui.getByRole('button',{name:'시간 재생'})).toBeVisible();
  await ui.getByRole('slider',{name:'시간 이동'}).fill('0');
  await expect(ui.locator('time')).toHaveText('00:00');
  await ui.getByRole('button',{name:'시스템 시간'}).tap();
  await expect(ui.getByRole('button',{name:'시스템 시간'})).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await context.close();
});
