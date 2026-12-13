import {expect,test} from '@playwright/test';
import {SAVE_KEY} from '../src/deeplight/engine.mjs';

test('the public campaign route starts a dive and keyboard helm, sonar, chart and pause work',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?game=deeplight');
 await expect(page.getByRole('dialog',{name:'등대 아래의 바다'})).toBeVisible();
 await expect(page.locator('.dl h1')).toHaveText('등대 아래의바다');
 await expect(page.getByRole('button',{name:/역류 동굴/})).toBeDisabled();
 await page.getByRole('button',{name:'잠수 시작'}).click();
 await expect(page.locator('.dl-stage')).toHaveAttribute('data-mode','dive');
 await page.keyboard.down('ArrowRight');
 await expect(page.getByRole('progressbar',{name:'산소'})).not.toHaveAttribute('value','100');
 await page.keyboard.up('ArrowRight');
 await page.keyboard.press('Space');
 await expect(page.getByRole('button',{name:'소나 발사'})).toHaveAttribute('aria-disabled','true');
 await page.keyboard.press('m');
 await expect(page.getByRole('heading',{name:'항해 해도'})).toBeFocused();
 await expect(page.getByRole('img',{name:'해도: 서쪽 도크와 발견한 신호'})).toBeVisible();
 const pausedAir=await page.getByRole('progressbar',{name:'산소'}).getAttribute('value');
 await page.keyboard.press('Escape');
 await expect(page.locator('.dl-stage')).toHaveAttribute('data-mode','dive');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('heading',{name:'잠시 정박'})).toBeFocused();
 const hold=await page.getByRole('progressbar',{name:'산소'}).getAttribute('value');
 expect(+hold).toBeLessThanOrEqual(+pausedAir);
 await page.waitForTimeout(300);
 await expect(page.getByRole('progressbar',{name:'산소'})).toHaveAttribute('value',hold);
 await page.getByRole('button',{name:'구름섬 지도'}).click();
 await expect(page).not.toHaveURL(/game=/);
 expect(errors).toEqual([]);
});

test('360px touch layout, saved log and upgrade survive a campaign reload',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,viewport:{width:360,height:780},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({cleared:['reef'],logs:['r1','rArchive'],upgrades:[]}));},{key:SAVE_KEY});
 await page.goto('/?game=deeplight');
 await expect(page.getByRole('button',{name:/역류 동굴/})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:/보조 산소 탱크/}).tap();
 await expect(page.getByText(/설치 완료: 보조 산소 탱크/)).toBeVisible();
 await page.reload();
 await expect(page.getByText(/설치 완료: 보조 산소 탱크/)).toBeVisible();
 await page.getByRole('button',{name:/항해 일지 2건/}).tap();
 await expect(page.getByRole('heading',{name:'산호 아래 편지'})).toBeVisible();
 await page.getByRole('button',{name:'관측소로 돌아가기'}).tap();
 await page.getByRole('button',{name:'잠수 시작'}).tap();
 for(const name of ['왼쪽 이동','위로 이동','아래로 이동','오른쪽 이동','소나 발사','조사 또는 도크 연결']){
  const box=await page.getByRole('button',{name}).boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(360);expect(box.height).toBeGreaterThanOrEqual(44);
 }
 const helm=await page.getByRole('button',{name:'오른쪽 이동'}).boundingBox();
 const cdp=await context.newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:helm.x+helm.width/2,y:helm.y+helm.height/2}]});
 await expect(page.getByRole('progressbar',{name:'산소'})).not.toHaveAttribute('value','135');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.getByRole('button',{name:'소나 발사'}).tap();
 await expect(page.getByRole('button',{name:'소나 발사'})).toHaveAttribute('aria-disabled','true');
 await page.getByRole('button',{name:'해도 열기'}).tap();
 await expect(page.getByRole('heading',{name:'항해 해도'})).toBeVisible();
 await expect(page.locator('.dl-stage')).toHaveCSS('overflow','hidden');
 expect(errors).toEqual([]);
 await context.close();
});
