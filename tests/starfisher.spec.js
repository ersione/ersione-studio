import {expect,test} from '@playwright/test';
import {SAVE_KEY} from '../src/starfisher/engine.mjs';

test('Starfisher’s public route, keyboard grapple, pause and return to the islands',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?game=starfisher');
  await expect(page.getByRole('heading',{name:'별을 낚는 아이',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:/CHAPTER 03.*달의 심장/})).toBeDisabled();
  await page.getByRole('button',{name:'별빛 찾기 시작'}).click();
  await expect(page.getByRole('heading',{name:'여명의 관측소'})).toBeVisible();
  await expect(page.getByLabel('별빛 액션 화면')).toBeFocused();
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('Space');
  await expect(page.getByRole('status')).toContainText('실을 놓으면');
  await page.keyboard.up('Space');
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('p');
  await expect(page.getByRole('button',{name:'계속하기'})).toBeFocused();
  const time=await page.locator('.sf-score').innerText();
  await page.waitForTimeout(320);
  expect(await page.locator('.sf-score').innerText()).toBe(time);
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('별빛 액션 화면')).toBeFocused();
  await page.getByRole('button',{name:'구름섬 지도'}).click();
  await expect(page).not.toHaveURL(/game=/);
  expect(errors).toEqual([]);
});

test('checkpoint survives actual browser reload and leaves later chapters selectable',async({page})=>{
  await page.addInitScript(key=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      active:1,unlocked:1,checkpoints:[0,3,0],stars:[0,7,0],at:[null,{time:95.2,falls:2},null],
      best:[{time:26.2,falls:0},null,null],
    }));
  },SAVE_KEY);
  await page.goto('/?game=starfisher');
  await page.getByRole('button',{name:'등불부터 이어하기'}).click();
  await expect(page.getByRole('heading',{name:'폭풍의 해협'})).toBeVisible();
  await expect(page.locator('.sf-score')).toContainText('01:35');
  await expect(page.locator('.sf-score')).toContainText('/ 7 별빛');
  await expect(page.getByRole('status')).toContainText('저장한 등불부터');
  await page.reload();
  await expect(page.getByRole('button',{name:'등불부터 이어하기'})).toBeVisible();
  await expect(page.getByRole('button',{name:/CHAPTER 01.*여명의 관측소/})).toBeEnabled();
});

test.describe('mobile touch',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  test('fits the portrait viewport and accepts two simultaneous touch controls',async({page})=>{
    await page.goto('/?game=starfisher');
    await page.getByRole('button',{name:'별빛 찾기 시작'}).tap();
    const move=page.getByRole('button',{name:'오른쪽',exact:true});
    const hook=page.getByRole('button',{name:'갈고리',exact:true});
    await expect(move).toBeVisible();
    await expect(hook).toBeVisible();
    const area=el=>el.boundingBox();
    const a=await area(move),b=await area(hook);
    expect(a.x+a.width).toBeLessThan(b.x);
    expect(b.y+b.height).toBeLessThan(844);
    const cdp=await page.context().newCDPSession(page);
    const point=(box,id)=>({x:box.x+box.width/2,y:box.y+box.height/2,id});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(a,1),point(b,2)]});
    await expect(page.getByRole('status')).toContainText('실을 놓으면');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    expect(await page.locator('.sf-root').evaluate(el=>el.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  });
});
