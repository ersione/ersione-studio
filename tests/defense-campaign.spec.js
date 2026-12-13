import {expect,test} from '@playwright/test'

const route='/?game=skydefense'
const key='ers-studio-skydefense-campaign-v1'
const names={bolt:'태양 석궁',frost:'서리 풍차',prism:'폭풍 박격포',arc:'뇌광 첨탑'}
test.use({reducedMotion:'reduce'})
const gameOf=page=>page.locator('.sd-game')
const button=(game,name)=>game.getByRole('button',{name,exact:true})
function pad(game,i){return game.getByRole('button',{name:new RegExp(`^${i+1}번 발판`)})}
async function suppressWebGL(page){
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /^webgl/.test(k)?null:get.call(this,k,...a)}})
}
const plans=[
 [[1,'frost'],[3,'prism'],[0,'bolt']],
 [[1,'frost'],[3,'prism'],[4,'arc'],[6,'prism']],
 [[0,'frost'],[1,'prism'],[6,'arc'],[7,'prism'],[5,'bolt']]
]
const reserves=[
 [[5,'prism'],[4,'prism'],[7,'bolt']],
 [[0,'bolt'],[7,'bolt'],[5,'frost']],
 [[4,'prism'],[3,'arc'],[2,'bolt']]
]

test('Studio entry plays all three forts, unlocks new defenses, and records an earned badge',async({page},testInfo)=>{
 test.setTimeout(150000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await suppressWebGL(page)
 await page.clock.install()
 await page.goto(route)
 const game=gameOf(page)
 await expect(game.getByRole('heading',{name:'구름 방벽',exact:true})).toBeVisible()
 await expect(game.getByRole('list',{name:'캠페인 요새'}).getByRole('listitem')).toHaveCount(3)
 await page.screenshot({path:testInfo.outputPath('defense-cover.png')})
 await button(game,'포탑 배치하기').click()
 await button(game,'전투 속도 1배').click()
 await button(game,'전투 속도 2배').click()
 await expect(button(game,'전투 속도 3배')).toBeVisible()
 const build=async([i,k])=>{
   const target=button(game,names[k])
   await target.click()
   if(await pad(game,i).getAttribute('aria-label').then(s=>s.includes('비어 있음')))await pad(game,i).click()
 }
 const up=async(i,mode='화력')=>{
   await pad(game,i).click()
   const upgrade=game.getByRole('button',{name:new RegExp(`^(강화|${mode} 특화)`)}).first()
   if(await upgrade.count()&&await upgrade.isEnabled())await upgrade.click()
 }
 for(let fort=0;fort<plans.length;fort++){
   if(fort!==0)await button(game,fort===1?'남쪽 수로':'상층 회랑').click()
   for(const plan of plans[fort])await build(plan)
   await page.screenshot({path:testInfo.outputPath(`defense-fort-${fort+1}.png`)})
   if(fort===1)await expect(button(game,'뇌광 첨탑')).toBeEnabled()
   const [frost,mortar,other]=plans[fort].map(([i])=>i)
   const [r1,r2,r3]=reserves[fort]
   for(let wave=0;wave<4;wave++){
     if(wave===1){await build(r1);await up(mortar);await up(frost);await up(mortar);await up(other)}
     if(wave===2){await build(r2);await up(r1[0]);await up(r1[0]);await up(other);await up(frost,'범위')}
     if(wave===3){await build(r3);for(let i=0;i<8;i++)if(!(await pad(game,i).getAttribute('aria-label')).includes('비어 있음')){await up(i);await up(i)}}
     const repair=game.getByRole('button',{name:'보수 36'})
     for(let i=0;i<8;i++){if(!await repair.count()||!await repair.isEnabled())break;await repair.click()}
     await button(game,`공세 ${wave+1} 시작`).click()
     for(let step=0;step<18&&await game.getAttribute('data-phase')==='battle';step++){
       await page.clock.runFor(620)
       const ships=await game.locator('.sd-aircraft').count()
       const strike=game.getByRole('button',{name:/비상 낙뢰/})
       if((await game.locator('.sd-boss--warning').count()||wave!==3&&step>2&&ships>=7)&&await strike.count()&&await strike.isEnabled())await strike.click()
     }
     await expect(game,`fort ${fort+1} wave ${wave+1}`).toHaveAttribute('data-phase',wave<3?'ready':fort<2?'cleared':'won')
   }
   if(fort<2)await game.getByRole('button',{name:/로 이동/}).click()
 }
 await expect(game.getByRole('heading',{name:'세 요새에 불빛이 돌아왔습니다'})).toBeVisible()
 await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).records.length,key)).toBe(3)
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ers-studio-constellation-v1')))).toContain('skydefense')
 await page.screenshot({path:testInfo.outputPath('defense-victory.png')})
 await button(game,'구름섬 지도').click()
 await expect(game).toHaveCount(0)
 expect(errors).toEqual([])
})

test.describe('mobile command deck',()=>{
 test.use({viewport:{width:360,height:820},hasTouch:true,isMobile:true})
 test('builds by touch, pauses with Korean-layout shortcut, and keeps the last preparation on reload',async({page},info)=>{
   await suppressWebGL(page)
   await page.clock.install()
   await page.goto(route)
   const game=gameOf(page)
   await expect(game.getByRole('heading',{name:'구름 방벽',exact:true})).toBeVisible()
   await button(game,'포탑 배치하기').tap()
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
   await button(game,'서리 풍차').tap()
   await pad(game,1).tap()
   await expect(pad(game,1)).toHaveAttribute('aria-label','2번 발판 · 서리 풍차 1단계')
   await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).towers[1]?.kind,key)).toBe('frost')
   await button(game,'공세 1 시작').tap()
   await page.clock.runFor(450)
   await game.dispatchEvent('keydown',{code:'KeyP',key:'ㅔ',bubbles:true})
   await expect(game.getByRole('heading',{name:'일시정지'})).toBeVisible()
   await button(game,'방어 재개').tap()
   await expect(button(game,'일시정지')).toBeEnabled()
   await button(game,'소리 끄기').tap()
   await expect(button(game,'소리 켜기')).toBeVisible()
   await page.reload()
   await game.getByRole('button',{name:/이어서 지휘하기/}).tap()
   await expect(pad(game,1)).toHaveAttribute('aria-label','2번 발판 · 서리 풍차 1단계')
   await expect(button(game,'공세 1 시작')).toBeVisible()
   await expect(button(game,'소리 켜기')).toBeVisible()
   await page.screenshot({path:info.outputPath('defense-mobile-checkpoint.png')})
 })
})

test('a lost wave returns to the preceding preparation',async({page})=>{
 await suppressWebGL(page)
 await page.clock.install()
 await page.goto(route)
 const game=gameOf(page)
 await button(game,'공세 1 시작').click()
 await expect(button(game,'일시정지')).toBeEnabled()
 await button(game,'전투 속도 1배').click()
 await button(game,'전투 속도 2배').click()
 await page.clock.runFor(7200)
 await expect(game).toHaveAttribute('data-phase','lost')
 await button(game,'공세 다시 준비').click()
 await expect(game).toHaveAttribute('data-phase','ready')
 await expect(button(game,'공세 1 시작')).toBeEnabled()
 await expect(pad(game,0)).toHaveAttribute('aria-label','1번 발판 · 비어 있음')
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).life,key)).toBe(12)
})
