import { expect, test } from '@playwright/test';

const route = '/?game=brassmarch';
const gameOf = page => page.locator('.br-root');
const tile = (game, cell) => game.locator(`[data-cell="${cell}"]`);
const actionNames = {m:'이동', h:'밀어치기', r:'전류 사격', s:'교차 배선'};
const save = 'ersione-brassmarch-v1';
const stage1 = 'RmF5 RmE4 RrE2 HmC4 | RsE3 HhD4 RmE1 RrC1 | HhD4 RrC1';
const stage2 = 'HmC4 HmB3 HmB2 RmE4 | RmF3 RmF2 |';
const stage3 = 'RmE4 RsE3 RmF2 HmD5 | HmD3 HmB3 HmB2 RmE1 | RrD1 HmC1 HhD1 | HhD1 |';
const play = async (game, line) => {
  for (const token of line.split(' ')) {
    if (token === '|') { await game.getByRole('button', { name:/턴 종료/ }).click(); continue; }
    const crew = token[0] === 'R' ? '릴레이' : '해머';
    await game.getByRole('button',{name:new RegExp(crew+' 선택')}).click();
    await game.getByRole('button',{name:new RegExp('^'+actionNames[token[1]])}).click();
    await tile(game, token.slice(2)).click();
  }
};

test('Brass March plays all objectives from the Studio route, resumes, and awards its badge', async ({page}, info) => {
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto(route);
  const game=gameOf(page);
  await expect(game.getByRole('heading',{name:/황동의\s*행진/})).toBeVisible();
  await expect(game.getByRole('list',{name:'캠페인 작전 지도'}).getByRole('listitem')).toHaveCount(3);
  await page.screenshot({path:info.outputPath('brassmarch-cover.png'),animations:'disabled'});
  await game.getByRole('button',{name:'작전 시작'}).click();
  await expect(game.getByRole('grid')).toBeVisible();
  await expect(game.locator('[data-cell]')).toHaveCount(42);
  await expect(tile(game,'C6')).toHaveAttribute('data-threat','true');
  await expect(game.getByRole('button',{name:/턴 종료/})).toBeInViewport();
  await page.screenshot({path:info.outputPath('brassmarch-yard.png'),animations:'disabled'});
  await play(game,stage1);
  await expect(game.getByRole('heading',{name:'기관차를 재정비하라.'})).toBeVisible();
  await game.getByRole('button',{name:'강화 피스톤 선택'}).click();
  await expect(game.getByRole('heading',{name:'닫힌 용광로'})).toBeVisible();
  await page.reload();
  await game.getByRole('button',{name:'작전 이어하기'}).click();
  await expect(game.getByRole('heading',{name:'닫힌 용광로'})).toBeVisible();
  await play(game,stage2);
  await game.getByRole('button',{name:'적층 장갑 선택'}).click();
  await expect(game.getByRole('heading',{name:'왕관의 기관실'})).toBeVisible();
  await expect(tile(game,'D1')).toHaveAttribute('aria-label',/장갑 활성/);
  await play(game,stage3);
  await expect(game.getByRole('heading',{name:'시계가 다시 움직인다.'})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ers-studio-constellation-v1')||'[]'))).toContain('brassmarch');
  await page.reload();
  await game.getByRole('button',{name:'작전 기록 보기'}).click();
  await expect(game.getByRole('heading',{name:'시계가 다시 움직인다.'})).toBeVisible();
  await game.getByRole('button',{name:'섬 지도로'}).first().click();
  await expect(game).not.toBeVisible();
  expect(errors).toEqual([]);
});

test('Arrow keys, shortcuts, undo, and the manual work on Studio’s legacy route redirect', async ({page}) => {
  await page.goto('/?game=starbound');
  await expect(page).toHaveURL(/game=brassmarch/);
  const game=gameOf(page);
  await game.getByRole('button',{name:'작전 시작'}).click();
  const c6=tile(game,'C6');
  await c6.focus();
  await page.keyboard.press('ArrowUp');
  await expect(tile(game,'C5')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tile(game,'C5')).toHaveAttribute('data-unit','hammer');
  await game.getByRole('button',{name:'직전 행동 되돌리기'}).click();
  await expect(c6).toHaveAttribute('data-unit','hammer');
  await page.keyboard.press('q');
  await expect(tile(game,'E6')).toBeFocused();
  await page.keyboard.press('4');
  await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).battle.units[1].shield,save)).toBe(2);
  await game.getByRole('button',{name:'작전 설명서'}).click();
  await expect(page.getByRole('dialog',{name:'작전 설명서'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(game.getByRole('button',{name:'작전 설명서'})).toBeFocused();
  await page.keyboard.press('e');
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).battle.round,save)).toBe(2);
});

test.describe('Brass March mobile', () => {
  test.use({viewport:{width:360,height:800},hasTouch:true,isMobile:true});
  test('supports touch moves and readable board controls without horizontal scrolling', async ({page},info) => {
    await page.goto(route);
    const game=gameOf(page);
    await game.getByRole('button',{name:'작전 시작'}).tap();
    await expect(game.getByRole('grid')).toBeVisible();
    await game.getByRole('button',{name:/릴레이 선택/}).tap();
    await tile(game,'F5').tap();
    await expect(tile(game,'F5')).toHaveAttribute('data-unit','relay');
    await expect.poll(()=>game.evaluate(el=>[el.scrollWidth,el.clientWidth])).toEqual([360,360]);
    await expect(game.getByRole('button',{name:/턴 종료/})).toBeInViewport();
    await page.screenshot({path:info.outputPath('brassmarch-mobile.png'),animations:'disabled'});
  });
});
