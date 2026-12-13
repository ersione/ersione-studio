import test from 'node:test'
import assert from 'node:assert/strict'
import {act,tick,fresh,DISTANCE,PATH,atDistance,upgradeCost,sellValue} from '../src/skydefense/engine.mjs'

function clearWave(s, usePulse=false){
  s=act(s,{type:'start'})
  let steps=0
  while(s.phase==='battle'&&steps++<1000){
    s=tick(s)
    if(usePulse&&s.enemies.filter(e=>e.d>270).length>=6)s=act(s,{type:'pulse'})
  }
  assert.ok(steps<1000,'a wave always terminates')
  return s
}
test('path is traversed continuously from the entrance through to the lighthouse',()=>{
  assert.deepEqual(atDistance(0).slice(0,2),PATH[0])
  assert.deepEqual(atDistance(173).slice(0,2),PATH[1])
  assert.deepEqual(atDistance(DISTANCE+1).slice(0,2),PATH.at(-1))
})
test('build, upgrade and sell are transactional; invalid requests leave state alone',()=>{
  const initial=fresh()
  assert.equal(act(initial,{type:'build',pad:-1,kind:'bolt'}),initial)
  let s=act(initial,{type:'build',pad:1,kind:'bolt'})
  assert.equal(s.coins,93)
  assert.equal(initial.towers[1],null)
  assert.equal(act(s,{type:'build',pad:1,kind:'frost'}),s)
  const cost=upgradeCost(s.towers[1])
  s=act(s,{type:'upgrade',pad:1})
  assert.equal(s.towers[1].level,2)
  assert.equal(s.coins,93-cost)
  let inBattle=act(s,{type:'start'})
  assert.equal(act(inBattle,{type:'sell',pad:1}),inBattle)
  const refund=sellValue(s.towers[1])
  const sold=act(s,{type:'sell',pad:1})
  assert.equal(sold.coins,s.coins+refund)
  assert.equal(sold.towers[1],null)
})
test('no defense loses and battle cannot restart without reset',()=>{
  const s=clearWave(fresh())
  assert.equal(s.phase,'lost')
  assert.equal(s.life,0)
  assert.equal(tick(s),s)
  assert.equal(act(s,{type:'start'}),s)
  assert.equal(fresh().life,12)
})
test('pulse requires a target and is single-use in a wave',()=>{
  let s=act(fresh(),{type:'start'})
  assert.equal(act(s,{type:'pulse'}),s)
  s=tick(s)
  const first=s.enemies[0]
  const pulse=act(s,{type:'pulse'})
  assert.ok(pulse.enemies[0].hp<first.hp)
  assert.ok(pulse.enemies[0].slow>0)
  assert.equal(first.slow,0)
  assert.equal(act(pulse,{type:'pulse'}),pulse)
})
test('four-wave mixed-tower build is repeatable and wins against the flagship',()=>{
  function campaign(){
    let s=fresh()
    const b=(pad,kind)=>s=act(s,{type:'build',kind,pad})
    const u=pad=>s=act(s,{type:'upgrade',pad})
    const wave=()=>s=clearWave(s,true)
    b(1,'bolt');b(3,'prism');wave()
    b(5,'frost');u(3);b(7,'bolt');wave()
    u(3);u(7);b(8,'prism');u(8);wave()
    u(8);u(7);b(4,'bolt');u(4);u(4);b(9,'bolt');u(9);wave()
    return s
  }
  const s=campaign()
  assert.deepEqual(s,campaign())
  assert.equal(s.phase,'won')
  assert.equal(s.cleared,4)
  assert.equal(s.kills,91)
  assert.equal(s.life,11)
})
