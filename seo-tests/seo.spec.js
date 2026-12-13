import {test,expect} from '@playwright/test';
// Keep scenery motion from competing with interaction assertions on software-rendered CI.
test.use({reducedMotion:'reduce'});

test('initial HTML exposes portfolio, links and truthful structured data',async({request})=>{
 const response=await request.get('/');expect(response.status()).toBe(200);const html=await response.text();
 for(const title of ['바람의 항로','구름 방벽','별을 낚는 아이','황동의 행진','자정의 우편국','등대 아래의 바다','천둥의 악단'])expect(html).toContain(title);
 for(const superseded of ['별빛 정원','별무리 원정대','구름 급행','구름 협곡 랠리','운석의 밤'])expect(html).not.toContain(superseded);
 expect(html).toContain('<main');expect(html).toContain('Louis Kim');expect(html).toContain('공개 고용 데이터를 통해');
 expect(html).toContain('href="https://pogo.ersione.com"');expect(html).toContain('href="https://companylens.ersione.com"');
 expect(html).not.toContain('https://github.com/ersione/pogo-atlas-web');
 expect((html.match(/rel="canonical"/g)||[]).length).toBe(1);
 expect(html).toContain('content="index,follow,max-image-preview:large"');
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const person=schema['@graph'].find(item=>item['@type']==='Person');expect(person.name).toBe('Louis Kim');expect(person.sameAs).toContain('https://github.com/ersione');
 const webPage=schema['@graph'].find(item=>item['@type']==='WebPage');expect(webPage.about['@id']).toBe(person['@id']);expect(webPage.url).toBe('https://studio.ersione.com/');expect(webPage.primaryImageOfPage.url).toBe('https://studio.ersione.com/og-image.png');
});
test('portfolio stays readable without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const page=await context.newPage();
 await page.goto('http://127.0.0.1:4177/');await expect(page.getByRole('heading',{level:1})).toBeVisible();await expect(page.getByAltText('돌계단, 점프대와 차원문으로 연결되는 아홉 구름섬')).toBeVisible();
 await page.getByText('작업실과 프로젝트 소개',{exact:true}).click();await expect(page.getByRole('link',{name:'Company Lens 서비스 둘러보기 ↗'})).toBeVisible();await expect(page.getByRole('heading',{name:'PogoAtlas',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.screenshot({path:'test-results/seo-no-js.png',fullPage:true});await context.close();
});
test('prerendered page hydrates once and retains interactions',async({page})=>{
 // Hydration is tested independently of GPU startup. The 3D renderer has its own browser tests.
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){return /^webgl/.test(type)?null:original.call(this,type,...args);};
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/hydrat|Minified React error/i.test(m.text()))errors.push(m.text());});
 await page.goto('/');await expect(page.locator('.sky-engine canvas')).toBeVisible({timeout:15000});await page.getByRole('button',{name:'작업실 들어가기'}).click();await expect(page.locator('.room canvas')).toBeVisible({timeout:18000});await expect(page.locator('main')).toHaveCount(1);await expect(page.locator('.initial-house-preview')).toHaveCount(0);
 await page.getByRole('button',{name:'주방으로 이동',exact:true}).click();await expect(page.getByLabel('캐릭터 위치')).toHaveText('주방');
 await page.getByRole('button').filter({has:page.getByText('Company Lens',{exact:true})}).click();await expect(page.getByRole('dialog').getByRole('heading',{name:'Company Lens',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 await page.getByText('작업실과 프로젝트 소개',{exact:true}).click();await expect(page.getByRole('link',{name:'Company Lens 서비스 둘러보기 ↗'})).toBeVisible();expect(errors).toEqual([]);
 await page.screenshot({path:'test-results/seo-hydrated.png',fullPage:true});
});
test('crawl controls list only real canonical pages',async({request})=>{
 const robots=await request.get('/robots.txt');expect(robots.status()).toBe(200);expect(await robots.text()).toContain('Allow: /');expect(await robots.text()).toContain('Sitemap: https://studio.ersione.com/sitemap.xml');
 const sitemap=await request.get('/sitemap.xml');expect(sitemap.status()).toBe(200);expect(sitemap.headers()['content-type']).toContain('xml');const xml=await sitemap.text();expect(xml).toContain('<loc>https://studio.ersione.com/</loc>');expect((xml.match(/<loc>/g)||[]).length).toBe(1);expect(xml).not.toContain('capture=');
 expect((await request.get('/missing-page-for-seo-check')).status()).toBe(404);
});

test('the GitHub profile banner is a standalone 1500×500 PNG',async({request,page})=>{
  const url='/profile/sky-isles.png';
  const res=await request.get(url);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
  expect((await res.body()).subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  await page.goto(url);
  await expect(page.locator('img')).toHaveJSProperty('naturalWidth',1500);
  await expect(page.locator('img')).toHaveJSProperty('naturalHeight',500);
});
