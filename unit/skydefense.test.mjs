import assert from 'node:assert/strict'
import test from 'node:test'
import {advance,BUILD,checkpoint,command,FOES,freshMission,location,MISSIONS,restore,towerStats,upgradePrice} from '../src/skydefense/campaign.mjs'

const presets=[
 [[1,'frost'],[3,'prism'],[0,'bolt']],
 [[1,'frost'],[3,'prism'],[4,'arc'],[6,'prism']],
 [[0,'frost'],[1,'prism'],[6,'arc'],[7,'prism'],[5,'bolt']]
]
const reserves=[
 [[5,'prism'],[4,'prism'],[7,'bolt']],
 [[0,'bolt'],[7,'bolt'],[5,'frost']],
 [[4,'prism'],[3,'arc'],[2,'bolt']]
]
function fullCampaign(){
 let s=freshMission()
 for(let fort=0;fort<MISSIONS.length;fort++){
  assert.equal(s.mission,fort)
  const build=(pad,kind)=>{s=command(s,{type:'build',pad,kind})}
  const upgrade=(pad,branch='power')=>{s=command(s,{type:'upgrade',pad,branch})}
  const [frost,prism,other]=presets[fort].map(([i])=>i)
  const [r1,r2,r3]=reserves[fort]
  for(const [pad,kind] of presets[fort])build(pad,kind)
  if(fort)s=command(s,{type:'gate',gate:fort===1?'south':'north'})
  for(let wave=0;wave<4;wave++){
   assert.equal(s.wave,wave)
   if(wave===1){build(...r1);upgrade(prism);upgrade(frost);upgrade(prism);upgrade(other)}
   if(wave===2){build(...r2);upgrade(r1[0]);upgrade(r1[0]);upgrade(other);upgrade(frost,'reach')}
   if(wave===3){build(...r3);s.towers.forEach((t,i)=>{if(t){upgrade(i);upgrade(i)}})}
   while(s.coins>=36&&s.life<MISSIONS[fort].life)s=command(s,{type:'repair'})
   s=command(s,{type:'start'})
   let step=0
   while(s.phase==='battle'&&step++<600){
    s=advance(s)
    if(s.enemies.some(e=>e.wind>0)||wave!==3&&s.enemies.length>=7&&s.enemies.some(e=>e.d>400))s=command(s,{type:'strike'})
   }
   assert.ok(step<600)
   assert.notEqual(s.phase,'lost',`${fort+1} / ${wave+1} must be beatable`)
   const resumed=restore(checkpoint(s))
   assert.equal(resumed?.life,s.life)
   assert.equal(resumed?.score,s.score)
   assert.equal(resumed?.phase,s.phase)
   s=resumed
  }
  if(fort<2){assert.equal(s.phase,'cleared');s=command(s,{type:'next'})}
 }
 return s
}
test('a deterministic mixed-defense strategy completes all twelve waves with earned upgrades',()=>{
 const run=fullCampaign()
 assert.equal(run.phase,'won')
 assert.equal(run.score,350)
 assert.equal(run.records.length,3)
 assert.deepEqual(run.records.map(r=>r.stars),[3,3,3])
 assert.deepEqual(run,fullCampaign())
})
test('mission defenses and specialized towers have integral pricing and bounded progression',()=>{
 const s=freshMission()
 assert.equal(command(s,{type:'build',kind:'arc',pad:0}),s)
 assert.equal(command(s,{type:'build',kind:'constructor',pad:0}),s)
 assert.equal(command(s,{type:'build',kind:'bolt',pad:8}),s)
 let r=command(s,{type:'build',kind:'frost',pad:0})
 assert.equal(r.coins,s.coins-BUILD.frost.cost)
 assert.equal(s.towers[0],null)
 r=command(r,{type:'upgrade',pad:0})
 assert.equal(r.coins,s.coins-BUILD.frost.cost-upgradePrice({kind:'frost',level:1}))
 assert.equal(command(r,{type:'upgrade',pad:0}),r)
 const reach=command(r,{type:'upgrade',pad:0,branch:'reach'})
 const power=command(r,{type:'upgrade',pad:0,branch:'power'})
 assert.equal(reach.towers[0].level,3)
 assert.ok(towerStats(reach.towers[0]).range>towerStats(power.towers[0]).range)
 assert.ok(towerStats(reach.towers[0]).damage<towerStats(power.towers[0]).damage)
 const healed=command({...r,life:9},{type:'repair'})
 assert.equal(healed.life,11)
 assert.equal(healed.coins,r.coins-36)
})
test('routes stay continuous and gates reroute only upcoming spawns, once per wave',()=>{
 for(const [i,m] of MISSIONS.entries())for(const [lane,r] of m.routes.entries()){
  assert.deepEqual(location(i,lane,0).slice(0,2),r.path[0])
  assert.deepEqual(location(i,lane,r.total+1).slice(0,2),r.path.at(-1))
  assert.ok(r.total>800)
 }
 let s=command(freshMission(1),{type:'start'})
 s=advance(s)
 assert.equal(s.enemies[0].lane,0)
 s=command(s,{type:'gate',gate:'south'})
 assert.equal(s.enemies[0].lane,0)
 assert.equal(command(s,{type:'gate',gate:'north'}),s)
 for(let i=0;i<10;i++)s=advance(s)
 assert.equal(s.enemies[1].lane,1)
 assert.equal(command(s,{type:'sell',pad:0}),s)
})
test('each boss telegraphs its distinct ability and strike interrupts before it fires',()=>{
 for(const [mission,kind] of ['anvil','manta','eclipse'].entries()){
  const m=MISSIONS[mission],f=FOES[kind]
  const phantom={id:1,lane:0,kind,d:405,hp:f.hp*.7,max:f.hp,slow:0,ward:30,wind:0,rush:0,cast:0}
  const state=advance({...freshMission(mission),phase:'battle',wave:3,spawn:m.waves[3].fleet.length,enemies:[phantom]})
  assert.ok(state.enemies[0].wind>0)
  const fired=advance({...state,towers:state.towers.map(()=>({kind:'bolt',level:1,jam:0,cd:3})),enemies:[{...state.enemies[0],wind:1}]})
  if(kind==='anvil')assert.ok(fired.enemies[0].ward>30)
  if(kind==='manta')assert.ok(fired.enemies[0].rush>0)
  if(kind==='eclipse')assert.ok(fired.towers.some(t=>t.jam>0))
  const stopped=advance(command(state,{type:'strike'}))
  assert.equal(stopped.enemies[0].ward,0)
  assert.equal(stopped.enemies[0].wind,0)
  assert.equal(stopped.enemies[0].rush,0)
  assert.equal(stopped.charges,mission===2?1:0)
 }
})
test('checkpoint projection resets transient state and rejects corrupt or incompatible totals',()=>{
 const s=freshMission()
 assert.equal(restore('{}'),null)
 assert.equal(restore(checkpoint({...s,coins:-1})),null)
 assert.equal(restore(checkpoint({...s,phase:'won'})),null)
 assert.equal(restore(checkpoint({...s,records:[{life:1}]})),null)
 const battle=command(s,{type:'start'})
 assert.equal(restore(checkpoint(advance(battle))).phase,'ready')
 assert.equal(restore(checkpoint(advance(battle))).enemies.length,0)
})
test('a breached undefended fort can recover exactly its last preparation',()=>{
 const opening=freshMission(), saved=checkpoint(opening)
 let lost=command(opening,{type:'start'})
 for(let i=0;i<600&&lost.phase==='battle';i++)lost=advance(lost)
 assert.equal(lost.phase,'lost')
 assert.equal(lost.life,0)
 assert.equal(command(lost,{type:'start'}),lost)
 assert.deepEqual(checkpoint(restore(saved)),saved)
})
