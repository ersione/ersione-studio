export const STEP=1/60;
export const COURSES=[
 {id:'sun',name:'여명의 풍혈',terrain:'아침빛 · 넓은 연속 코너',limit:52,medals:[30,38,48],length:4900,width:1.18,sky:['#4856a2','#ffbd97'],rock:'#985689',shape:[.6,2.6,6.2],gates:[.12,.29,.46,.65,.8,.94]},
 {id:'storm',name:'폭풍의 첨탑',terrain:'뇌우 · 좁은 S자 코스',limit:64,medals:[32,43,57],length:5200,width:.94,sky:['#14193d','#6974ae'],rock:'#433e79',shape:[1.1,4.8,9.4],gates:[.09,.22,.38,.54,.69,.86]},
 {id:'star',name:'별무리 고개',terrain:'밤하늘 · 급커브와 긴 직선',limit:70,medals:[35,47,62],length:5500,width:1.02,sky:['#171547','#655595'],rock:'#794585',shape:[.9,5.5,13.5],gates:[.11,.26,.42,.61,.77,.91]},
];
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function bend(course,z){const u=z/course.length*Math.PI*2,[a,b,c]=course.shape;return Math.sin(u*b)*a+Math.sin(u*c)*.39}
export function rise(course,z){return 17*Math.sin(z/300)+9*Math.sin(z/111)}
export function pad(index){return [-.54,.53,0,.54,-.5,0][index]}
export function fresh(course){return {course,z:0,x:0,v:0,vx:0,time:0,charge:62,boost:false,phase:'running',gate:0,pickups:0,flash:0,off:false,medal:null}}
export function advance(s,input={},dt=STEP){
 if(s.phase!=='running')return s;
 const {course:c}=s, off=Math.abs(s.x)>c.width, gas=input.gas?1:0, brake=input.brake?1:0;
 const boost=Boolean(input.boost&&gas&&s.charge>1&&!off), max=off?94:(boost?248:176);
 let v=clamp(s.v+(gas*(boost?102:77)-brake*192-23-(off?44:0))*dt,0,Math.max(max,s.v-96*dt));
 const drift=bend(c,s.z)*.35*(v/176)**2;
 const steer=(Number(Boolean(input.right))-Number(Boolean(input.left)));
 let vx=s.vx+((steer*2.15-drift)*(Math.min(1,v/55))-s.vx)*Math.min(1,dt*5.5);
 let x=clamp(s.x+vx*dt,-1.74,1.74), z=Math.min(c.length,s.z+v*dt),time=s.time+dt;
 let charge=clamp(s.charge+(boost?-31:2.2)*dt,0,100),gate=s.gate,pickups=s.pickups,flash=Math.max(0,s.flash-dt);
 if(gate<c.gates.length&&z>=c.gates[gate]*c.length){
  if(Math.abs(x-pad(gate))<.31){charge=clamp(charge+36,0,100);pickups++;flash=.48}
  gate++;
 }
 let phase='running',medal=null;
 if(z>=c.length){phase='finished';medal=time<=c.medals[0]?'gold':time<=c.medals[1]?'silver':time<=c.medals[2]?'bronze':null}
 else if(time>=c.limit)phase='timeout';
 return {...s,z,x,v,vx,time,charge,boost,phase,gate,pickups,flash,off,medal};
}
export function formatTime(t){return Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')}
