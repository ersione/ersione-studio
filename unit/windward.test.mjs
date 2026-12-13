import assert from 'node:assert/strict'
import {test} from 'node:test'
import {CHAPTERS,advance,checkpoint,createFlight,initialSave,readSave,resizeFlight,snapshot} from '../src/windward/engine.js'

test('flight accelerates in both axes, remains on-screen, and fires only on charge',()=>{
  const s=createFlight(initialSave(),935,554)
  const start=snapshot(s), x=s.ship.x, y=s.ship.y
  for(let i=0;i<50;i++)advance(s,{x:1,y:1,fire:true},1/60)
  assert.ok(s.ship.x>x&&s.ship.y>y)
  assert.ok(s.ship.x<s.w&&s.ship.y<s.h)
  assert.ok(s.ship.energy<start.energy)
  assert.ok(s.bolts.length>0)
  assert.ok(s.events.some(e=>e.type==='fire'))
  resizeFlight(s,485,364)
  assert.equal(s.w,485)
  assert.ok(s.ship.x<485*.7)
})

test('collision respects invulnerability and dash cooldown',()=>{
  const s=createFlight(initialSave())
  const p=s.ship
  s.hostile.push({x:p.x,y:p.y,vx:0,vy:0,age:0,r:6},{x:p.x,y:p.y,vx:0,vy:0,age:0,r:6})
  advance(s,{})
  assert.equal(p.hp,4)
  assert.ok(p.invulnerable>1)
  advance(s,{dash:true})
  assert.ok(p.dashing>0)
  assert.ok(p.dash>2)
  for(let i=0;i<40;i++)advance(s,{dash:true},1/60)
  assert.equal(p.dashing,0)
  assert.equal(s.events.filter(e=>e.type==='dash').length,1)
})

test('signals refill pulse and each eighth signal repairs one hull cell',()=>{
  const s=createFlight(initialSave())
  s.signals=7;s.ship.energy=14;s.ship.hp=2
  s.objects.push({type:'shard',id:1,baseY:s.ship.y,x:s.ship.x,y:s.ship.y,age:0,r:15})
  advance(s,{})
  assert.equal(s.signals,8)
  assert.equal(s.ship.hp,3)
  assert.ok(s.ship.energy>=32)
})

test('three authored routes lead to increasingly strong guardians and persist chosen upgrades',()=>{
  let save=initialSave()
  for(let i=0;i<3;i++){
    const s=createFlight(save,1160,620)
    const ch=CHAPTERS[i]
    let elapsed=0
    // Follow the aiming arc, dodging beams and ships instead of skipping the route.
    for(let tick=0;tick<21000&&s.status==='running';tick++){
      const p=s.ship,b=s.boss
      const clamp=(v)=>Math.max(-1,Math.min(1,v))
      let desireX=s.w*.21, desireY=s.h*.49
      if(b){
        desireX=s.w*(i===0?.43:.53)
        const fly=(b.x-desireX)/610
        const rage=b.hp<b.maxHp*.48
        desireY=s.h*.5+Math.sin((b.age+fly)*(rage?.94:.67))*s.h*(i===0?.21:.28)
        if(b.beam>0&&b.beam>.1&&(Math.abs(desireY-b.beamY)<50||Math.abs(p.y-b.beamY)<33))desireY=b.beamY+(b.beamY<s.h*.5?85:-85)
      }else{
        const near=s.objects.find(o=>o.x>p.x&&o.x<p.x+180&&o.type==='shard'&&Math.abs(o.y-p.y)<145)
        if(near)desireY=near.y
        for(const h of s.objects.filter(o=>['pillar','rock','mine','skiff','drone'].includes(o.type)&&o.x>p.x-30&&o.x<p.x+185)){
          if(Math.abs(h.y-p.y)<h.r+40)desireY=h.y+(h.y>p.y?-1:1)*(h.r+60)
        }
        desireY=Math.max(52,Math.min(s.h-52,desireY))
      }
      const danger=s.hostile.some(o=>o.x>p.x-8&&o.x<p.x+46&&Math.abs(o.y-p.y)<22)
      const centered=Math.abs(desireY-p.y)<(i===2?49:38)
      const fire=b ? b.intro<=0&&centered : s.objects.some(o=>o.hp&&o.x>p.x&&Math.abs(o.y-p.y)<o.r*.7)
      advance(s,{x:clamp((desireX-p.x)/43),y:clamp((desireY-p.y)/42),fire,dash:danger},1/60)
      elapsed+=1/60
    }
    assert.ok(elapsed>=ch.seconds)
    assert.equal(s.status,'cleared','chapter '+i+' hp='+s.ship.hp+' boss='+s.boss?.hp+' energy='+s.ship.energy+' seconds='+elapsed)
    assert.ok(s.signals>0)
    save=checkpoint(s,i===0?'coil':'hull')
    assert.deepEqual(readSave(JSON.stringify(save)),save)
  }
  assert.deepEqual(save.modules,['coil','hull'])
  assert.ok(save.won)
  assert.ok(save.score>2000)
})

test('bad saves fall back safely and failed or in-progress flights do not checkpoint',()=>{
  assert.deepEqual(readSave('{…'),initialSave())
  assert.deepEqual(readSave({chapter:99}),initialSave())
  const s=createFlight({chapter:1,modules:['bad','sail'],score:'x',signals:-4,won:true})
  assert.deepEqual(s.modules,['sail'])
  assert.equal(s.ship.dashMax,1.9000000000000001)
  assert.equal(s.signals,0)
  assert.equal(checkpoint(s,'coil'),null)
  s.status='lost';assert.equal(checkpoint(s,'coil'),null)
  s.status='cleared';assert.equal(checkpoint(s,'bad'),null)
})
