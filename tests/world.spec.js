import {test,expect} from '@playwright/test';
// Keep scenery motion from competing with interaction assertions on software-rendered CI.
test.use({reducedMotion:'reduce'});

test('map routes to the atelier, market, saved journal and both campaigns',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  const pin=id=>page.locator('[data-stop="'+id+'"]');
  await expect(page.locator('.sky-ready')).toBeVisible();
  await page.getByRole('button',{name:'지도 확대'}).click();
  await page.getByRole('button',{name:'처음 시점으로 돌아가기'}).click();
  const dock=page.getByRole('navigation',{name:'시점 바로가기'});
  await dock.getByRole('button',{name:'작업실',exact:true}).click();
  await page.locator('.view-note').getByRole('button',{name:'들어가기'}).click();
  await expect(page.locator('.room canvas')).toBeVisible();
  await page.getByRole('button',{name:'← 구름섬 지도'}).click();
  await expect(page.locator('.sky-ready')).toBeVisible();
  await page.getByRole('button',{name:'처음 시점으로 돌아가기'}).click();
  await pin('market').click();
  const panel=page.getByRole('dialog');
  await panel.getByRole('button',{name:/Company Lens/}).click();
  await expect(panel.getByRole('link',{name:'프로젝트 둘러보기 ↗'})).toHaveAttribute('href','https://companylens.ersione.com');
  await panel.getByRole('button',{name:/구름 시장으로/}).click();
  await expect(panel.getByRole('heading',{name:'구름 시장'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(pin('market')).toBeFocused();
  await page.reload();
  await expect(page.locator('.sky-ready')).toBeVisible();
  await pin('journal').click();
  await expect(panel.getByText('★ 완료',{exact:true})).toHaveCount(2);
  await page.keyboard.press('Escape');
  await pin('windward').click();
  await expect(panel.getByRole('heading',{name:'바람의 항로'})).toBeVisible();
  await panel.getByRole('button',{name:'게임 닫기'}).click();
  await expect(page.locator('.sky-ready')).toBeVisible();
  await pin('starfisher').click();
  await expect(page.getByRole('dialog',{name:'별을 낚는 아이',exact:true})).toBeVisible();
  await page.goBack();
  await expect(page.locator('.sky-ready')).toBeVisible();
  expect(errors).toEqual([]);
});

test('touch-sized phone, no WebGL: all labels, walking, map zoom and games remain usable',async({browser})=>{
  const context=await browser.newContext({hasTouch:true,viewport:{width:320,height:640}});
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args);};
  });
  await page.goto('/');
  await expect(page.locator('.sky-flat.sky-ready')).toBeVisible();
  const pins=page.locator('.sky-pin');
  await expect(pins).toHaveCount(9);
  for(const pin of await pins.all())await expect(pin).toBeInViewport({ratio:.95});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const loc=page.getByLabel('캐릭터 위치');
  const x=await loc.getAttribute('data-player-x');
  await page.keyboard.down('a');
  await expect.poll(()=>loc.getAttribute('data-player-x')).not.toBe(x);
  await page.keyboard.up('a');
  await page.getByRole('button',{name:'지도 확대'}).tap();
  await page.getByRole('button',{name:'처음 시점으로 돌아가기'}).tap();
  await page.locator('[data-stop="starfisher"]').tap();
  await expect(page.getByRole('dialog',{name:'별을 낚는 아이',exact:true})).toBeVisible();
  await page.goBack();
  await expect(page.locator('.sky-ready')).toBeVisible();
  await context.close();
});

test('replacement campaigns open and the journal preserves current stars',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('ers-studio-constellation-v1','["house","garden","windward"]'));
  await page.goto('/');
  await expect(page.locator('.sky-ready')).toBeVisible();
  await expect(page.locator('.stamp-pill')).toContainText('2 / 11');
  for(const [id,label] of [['midnightpost','자정의 우편국'],['brassmarch','황동의 행진']]){
    await page.locator('[data-stop="'+id+'"]').click();
    await expect(page).toHaveURL(new RegExp('game='+id+'$'));
    const game=page.getByRole('dialog',{name:label,exact:true});
    await expect(game).toBeVisible();
    await page.goBack();
    await expect(page.locator('.sky-ready')).toBeVisible();

  }
  await page.locator('.stamp-pill').click();
  await expect(page.locator('.sky-journal button')).toHaveCount(11);
  await expect(page.locator('.sky-journal').getByText('★ 완료',{exact:true})).toHaveCount(2);
});
