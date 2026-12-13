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
    const finish=walk(a,len*dx,len*dz);
    assert.ok(Math.hypot(finish.x-b.x,finish.z-b.z)<1e-6);
    assert.equal(atStop(finish),b);
    const mid=walk(a,len*dx/2,len*dz/2);
    assert.equal(atStop(mid),undefined);
  }
});
test('a long frame cannot walk through open sky',()=>{
  const edge=walk(stops[2],-45,0);
  assert.equal(atStop(edge),stops[2]);
  assert.ok(walkable(edge.x,edge.z));
  assert.ok(edge.x<stops[2].x-2.9);
});
