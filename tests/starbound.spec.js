import {expect,test} from '@playwright/test';
import {CARDS,SAVE_KEY,newRun,reduceRun,reachable} from '../src/starbound/engine.js';

const route='/?game=starbound';
const launchOptions={...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']};
const open=page=>page.locator('.sb-root');
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
const waitSave=(page,phase)=>expect.poll(async()=>(await saved(page))?.phase).toBe(phase);
test.use({launchOptions});

async function fixture(page,run){
 await page.addInitScript(({key,run})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(run));
 },{key:SAVE_KEY,run});
}

test('Studio campaign keyboard controls, active-combat continuation, reward draft and route forks',async({page},info)=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const seed=newRun({seed:1,captain:'cassia'});
 await fixture(page,seed);
 await page.goto(route);
 const game=open(page);
 await expect(game.getByRole('heading',{name:'별무리 원정대',exact:true})).toBeVisible();
 await expect(game.getByRole('img',{name:'별자리를 품은 거대한 고래 아래를 지나는 원정선'})).toBeVisible();
 await page.screenshot({path:info.outputPath('starbound-cover.png'),animations:'disabled'});
 await game.getByRole('button',{name:/원정 이어하기/}).click();
 await game.getByTestId('sb-destination-battle').click();
 await waitSave(page,'combat');
 await expect(game.getByRole('heading',{name:'성도 포식자',exact:true})).toBeVisible();
 await expect(game.locator('.sb-intent')).toContainText('꼬리 휩쓸기');
 const current=await saved(page);
 const attack=current.combat.hand.findIndex(c=>CARDS[c.id].type==='attack');
 expect(attack).toBeGreaterThanOrEqual(0);
 await page.keyboard.press(String(attack+1));
 await expect.poll(async()=>(await saved(page)).combat.hp).toBeLessThan(26);
 await game.getByTestId('sb-hand-0').focus();
 await page.keyboard.press('Space');
 await expect.poll(async()=>(await saved(page)).combat.turn).toBe(2);
 await page.keyboard.press('h');
 await expect(game.getByRole('dialog',{name:'원정 안내'})).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(game.getByRole('dialog',{name:'원정 안내'})).toHaveCount(0);
 await expect(game.getByRole('heading',{name:'성도 포식자',exact:true})).toBeVisible();
 const checkpoint=await saved(page);
 await page.reload();
 await game.getByRole('button',{name:/원정 이어하기/}).click();
 await waitSave(page,'combat');
 expect(await saved(page)).toEqual(checkpoint);
 await page.screenshot({path:info.outputPath('starbound-encounter.png'),animations:'disabled'});
 for(let tries=0;tries<33;tries++){
   const s=await saved(page);
   if(s.phase!=='combat')break;
   const attacks=s.combat.hand.map((c,index)=>({index,card:CARDS[c.id]})).filter(x=>x.card.type==='attack'&&x.card.cost<=s.combat.energy).sort((a,b)=>b.card.fx.hit-a.card.fx.hit);
   if(attacks.length)await game.getByTestId('sb-hand-'+attacks[0].index).click();
   else await game.getByRole('button',{name:/턴 종료/}).click();
   await expect.poll(async()=>(await saved(page)).combat.serial).toBeGreaterThan(s.combat.serial);
 }
 await expect(game.getByRole('heading',{name:'별빛 전리품'})).toBeVisible();
 const prize=CARDS[(await saved(page)).choices.cards[0]].name;
 await game.getByRole('button',{name:prize+' 획득'}).click();
 await waitSave(page,'map');
 await expect(game.getByRole('heading',{name:'별자리 항로'})).toBeVisible();
 await expect(game.locator('.sb-destination')).toHaveCount(3);
 expect((await saved(page)).deck).toHaveLength(11);
 await game.getByRole('button',{name:/덱과 유물/}).click();
 await expect(game.getByRole('dialog',{name:'항해 기록부'}).getByText(prize,{exact:true}).first()).toBeVisible();
 await game.getByRole('button',{name:'기록부 닫기'}).click();
 await game.getByRole('button',{name:'게임 나가기'}).click();
 await expect(game).not.toBeVisible();
 expect(errors).toEqual([]);
});

