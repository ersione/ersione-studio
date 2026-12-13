import {expect,test} from '@playwright/test';
import {LEVELS,SAVE_KEY} from '../src/railway/engine.js';
const route=(page,i)=>page.locator(`[data-rail-route="${i}"]`);
const station=(page,id)=>page.locator(`[data-rail-station="${id}"]`);
const steps=page=>page.getByRole('button',{name:'1분씩 진행',exact:true});
const plan=[
 [['ABC',0]], [['ABCD',0]], [['ABC',2],['CEF',0]], [['ABCD',0],['CEF',0]],
 [['AHCB',0],['CEF',2]], [['ABG',2],['GDE',0],['EI',0]],
 [['JBCG',0],['AHCE',2],['IEFD',2]], [['JAHC',0],['FDGC',0],['CEI',0]],
];
test('locked missions, keyboard construction, help pause and reload resume',async({page})=>{
 await page.goto('/?game=railway');
 await expect(page.locator('[data-rail-level]')).toHaveCount(8);
 await page.locator('[data-rail-level="3"]').click();
 await expect(page.getByRole('button',{name:'이전 운행을 먼저 완료하세요'})).toBeDisabled();
 await page.locator('[data-rail-level="1"]').click();
 await page.getByRole('button',{name:'운행 준비'}).click();
 await expect(station(page,'A')).toBeFocused();
 await page.keyboard.press('Enter');
 await page.keyboard.press('ArrowUp');
 await expect(station(page,'B')).toBeFocused();
 await page.keyboard.press('Enter');
 await page.keyboard.press('ArrowDown');
 await expect(station(page,'C')).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.locator('[data-rail-budget]')).toHaveText('4 / 4');
 await page.keyboard.press('Backspace');
 await expect(page.locator('[data-rail-budget]')).toHaveText('2 / 4');
 await page.keyboard.press('Enter');
 await steps(page).click();
 await expect(page.locator('[data-rail-minute]')).toHaveText('01 / 07분');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('heading',{name:'운행 일시정지'})).toBeVisible();
 await page.keyboard.press('Escape');
 await page.reload();
 await page.getByRole('button',{name:'이어서 운행'}).click();
 await expect(page.locator('[data-rail-minute]')).toHaveText('01 / 07분');
 await steps(page).click();
 await expect(page.locator('[data-rail-delivered]')).toHaveText('2 / 4');
 await page.getByRole('button',{name:'구름 급행 닫기'}).click();
 await expect(page.locator('dialog.campaign')).toHaveCount(0);
});

test('play all 8 days through the railway controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?game=railway');
 await page.getByRole('button',{name:'운행 준비'}).click();
 for(const [i,l] of LEVELS.entries()){
  await expect(page.getByRole('heading',{name:l.name,exact:true})).toBeVisible();
  for(const [j,[stops,offset]] of plan[i].entries()){
   await route(page,j).click();
   for(const s of stops)await station(page,s).click();
   if(offset)await page.getByRole('group',{name:'출발 시차'}).getByRole('button',{name:offset+'분',exact:true}).click();
  }
  for(let n=0;n<l.minutes;n++){
   if(await page.locator('.rail-overlay').isVisible())break;
   await steps(page).click();
  }
  await expect(page.getByRole('img',{name:'우편 인장 3개'})).toBeVisible();
  if(i<LEVELS.length-1)await page.getByRole('button',{name:'다음 운행'}).click();
 }
 await expect(page.getByRole('heading',{name:'하늘섬을 모두 이었어요'})).toBeVisible();
 await page.getByRole('button',{name:'철도 일지',exact:true}).click();
 await expect(page.locator('.rail-campaign-head')).toContainText('8 / 8');
 await expect(page.locator('.rail-campaign-head')).toContainText('24 / 24');
 expect(errors).toEqual([]);
});

test('automatic trains move on a timer, pause without advancing, and resume at double speed',async({page})=>{
 await page.goto('/?game=railway');
 await page.getByRole('button',{name:'운행 준비'}).click();
 for(const s of 'ABC')await station(page,s).click();
 await page.clock.install();
 await page.getByRole('button',{name:'운행 시작'}).click();
 await expect(page.locator('[data-rail-minute]')).toHaveText('01 / 07분');
 await expect(page.locator('.rail-map animateMotion')).toHaveCount(1);
 await page.getByRole('button',{name:'운행 멈춤'}).click();
 await page.clock.runFor(2000);
 await expect(page.locator('[data-rail-minute]')).toHaveText('01 / 07분');
 await page.getByRole('button',{name:'운행 속도 1배'}).click();
 await page.getByRole('button',{name:'자동 운행'}).click();
 await page.clock.runFor(1500);
 await expect(page.getByRole('heading',{name:'모든 우편이 도착했어요'})).toBeVisible();
});

test.describe('touch dispatch at 320px',()=>{
 test.use({viewport:{width:320,height:753},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 test('fit, fail, and retry with correct route',async({page})=>{
  await page.goto('/?game=railway');
  const fit=()=>page.locator('.rail-game').evaluate(el=>el.scrollWidth<=el.clientWidth);
  expect(await fit()).toBe(true);
  await page.getByRole('button',{name:'운행 준비'}).tap();
  await station(page,'A').tap();await station(page,'B').tap();
  await steps(page).tap();await steps(page).tap();
  await expect(page.getByRole('heading',{name:'마지막 열차를 놓쳤어요'})).toBeVisible();
  await page.getByRole('button',{name:'배치 고치기'}).tap();
  await station(page,'C').tap();
  for(let i=0;i<5;i++)await steps(page).tap();
  await expect(page.getByRole('heading',{name:'모든 우편이 도착했어요'})).toBeVisible();
  expect(await fit()).toBe(true);
  const raw=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
  expect(raw.records['1']).toBe(3);
 });
});
