import test from 'node:test';
import assert from 'node:assert/strict';
import {surface,walkExpedition,spawn,courtyard,entry,transit,transitPos,nearbyTrip,nearbyGate,sunAt} from '../src/world/expedition-terrain.js';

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
  assert.notDeepEqual(transitPos(transit[2],'b',0),transitPos(transit[2],'b',9));
});
test('rising and setting sun travel across the sky in opposite directions',()=>{
  assert.ok(sunAt(7).x<sunAt(17).x);
  assert.ok(sunAt(12).elevation>sunAt(17).elevation);
  assert.ok(sunAt(18).dusk>sunAt(12).dusk);
  assert.equal(sunAt(0).day,0);
});
