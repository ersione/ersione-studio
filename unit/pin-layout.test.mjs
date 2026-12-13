import test from 'node:test';
import assert from 'node:assert/strict';
import {placeIslandPins} from '../src/world/pin-layout.js';

test('narrow charts clamp edge labels, separate neighbours and avoid overlays',()=>{
  const pins=[
    {id:'left',x:10,y:250,width:78,height:28},
    {id:'right',x:307,y:288,width:97,height:28},
    {id:'neighbour',x:291,y:291,width:92,height:28},
    {id:'bottom',x:52,y:391,width:96,height:28}
  ];
  const avoid=[{left:0,right:110,top:325,bottom:400}];
  const boxes=placeIslandPins(pins,320,400,avoid);
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  boxes.forEach((a,i)=>{
    assert.ok(a.left>=8&&a.top>=8&&a.right<=312&&a.bottom<=392);
    for(const b of [...boxes.slice(0,i),...avoid])assert.equal(overlaps(a,b),false,a.id);
  });
  assert.deepEqual(placeIslandPins(pins,320,400,avoid),boxes);
});
