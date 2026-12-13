import {test,expect} from '@playwright/test';

test.use({reducedMotion:'reduce'});
test('the new islands expose all three games and keep the main world reachable',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('.sky-ready')).toBeVisible({timeout:20000});
  for(const [view,id,name,begin,pause,exit] of [
    ['폭풍 요새','skydefense','구름 방벽','공세 1 시작','일시정지',/구름섬 지도|나가기|닫기/],
    ['랠리 협곡','cloudracer','구름 협곡 랠리','출발하기','일시정지',/구름섬 지도/],
    ['운석 분지','starsurvival','운석의 밤','관측소 출격','일시정지',/^나가기$/]
  ]){
    await page.getByRole('navigation',{name:'시점 바로가기'}).getByRole('button',{name:view,exact:true}).click();
    await page.locator('.view-note').getByRole('button',{name:'게임 시작'}).click();
    await expect(page).toHaveURL(new RegExp('[?&]game='+id+'$'));
    const game=page.getByRole('dialog',{name,exact:true});
    await game.getByRole('button',{name:begin,exact:true}).click();
    await expect(game.getByRole('button',{name:pause,exact:true}).first()).toBeEnabled();
    await game.getByRole('button',{name:exit}).first().click();
    await expect(page.locator('.sky-ready')).toBeVisible({timeout:20000});
  }
  expect(errors).toEqual([]);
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
