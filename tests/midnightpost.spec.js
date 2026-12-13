import {expect,test} from '@playwright/test';
import {CASES,SAVE_KEY} from '../src/midnightpost/engine.js';

test.use({viewport:{width:1440,height:940},reducedMotion:'reduce'});

const point=(page,id)=>page.locator(`[data-mp-clue="${id}"]`);
const stage=(page,id)=>page.locator(`[data-mp-stage="${id}"]`);
const scene=(page,id)=>page.locator(`[data-mp-scene="${id}"]`);
const finding=(page,id)=>page.locator(`[data-mp-finding="${id}"]`);
const finish=(page,c)=>page.getByRole('button',{name:c.id==='signal'?'신호 송신':'보고서 봉인',exact:true});
async function go(page){
  await page.goto('/?game=midnightpost');
  await expect(page.locator('.mp-game')).toBeVisible();
}
async function gather(page,c){
  for(const s of c.scenes){
    await scene(page,s.id).click();
    for(const e of c.clues.filter(g=>g.scene===s.id)){
      await point(page,e.id).click();
      await expect(page.getByRole('heading',{name:e.name,exact:true})).toBeFocused();
    }
  }
}
async function fill(page,c){
  for(const f of c.findings){
    const field=finding(page,f.id);
    await field.locator(`input[value="${f.correct}"]`).check();
    for(const id of f.proof) await field.locator(`[data-mp-proof="${id}"]`).click();
  }
}
test('plays all three cases on the Studio route and awards the delivery badge',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await go(page);
  await page.locator('[data-mp-file="signal"]').click();
  await expect(page.getByRole('button',{name:'잠긴 사건'})).toBeDisabled();
  await page.locator('[data-mp-file="missing"]').click();
  await page.getByRole('button',{name:'수사 시작'}).click();
  for(const [i,c] of CASES.entries()){
    await expect(page.getByRole('heading',{name:c.title,exact:true})).toBeVisible();
    await gather(page,c);
    await expect(page.locator('[data-mp-found]')).toHaveText('6 / 6');
    await stage(page,'compare').click();
    for(const id of c.findings[0].proof)await page.locator(`[data-mp-compare="${id}"]`).click();
    await expect(page.locator('.mp-relation')).toHaveText(c.findings[0].relation);
    await stage(page,'report').click();
    await fill(page,c);
    await finish(page,c).click();
    if(i<CASES.length-1){
      await expect(page.getByRole('heading',{name:'사건을 해결했습니다'})).toBeFocused();
      await page.getByRole('button',{name:'다음 사건 수사'}).click();
    }
  }
  await expect(page.getByRole('heading',{name:'북부등대에 편지가 닿았습니다'})).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ers-studio-constellation-v1'))||[])).toContain('midnightpost');
  await page.getByRole('button',{name:'사건 기록철',exact:true}).click();
  await expect(page.locator('.mp-counter')).toContainText('3 / 3');
  await page.locator('[data-mp-file="missing"]').click();
  await page.getByRole('button',{name:'사건 다시 수사'}).click();
  await expect(page.locator('[data-mp-found]')).toHaveText('0 / 6');
  await page.getByRole('button',{name:'하늘섬 지도'}).click();
  await expect(page.locator('dialog.campaign')).toHaveCount(0);
  expect(errors).toEqual([]);
});
test('gives specific contradiction and proof feedback; draft, settings, and unlocks survive reload',async({page})=>{
  const c=CASES[0];
  await go(page);
  await page.getByRole('button',{name:'수사 시작'}).click();
  await point(page,'dispatch').focus();
  await page.keyboard.press('ArrowRight');
  await expect(point(page,'schedule')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading',{name:'수정 시간표',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(point(page,'schedule')).toBeFocused();
  await gather(page,c);
  await stage(page,'report').click();
  await finding(page,'departure').locator('input[value="departed"]').check();
  await finish(page,c).click();
  await expect(finding(page,'departure')).toContainText('장부에는 처리만 기록돼 있어요');
  await finding(page,'departure').locator('input[value="stayed"]').check();
  for(const id of ['dispatch','witness'])await finding(page,'departure').locator(`[data-mp-proof="${id}"]`).click();
  await finish(page,c).click();
  await expect(finding(page,'departure')).toContainText('증거 한 개는 연결되지만');
  await page.getByRole('button',{name:'힌트 보기',exact:true}).click();
  await expect(page.getByRole('list',{name:'수사 힌트'})).toContainText('같은 번호');
  await page.getByRole('button',{name:'효과음',exact:true}).click();
  await expect(page.getByRole('button',{name:'효과음',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await page.getByRole('button',{name:'수사 이어가기'}).click();
  await expect(page.getByRole('button',{name:'효과음',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(finding(page,'departure').locator('input[value="stayed"]')).toBeChecked();
  await expect(finding(page,'departure').locator('[data-mp-proof="dispatch"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('list',{name:'수사 힌트'})).toContainText('같은 번호');
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
  expect(saved.drafts.missing.found).toHaveLength(6);
  const departure=finding(page,'departure');
  await departure.locator('[data-mp-proof="witness"]').click();
  await departure.locator('[data-mp-proof="schedule"]').click();
  const location=finding(page,'location');
  await location.locator('input[value="drawer"]').check();
  await location.locator('[data-mp-proof="tag"]').click();
  await location.locator('[data-mp-proof="index"]').click();
  await finish(page,c).click();
  await page.reload();
  await expect(page.locator('[data-mp-file="label"]')).not.toHaveAttribute('data-locked','true');
  await expect(page.locator('[data-mp-file="signal"]')).toHaveAttribute('data-locked','true');
});
test.describe('touch at 320px and reduced motion',()=>{
  test.use({viewport:{width:320,height:740},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  test('all panels fit, clues support touch, and decorative animations stop',async({page})=>{
    await go(page);
    const fit=()=>page.locator('.mp-game').evaluate(el=>el.scrollWidth<=el.clientWidth);
    expect(await fit()).toBe(true);
    await page.getByRole('button',{name:'수사 시작'}).tap();
    expect(await fit()).toBe(true);
    expect(await page.locator('.mp-scene-art .mp-breathe').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
    await point(page,'witness').tap();
    await expect(page.getByRole('heading',{name:'역무원 하윤',exact:true})).toBeVisible();
    await stage(page,'compare').tap();
    expect(await fit()).toBe(true);
    await stage(page,'report').tap();
    expect(await fit()).toBe(true);
    await finish(page,CASES[0]).tap();
    await expect(page.locator('.mp-report-status')).toBeFocused();
  });
});
