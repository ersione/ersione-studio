import {expect,test} from '@playwright/test';
import {LEVELS,SAVE_KEY,rotate,evaluate} from '../src/garden/engine.js';
const grid=p=>p.getByRole('group',{name:/물길 퍼즐/});
const moves=p=>p.locator('[data-garden-moves]');
test('map lock, keyboard rotation, undo, hint, pause, and reload resume',async({page})=>{
  await page.goto('/?game=garden');
  await expect(page.locator('.sg-pin')).toHaveCount(12);
  await page.getByRole('button',{name:/02 한 줄기, 두 꽃 잠김/}).click();
  await expect(page.getByRole('button',{name:'이전 구역부터 복원해 주세요'})).toBeDisabled();
  await page.getByRole('button',{name:/01 잃어버린 별씨/}).click();
  await page.getByRole('button',{name:'복원 시작'}).click();
  await expect(grid(page).locator('[tabindex="0"]')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(moves(page)).toHaveText('1수');
  await page.keyboard.press('z');
  await expect(moves(page)).toHaveText('0수');
  await page.getByRole('button',{name:'힌트'}).click();
  await grid(page).locator('.sg-tile-hint').click();
  await expect(moves(page)).toHaveText('1수');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading',{name:'잠깐 쉬어가기'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading',{name:'잠깐 쉬어가기'})).toBeHidden();
  await page.reload();
  await page.getByRole('button',{name:'이어서 복원하기'}).click();
  await expect(moves(page)).toHaveText('1수');
  await page.getByRole('button',{name:'재시작'}).click();
  await page.getByRole('button',{name:'처음부터',exact:true}).click();
  await expect(moves(page)).toHaveText('0수');
  await page.getByRole('button',{name:'별빛 정원 닫기'}).click();
  await expect(page.locator('dialog.campaign')).toHaveCount(0);
});

test('all twelve reference circuits are playable through the actual game',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?game=garden');
  await expect(page.locator('.sg-pin')).toHaveCount(12);
  if(process.env.GARDEN_SHOTS)await page.screenshot({path:process.env.GARDEN_SHOTS+'/garden-map-desktop.png',animations:'disabled'});
  await page.getByRole('button',{name:'복원 시작'}).click();
  for(const l of LEVELS){
    await expect(page.getByRole('heading',{name:l.name,exact:true})).toBeVisible();
    let s=l.start;
    for(const t of l.tiles){
      while(s[t.i]!==0&&!evaluate(l,s).solved){
        const dir=s[t.i]<t.period-s[t.i]?-1:1;
        await page.locator('[data-tile="'+t.i+'"]').click(dir===1?{}:{modifiers:['Shift']});
        s=rotate(l,s,t.i,dir);
      }
      if(evaluate(l,s).solved)break;
    }
    await expect(page.locator('.sg-win')).toBeVisible();
    if(process.env.GARDEN_SHOTS&&l.id===12)await page.screenshot({path:process.env.GARDEN_SHOTS+'/garden-finale-desktop.png',animations:'disabled'});
    if(l.id<LEVELS.length)await page.getByRole('button',{name:'다음 구역'}).click();
  }
  await expect(page.getByRole('heading',{name:'하늘섬에 별이 돌아왔어요'})).toBeVisible();
  await page.getByRole('button',{name:'지도 보기',exact:true}).click();
  await expect(page.locator('.sg-campaign-count strong')).toHaveText('12 / 12 구역');
  expect(errors).toEqual([]);
});

test.describe('touch display',()=>{
  test.use({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  test('map and final 9 by 7 circuit fit; touch controls work',async({page})=>{
    await page.goto('/?game=garden');
    await expect(page.locator('.sg-pin')).toHaveCount(12);
    const fit=()=>page.locator('.sg-game').evaluate(el=>el.scrollWidth<=el.clientWidth);
    expect(await fit()).toBe(true);
    if(process.env.GARDEN_SHOTS)await page.screenshot({path:process.env.GARDEN_SHOTS+'/garden-map-mobile.png',animations:'disabled'});
    await page.getByRole('button',{name:'복원 시작'}).tap();
    await page.getByRole('button',{name:'힌트'}).tap();
    await page.locator('.sg-tile-hint').tap();
    await expect(moves(page)).toHaveText('1수');
    expect(await fit()).toBe(true);
    const best=Object.fromEntries(LEVELS.slice(0,-1).map(l=>[l.id,l.par]));
    await page.evaluate(([key,value])=>localStorage.setItem(key,JSON.stringify({best:value})),[SAVE_KEY,best]);
    await page.reload();
    await page.getByRole('button',{name:'복원 시작'}).tap();
    await expect(page.getByRole('group',{name:'물길 퍼즐 9열 7행'})).toBeVisible();
    expect(await fit()).toBe(true);
    if(process.env.GARDEN_SHOTS)await page.screenshot({path:process.env.GARDEN_SHOTS+'/garden-play-mobile.png',animations:'disabled'});
  });
});