test.describe('Starbound mobile touch',()=>{
 test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 test('starts a fresh expedition, scrolls the hand, plays a card and ends a turn',async({page},info)=>{
  await page.goto(route);
  const game=open(page);
  await game.getByRole('button',{name:/유라/}).tap();
  await game.getByRole('button',{name:'새 원정 출항'}).tap();
  await waitSave(page,'map');
  expect((await saved(page)).captain).toBe('yura');
  await game.getByTestId('sb-destination-battle').tap();
  await waitSave(page,'combat');
  const hand=game.locator('.sb-hand');
  const dimensions=await hand.evaluate(el=>[el.scrollWidth,el.clientWidth]);
  expect(dimensions[0]).toBeGreaterThan(dimensions[1]);
  await expect(game.getByRole('button',{name:/턴 종료/})).toBeInViewport();
  const card=game.getByTestId('sb-hand-4');
  await card.scrollIntoViewIfNeeded();
  await expect.poll(()=>hand.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
  await card.tap();
  await expect.poll(async()=>(await saved(page)).played).toBe(1);
  await game.getByRole('button',{name:/턴 종료/}).tap();
  await expect.poll(async()=>(await saved(page)).combat.turn).toBe(2);
  expect(await game.evaluate(el=>el.scrollWidth)).toBe(390);
  await page.screenshot({path:info.outputPath('starbound-touch.png'),animations:'disabled'});
 });
});

function battleFixture(boss=false){
 const run=newRun({seed:23});
 if(!boss){
  const active=reduceRun(run,{type:'enter',id:reachable(run)[0]});
  active.hp=1;
  active.combat.block=0;
  return active;
 }
 const path=[run.map[0][0].id];
 for(let col=1;col<=5;col++){
  path.push(run.map[col].find(n=>run.map[col-1].find(x=>x.id===path.at(-1)).next.includes(n.id)).id);
 }
 run.path=path;run.node=path.at(-1);
 const active=reduceRun(run,{type:'enter',id:'6-1'});
 active.combat.hp=6;
 active.combat.hand=[{id:'cut',upgrade:false}];
 return active;
}

test('victory updates the Studio completion log and supports same-seed retry',async({page})=>{
 const setup=battleFixture(true);
 await fixture(page,setup);
 await page.goto(route);
 const game=open(page);
 await game.getByRole('button',{name:/원정 이어하기/}).click();
 await expect(game.getByRole('heading',{name:'무광왕'})).toBeVisible();
 await expect(game.locator('.sb-intent')).toContainText('광폭화');
 await game.getByTestId('sb-hand-0').click();
 await expect(game.getByRole('heading',{name:'항로를 되찾았다'})).toBeVisible();
 await waitSave(page,'victory');
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ers-studio-constellation-v1'))||[])).toContain('starbound');
 await game.getByRole('button',{name:'같은 항로 재도전'}).click();
 await expect(game.getByRole('heading',{name:'별자리 항로'})).toBeVisible();
 await waitSave(page,'map');
 expect((await saved(page)).seed).toBe(setup.seed);
});

test('a lost expedition can return to captain selection and start a different campaign',async({page})=>{
 await fixture(page,battleFixture());
 await page.goto(route);
 const game=open(page);
 await game.getByRole('button',{name:/원정 이어하기/}).click();
 await game.getByRole('button',{name:/턴 종료/}).click();
 await expect(game.getByRole('heading',{name:'별불이 꺼졌다'})).toBeVisible();
 await waitSave(page,'defeat');
 await game.getByRole('button',{name:/선장과 난이도 선택/}).click();
 await game.getByRole('button',{name:/오렌/}).click();
 await game.getByRole('button',{name:'도전',exact:true}).click();
 await game.getByRole('button',{name:'새 원정 출항'}).click();
 await waitSave(page,'map');
 expect((await saved(page)).captain).toBe('oren');
 expect((await saved(page)).difficulty).toBe('uncharted');
});
