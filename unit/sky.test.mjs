import {approach,groundHeight,porch,terraceTop} from '../src/world/terrace-terrain.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {stops,routes,walkable,walk,landing,atStop} from '../src/world/chart.js';

test('every plaza has a walkable gate and every bridge connects real islands',()=>{
  for(const s of stops){
    const point=landing(s.id);
    assert.equal(atStop(point),s);
    assert.ok(walkable(point.x,point.z));
    assert.equal(atStop(walk(point,s.x-point.x,s.z-point.z)),s);
  }
  for(const {a,b,dx,dz,len} of routes){
    // Cross from one landing apron to the other, not through the buildings
    // on the island centres.
    const t0=a.r-.36,t1=len-b.r+.36;
    const start={x:a.x+dx*t0,z:a.z+dz*t0};
    const finish=walk(start,(t1-t0)*dx,(t1-t0)*dz);
    assert.ok(Math.hypot(finish.x-a.x-t1*dx,finish.z-a.z-t1*dz)<1e-6,a.id+' -> '+b.id);
    assert.equal(atStop(finish),b);
    const mid=walk(start,(len/2-t0)*dx,(len/2-t0)*dz);
    assert.equal(atStop(mid),undefined);
  }
});
test('a long frame cannot walk through open sky',()=>{
  const edge=walk(stops[2],-45,0);
  assert.equal(atStop(edge),stops[2]);
  assert.ok(walkable(edge.x,edge.z));
  assert.ok(edge.x<stops[2].x-2.9);
});

test('the lower bridge apron reaches the upper porch only by the stairs',()=>{
  const bridge={x:-5.82,z:4.87},foot={x:approach.x,z:approach.z};
  let p=walk(bridge,1.32,-.08);
  assert.ok(walkable(p.x,p.z));
  p=walk(p,foot.x-p.x,foot.z-p.z);
  assert.ok(Math.hypot(p.x-foot.x,p.z-foot.z)<.001);
  assert.equal(groundHeight(p.x,p.z),0);
  const acrossWall=walk({x:-3.6,z:4.76},0,-.95);
  assert.equal(groundHeight(acrossWall.x,acrossWall.z),0);
  const finish=walk(p,0,porch.z-p.z);
  assert.ok(Math.hypot(finish.x-porch.x,finish.z-porch.z)<.001);
  assert.equal(groundHeight(finish.x,finish.z),terraceTop);
  assert.equal(walkable(-2.51,1.95),false);
});
