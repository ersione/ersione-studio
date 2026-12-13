import {test,expect} from '@playwright/test';
// Keep scenery motion from competing with interaction assertions on software-rendered CI.
test.use({reducedMotion:'reduce'});
test('shot remains separate from entry, the study is reachable, and the exit returns to the porch',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.locator('.sky-ready')).toBeVisible();
 await page.getByRole('navigation',{name:'시점 바로가기'}).getByRole('button',{name:'작업실',exact:true}).click();
 await expect(page.locator('.view-note')).toContainText('돌계단');
 await expect(page).not.toHaveURL(/place=house/);
 await page.getByRole('button',{name:'돌계단 걸어보기'}).click();
 await expect(page.locator('.archipelago')).toHaveAttribute('data-tour-mode','walk');
 await expect(page.locator('.sky-bar output')).toHaveAttribute('data-player-y','0');
 await page.keyboard.down('w');
 try{
   await expect.poll(async()=>Number(await page.locator('.sky-bar output').getAttribute('data-player-y')),{timeout:40000}).toBe(1.56);
 }finally{await page.keyboard.up('w');}
 await page.getByRole('navigation',{name:'시점 바로가기'}).getByRole('button',{name:'작업실',exact:true}).click();
 await page.locator('.view-note').getByRole('button',{name:'들어가기'}).click();
 await expect(page.locator('.room canvas')).toBeVisible({timeout:30000});
 await page.getByRole('button',{name:'작업방으로 이동'}).click();
 await expect(page.getByLabel('캐릭터 위치')).toHaveText('작업방');
 await page.getByRole('button',{name:'← 구름섬 지도'}).click();
 await expect(page.locator('.archipelago')).toHaveAttribute('data-tour-shot','house');
 await expect(page.getByLabel('캐릭터 위치')).toHaveAttribute('data-player-x','-0.39');
 expect(errors).toEqual([]);
});
test('fallback on a narrow phone keeps a horizontally scrollable dock and navigation',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{const base=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...a){return type.startsWith('webgl')?null:base.call(this,type,...a);}});
 await page.goto('/');await expect(page.locator('.sky-flat')).toBeVisible();
 const widths=await page.locator('.view-dock').evaluate(el=>[document.documentElement.scrollWidth,innerWidth,el.clientWidth,el.scrollWidth]);
 expect(widths[0]).toBe(widths[1]);expect(widths[3]).toBeGreaterThan(widths[2]);
 await page.getByRole('slider',{name:'시간 이동'}).fill('23');
 await expect(page.locator('.sky-engine canvas')).toHaveAttribute('data-lighting','night');
 await page.getByRole('navigation',{name:'시점 바로가기'}).getByRole('button',{name:'별고리 절벽',exact:true}).click();
 await page.locator('.view-note').getByRole('button',{name:'게임 시작'}).click();
 await expect(page).toHaveURL(/game=starfisher/);
 await expect(page.locator('.campaign')).toBeVisible();
 await page.goBack();
 await expect(page.locator('.sky-flat')).toBeVisible();
});
