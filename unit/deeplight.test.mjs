import test from 'node:test';
import assert from 'node:assert/strict';
import {STEP,ZONES,advance,availableModules,blocked,cleanProgress,command,currentAt,goalReady,installModule,makeDive,nearby,secureProgress} from '../src/deeplight/engine.mjs';

const settle=(state,sec,input={})=>{for(let i=0;i<Math.round(sec/STEP);i++)state=advance(state,input);return state;};
const by=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);

test('sonar has a timed expanding front, finite range and a real resource/cooldown cost',()=>{
 const z=ZONES[0], archive=z.sites.find(p=>p.kind==='archive'), s={...makeDive(z),x:archive.x-141,y:archive.y,atDock:false};
 const scanned=command(s,'sonar');
 assert.equal(scanned.event,'sonar');
 assert.ok(scanned.air<s.air);
 assert.equal(command(scanned,'sonar'),scanned);
 assert.deepEqual(settle(scanned,.3).scanned,[]);
 const found=settle(scanned,.8);
 assert.deepEqual(found.scanned,[archive.id]);
 assert.equal(command(found,'action').collected.length,0,'distant targets are not interactable');
 const close={...found,x:archive.x-10,y:archive.y};
 assert.equal(nearby(close).id,archive.id);
 assert.match(command(close,'action').message,/항해 일지/);
});

test('terrain, station power gate and hull collision are real obstacles',()=>{
 const z=ZONES[2];
 assert.ok(blocked(z,z.gate,300,17,false));
 assert.ok(!blocked(z,z.gate,300,17,true));
 const s=makeDive(z);
 const power=z.sites.find(p=>p.kind==='power');
 const after=command({...s,x:power.x,y:power.y,atDock:false,scanned:[power.id]},'action');
 assert.equal(after.powered,true);
 const hurt=settle({...s,x:70,y:244,vx:-140,atDock:false},5,{left:true});
 assert.ok(hurt.hull<100&&hurt.hull>0);
 assert.ok(hurt.x>=53);
});

test('oxygen is finite, the air buoy is single-use, dock repairs and time pauses at safe arrival',()=>{
 const z=ZONES[0], air=z.sites.find(p=>p.kind==='air');
 const s={...makeDive(z),x:air.x,y:air.y,air:25,atDock:false};
 const repaired=command(s,'action');
 assert.equal(repaired.air,65);
 assert.equal(command(repaired,'action').air,65);
 assert.equal(settle({...s,air:.01},1).phase,'lost');
 assert.equal(command({...repaired,atDock:true,hull:69},'action').hull,100);
 const last=makeDive(ZONES[2]);
 assert.equal(settle({...last,escape:1},2).escape,1);
 assert.equal(settle({...last,x:180,escape:1},2).phase,'lost');
});

test('upgrades create distinct trade-offs and only become available after securing a mission',()=>{
 const z=ZONES[1], s=makeDive(z);
 assert.equal(installModule(cleanProgress(null),'air').upgrades.length,0);
 let p=cleanProgress({cleared:['reef']});
 assert.equal(availableModules(p),1);
 p=installModule(p,'air');
 assert.equal(availableModules(p),0);
 assert.equal(makeDive(z,p.upgrades).air,135);
 assert.ok(settle(makeDive(z,['motor']),.5,{right:true}).vx>settle(s,.5,{right:true}).vx);
 assert.ok(command(makeDive(z,['echo']),'sonar').pulses[0].range>command(s,'sonar').pulses[0].range);
 assert.ok(Math.abs(currentAt(z,507,378)[0])>40);
});

test('corrupt saves get normalized; an abandoned attempt cannot award or overwrite secured logs',()=>{
 const p=cleanProgress({cleared:['reef','station'],logs:['r1','r1','s1','x'],upgrades:['air','motor','x']});
 assert.deepEqual(p,{cleared:['reef'],logs:['r1'],upgrades:['air']});
 assert.deepEqual(secureProgress(p,{...makeDive(ZONES[1]),phase:'lost',collected:['c1']}),p);
});

