import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from 'three';
import {workshop} from '../src/world/workshop.js';
import {createCourier} from '../src/courier.js';
import {frontDoor,movePlayer,rooms} from '../src/house-world.js';

test('the entryway is reachable from the living room without crossing furniture',()=>{
  const [x,z]=rooms[0].spawn;
  const end=movePlayer({x,z},frontDoor.x-x,frontDoor.z-.54-z);
  assert.ok(Math.hypot(end.x-frontDoor.x,end.z-frontDoor.z)<.58);
});

test('the walking rig uses stable batches and respects reduced motion',()=>{
  const scene=new Scene(),kit=workshop(scene),rig=createCourier(kit);
  scene.add(rig.player);
  function matrices(){
    scene.updateMatrixWorld();
    const batches=new Map();
    scene.traverse(o=>{if(o.isInstancedMesh)batches.set(o.uuid,o.matrixWorld.toArray());});
    return batches;
  }
  const still=matrices();
  assert.ok(still.size>5);
  rig.pose(.2,.04,true,.8,false);
  const moving=matrices();
  assert.deepEqual([...moving.keys()],[...still.keys()]);
  assert.notDeepEqual(moving,still);
  rig.pose(.6,.04,true,0,true);
  assert.deepEqual(matrices(),still);
  rig.pose(3.3,.04,false,null,true);
  assert.deepEqual(matrices(),still);
  kit.dispose();
});
