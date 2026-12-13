import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceSkyClock,celestial,CLOCK_DAY_SECONDS} from '../src/world/sky-clock.js';
import {surface,walkExpedition,spawn,courtyard,entry,transit,transitPos,nearbyTrip,nearbyGate,sunAt,railRoute,spans,spanAt} from '../src/world/expedition-terrain.js';

function canReach(from,to){
  const cell=.13,start=[Math.round(from.x/cell),Math.round(from.z/cell)];
  const [tx,tz]=[to.x,to.z].map(v=>Math.round(v/cell));
  const queue=[start],seen=new Set([start.join(':')]);
  for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i];
    if(x===tx&&z===tz)return true;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const a=x+dx,b=z+dz,key=a+':'+b;
      if(seen.has(key))continue;
      const y=surface(a*cell,b*cell),prior=surface(x*cell,z*cell);
      if(y===null||prior===null||Math.abs(y-prior)>=.25)continue;
      seen.add(key);queue.push([a,b]);
    }
  }
  return false;
}
test('all physical bridges and both flights of stairs are connected',()=>{
  assert.ok(canReach(spawn,courtyard));
  assert.ok(canReach(courtyard,entry('house')));
  assert.ok(canReach(courtyard,entry('market')));
  assert.ok(canReach(spawn,entry('windward')));
  assert.ok(!canReach(courtyard,entry('garden')));
});
test('player glides past the market wall instead of stopping',()=>{
  const p={x:-15.70,y:2.4,z:-8.25};
  const q=walkExpedition(p,-.20,.36);
  assert.ok(q.x>p.x-.02);
  assert.ok(q.z>p.z+.24);
});
test('workshop threshold is on the upper terrace',()=>{
  const p=walkExpedition(courtyard,0,-2.37);
  assert.equal(p.y,1.56);
  assert.equal(nearbyGate(p,0).id,'house');
});
test('jump pads and portal are walkable; portal tracks the moving island',()=>{
  for(const tr of transit)for(const side of ['a','b']){
    for(const t of [0,9,41]){
      const [x,y,z]=transitPos(tr,side,t);
      assert.ok(Math.abs(surface(x,z,t)-y)<.015,tr.id+' '+side);
      if(side==='a')assert.equal(nearbyTrip({x,y,z},t)?.id,tr.id);
    }
  }
  assert.notDeepEqual(transitPos(transit.find(t=>t.id==='star'),'b',0),transitPos(transit.find(t=>t.id==='star'),'b',9));
});
test('rising and setting sun travel across the sky in opposite directions',()=>{
  assert.ok(sunAt(7).x<sunAt(17).x);
  assert.ok(sunAt(12).elevation>sunAt(17).elevation);
  assert.ok(sunAt(18).dusk>sunAt(12).dusk);
  assert.equal(sunAt(0).day,0);
});

test('the railway route is separate from footbridges, including its track width',()=>{
  const {a,b}=railRoute, dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  for(let i=0;i<=160;i++)for(const w of [-.58,0,.58]){
    const x=a[0]+dx*i/160-dz/len*w,z=a[2]+dz*i/160+dx/len*w;
    assert.ok(spans.every(s=>spanAt(s,x,z)===null));
  }
});
test('five-minute loop, pause and system-time toggle keep exact clock semantics',()=>{
  const cycle={source:'cycle',playing:true}, local={source:'local',playing:true};
  assert.equal(CLOCK_DAY_SECONDS,300);
  assert.equal(advanceSkyClock(11,300,cycle,19),11);
  assert.equal(advanceSkyClock(23,25,cycle,4),1);
  assert.equal(advanceSkyClock(23,50,{...local,playing:false},4),23);
  assert.equal(advanceSkyClock(23,50,local,4),4);
});
test('dusk lighting is continuous and the moon casts the dominant midnight light',()=>{
  for(let h=0;h<24;h+=.01){
    const a=celestial(h),b=celestial(h+.01);
    for(const key of ['day','twilight','sunLight','moonLight','stars'])
      assert.ok(Math.abs(a[key]-b[key])<.04,key);
  }
  const n=celestial(0),d=celestial(12);
  assert.equal(n.sunLight,0);
  assert.equal(d.moonLight,0);
  assert.ok(n.moonLight>.7&&n.moonGlow>.9&&n.stars>.9);
});

test('all three new destinations have safe entrances and a route from the islands',()=>{
  for(const [id,start] of [['skydefense',entry('market')],['cloudracer',entry('cloudracer')],['starsurvival',entry('starsurvival')]]){
    const gate=entry(id);
    assert.equal(surface(gate.x,gate.z),gate.y);
    if(id==='skydefense'){assert.ok(canReach(start,gate));continue;}
    const trip=transit.find(t=>t.id===({cloudracer:'return-rally',starsurvival:'return-meteor'})[id]);
    const [x,y,z]=transitPos(trip,'a',0);
    assert.equal(surface(x,z),y);
    assert.ok(canReach(gate,{x,z}));
  }
});