// Keep the travel solvable using actual movement for both legs. A coarse survey
// planner picks waypoints through collision margins; controls still accelerate,
// drift, spend oxygen, use sonar, and interact only within range.
function path(s,end){
 const z=s.zone,step=20;
 const safety=(x,y)=>!blocked(z,x,y,31,s.powered);
 const lineOk=(a,b)=>{
  const count=Math.max(1,Math.ceil(by(a,b)/9));
  for(let i=1;i<=count;i++)if(!safety(a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count))return false;
  return true;
 };
 const snap=p=>({x:Math.round(p.x/step)*step,y:Math.round(p.y/step)*step});
 const key=p=>p.x+':'+p.y;
 const start=snap(s),goal=snap(end),q=[start],prior=new Map([[key(start),null]]);
 for(let i=0;i<q.length;i++){
  const p=q[i];if(key(p)===key(goal))break;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const n={x:p.x+dx*step,y:p.y+dy*step},id=key(n);
   if(prior.has(id)||!lineOk(p,n))continue;prior.set(id,p);q.push(n);
  }
 }
 assert.ok(prior.has(key(goal)),'chart is traversable to '+end.id);
 const pts=[end];for(let p=goal;p;p=prior.get(key(p)))pts.push(p);pts.reverse();
 const reduced=[];let i=-1;
 while(i<pts.length-1){
  let j=pts.length-1;for(;j>i+1;j--)if(lineOk(pts[i]||s,pts[j]))break;
  reduced.push(pts[j]);i=j;
 }
 return reduced;
}
function pilot(s,end){
 if(by(s,end)<22)return s;
 for(const p of path(s,end)){
  let i=0;
  while(by(s,p)>18&&i++<1500&&s.phase==='dive'){
   const dx=p.x-s.x,dy=p.y-s.y,mag=Math.max(1,Math.hypot(dx,dy));
   const [cx,cy]=currentAt(s.zone,s.x,s.y);
   const v=Math.min(151,mag*3);
   const x=dx/mag*v-cx*.92+(dx/mag*v-s.vx)*.22;
   const y=dy/mag*v-cy*.92+(dy/mag*v-s.vy)*.22;
   const phase=(i*.61803398875)%1;
   const xOn=phase<Math.min(1,Math.abs(x)/133),yOn=(phase+.37)%1<Math.min(1,Math.abs(y)/133);
   const input={right:xOn&&x>0,left:xOn&&x<0,down:yOn&&y>0,up:yOn&&y<0};
   s=advance(s,input);
  }
  assert.equal(s.phase,'dive',s.zone.id+' failed reaching '+end.id+' '+JSON.stringify({x:s.x,y:s.y,air:s.air,hull:s.hull,escape:s.escape}));
  assert.ok(i<1500, 'pilot stalled: '+s.zone.id+' '+end.id+' at '+s.x+':'+s.y);
 }
 return s;
}
test('all three maps allow full live-physics routes; final escape secures the archive only after docking',()=>{
 let p=cleanProgress(null);
 for(const zone of ZONES){
  let s=makeDive(zone,p.upgrades);
  const dock={...zone.start,id:'dock'};
  const points=zone.sites.slice().sort((a,b)=>a.x-b.x);
  for(const target of points){
   s=pilot(s,target);
   if(target.kind!=='air'&&!s.scanned.includes(target.id)){
    if(s.time<s.scanReady)s=settle(s,s.scanReady-s.time+.03);
    s=settle(command(s,'sonar'),.48);
   }
   if(by(s,target)>40)s=pilot(s,target);
   s=command(s,'action');
   assert.ok(s.collected.includes(target.id),zone.id+' picked up '+target.id);
  }
  assert.ok(goalReady(s));
  assert.equal(s.phase,'dive');
  if(zone.id==='station')assert.ok(s.escape>0);
  s=pilot(s,dock);
  assert.ok(s.atDock);
  s=command(s,'action');
  assert.equal(s.phase,'secured');
  p=secureProgress(p,s);
  if(zone.id==='reef')p=installModule(p,'air');
  if(zone.id==='caves')p=installModule(p,'motor');
 }
 assert.deepEqual(p.cleared,['reef','caves','station']);
 assert.equal(p.logs.length,8);
});
