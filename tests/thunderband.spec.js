import {expect,test} from '@playwright/test';
import {buildScore,SAVE_KEY} from '../src/thunderband/score.mjs';

const url='/?game=thunderband';
const game=page=>page.locator('.tb-root');
const phase=page=>game(page).locator('.tb-track-caption');
const button=(page,name)=>game(page).getByRole('button',{name});
const saveOf=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
const advance=(page,ms)=>page.evaluate(n=>{window.__tbNow+=n;},ms);
const launchOptions={...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']};
test.use({launchOptions});

async function virtualSilence(page){
 await page.addInitScript(key=>{
  window.__tbNow=1000;
  Object.defineProperty(performance,'now',{configurable:true,value:()=>window.__tbNow});
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,muted:true}));
 },SAVE_KEY);
}
async function notesByKeyboard(page,chapter,movement=0,timing=0){
 const score=buildScore(chapter,movement);
 let last=0;
 for(const note of score.notes){
  const at=Math.round(note.at*1000)+timing;
  if(at!==last)await advance(page,at-last);
  await page.keyboard.press(note.lane===0?'f':'j');
  last=at;
 }
 await advance(page,Math.ceil(score.end*1000)-last+220);
}

test('Studio route plays all six movements, tracks chord/inversion, restores second movement after reload, and earns its journal badge',async({page},info)=>{
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await virtualSilence(page);await page.goto(url);
 await expect(game(page).getByRole('heading',{name:'천둥의 악단'})).toBeVisible();
 await expect(button(page,/거울 극장/)).toBeDisabled();
 await page.screenshot({path:info.outputPath('thunderband-cover.png')});
 await button(page,'대결 시작').click();
 await expect(phase(page)).toContainText('준비');
 await notesByKeyboard(page,0,0);
 await expect(game(page).getByRole('heading',{name:'첫 악장을 마쳤어요'})).toBeVisible();
 expect((await saveOf(page)).checkpoint.movement).toBe(1);
 await page.reload();
 await button(page,'2악장부터 이어하기').click();
 await expect(game(page).getByText('황동의 대답',{exact:false})).toBeVisible();
 await notesByKeyboard(page,0,1);
 await expect(game(page).getByRole('heading',{name:'대결에서 이겼어요'})).toBeVisible();
 await button(page,'다음 대결 시작').click();
 await expect(game(page).getByRole('heading',{name:'거울무희 마라'})).toBeVisible();
 await notesByKeyboard(page,1,0);
 await button(page,'두 번째 악장 연주').click();
 await notesByKeyboard(page,1,1);
 await button(page,'다음 대결 시작').click();
 await expect(game(page).getByRole('heading',{name:'폭풍지휘자 템페스트'})).toBeVisible();
 await notesByKeyboard(page,2,0);
 await button(page,'두 번째 악장 연주').click();
 await notesByKeyboard(page,2,1);
 await expect(game(page).getByRole('heading',{name:'천둥이 음악이 되었다'})).toBeVisible();
 const progress=await saveOf(page);
 expect(progress.records.map(r=>r.accuracy)).toEqual([100,100,100]);
 expect(progress.crowned).toBe(true);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ers-studio-constellation-v1'))||[])).toContain('thunderband');
 await button(page,'게임 나가기').click();
 await expect(game(page)).not.toBeVisible();
 expect(errors).toEqual([]);
});

test('Practice identifies late input, offers calibration and retries a failed encounter without unlocking a boss',async({page})=>{
 await virtualSilence(page);await page.goto(url);
 await button(page,'박자 연습').click();
 await notesByKeyboard(page,'practice',0,80);
 await expect(game(page).getByRole('heading',{name:'박자 연습 완료'})).toBeVisible();
 await expect(game(page).getByText(/80 ms 늦었어요/)).toBeVisible();
 await button(page,'이 보정 적용').click();
 await expect(button(page,'보정 적용됨')).toBeDisabled();
 expect((await saveOf(page)).offset).toBe(80);
 await button(page,'연주회로 돌아가기').click();
 await game(page).getByText('조작법과 입력 보정').click();
 await expect(game(page).getByRole('slider',{name:/입력 보정/})).toHaveValue('80');
 await button(page,'대결 시작').click();
 await advance(page,40000);
 await expect(game(page).getByRole('heading',{name:'다시 맞춰 볼까요?'})).toBeVisible();
 expect((await saveOf(page)).unlocked).toBe(0);
 await button(page,'이 악장 다시 연주').click();
 await expect(phase(page)).toContainText('준비');
});

test('Web Audio is absent on entry, starts only on explicit play, and schedules beats ahead',async({page})=>{
 await page.addInitScript(()=>{
  window.__tbAudio={contexts:0,starts:[],stopNow:0};
  const Context=window.AudioContext;
  const start=OscillatorNode.prototype.start,stop=OscillatorNode.prototype.stop;
  OscillatorNode.prototype.start=function(t){
   window.__tbAudio.starts.push(t-this.context.currentTime);
   return start.apply(this,arguments);
  };
  OscillatorNode.prototype.stop=function(t){
   if(t===undefined)window.__tbAudio.stopNow++;
   return stop.apply(this,arguments);
  };
  window.AudioContext=class extends Context{constructor(){super();window.__tbAudio.contexts++;}};
 });
 await page.goto(url);
 await expect(button(page,'대결 시작')).toBeVisible();
 expect(await page.evaluate(()=>window.__tbAudio)).toEqual({contexts:0,starts:[],stopNow:0});
 await button(page,'대결 시작').click();
 await expect.poll(()=>page.evaluate(()=>window.__tbAudio.starts.filter(ms=>ms>.025).length)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>window.__tbAudio.contexts)).toBe(1);
 await button(page,'소리 켜짐').click();
 await expect(button(page,'소리 꺼짐')).toHaveAttribute('aria-pressed','true');
});

test.describe('phone pads',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 test('touch drum hits, keyboard pause freezes time, and both pads fit in viewport',async({page},info)=>{
  await virtualSilence(page);await page.goto(url);
  await button(page,'박자 연습').tap();
  const left=button(page,/왼북 치기/),right=button(page,/오른북 치기/);
  await expect(left).toBeInViewport();await expect(right).toBeInViewport();
  const score=buildScore('practice');
  const first=Math.round(score.notes[0].at*1000);
  await advance(page,first-180);
  await page.screenshot({path:info.outputPath('thunderband-phone.png')});
  await page.keyboard.press('Escape');
  await expect(button(page,'연주 계속')).toBeFocused();
  await advance(page,25000);
  await expect(button(page,'연주 계속')).toBeVisible();
  await button(page,'연주 계속').tap();
  await advance(page,180);
  await left.tap();
  await expect(game(page).locator('.tb-combo')).toContainText('×1');
  await advance(page,Math.round(score.notes[1].at*1000)-first);
  await right.tap();
  await expect(game(page).locator('.tb-combo')).toContainText('×2');
  expect(await game(page).evaluate(el=>el.scrollWidth)).toBe(390);
 });
});
