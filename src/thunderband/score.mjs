export const SAVE_KEY='ers-studio-thunderband-v1';
export const KEYS=[{label:'왼북',key:'F',arrow:'←',symbol:'◆'},{label:'오른북',key:'J',arrow:'→',symbol:'◉'}];
export const WINDOWS={perfect:.058,good:.12,hit:.175};
const L=0,R=1,B=2;
export const ENCORES=[
 {
  id:'owl',name:'황동 회랑',boss:'풍금지기 브론',epithet:'THE BRASS KEEPER',subtitle:'금이 간 풍금이 두 박자로 말을 걸어온다.',
  rule:'따라 치기',brief:'브론이 친 왼북·오른북을 들은 순서 그대로 따라 치세요.',
  meter:4,bpm:94,pitch:146.83,scale:[0,3,7,10,5,3,7,2],pass:.69,
  movements:[
   {name:'잠든 풍금',riffs:[[[0,L],[1,R],[2,L]],[[0,R],[1,L],[2,R],[3,L]],[[0,L],[1,R],[2,R],[3,L]],[[0,R],[1,L],[2,L],[3,R]]]},
   {name:'황동의 대답',riffs:[[[0,L],[1,R],[1.5,R],[3,L]],[[0,R],[.5,L],[2,R],[3,L]],[[0,L],[1,L],[2,R],[2.5,L],[3.5,R]],[[0,R],[.5,L],[1.5,R],[2.5,L],[3.5,R]]]}
  ]
 },
 {
  id:'mirror',name:'거울 극장',boss:'거울무희 마라',epithet:'THE MIRROR DANCER',subtitle:'무대가 뒤집힐 때 발소리는 박자 사이로 숨어든다.',
  rule:'반대로 치기',brief:'왼쪽으로 들리면 오른북, 오른쪽으로 들리면 왼북. 거울에 비친 곳을 치세요.',
  meter:4,bpm:110,pitch:165,scale:[0,7,8,3,5,2,7,11],pass:.71,
  movements:[
   {name:'유리 걸음',riffs:[[[0,R],[.5,L],[1.5,R],[3,L]],[[0,L],[1,R],[2.5,L],[3.5,R]],[[.5,L],[1.5,L],[2,R],[3.5,R]],[[0,R],[1.5,L],[2,R],[2.5,L],[3.5,R]]]},
   {name:'거꾸로 도는 왈츠',riffs:[[[.5,R],[1,L],[1.5,R],[2.5,L],[3,R]],[[0,L],[.5,L],[1.5,R],[2.5,R],[3.5,L]],[[0,R],[.5,L],[1.5,L],[2.5,R],[3.5,L]],[[0,L],[.5,R],[1,R],[2.5,L],[3,R],[3.5,L]]]}
  ]
 },
 {
  id:'storm',name:'폭풍 대극장',boss:'폭풍지휘자 템페스트',epithet:'THE STORM CONDUCTOR',subtitle:'구름섬의 악기들이 마침내 같은 숨을 쉰다.',
  rule:'3박자와 합주',brief:'셋까지 센 뒤 대답하세요. ◆와 ◉ 사이가 선으로 이어진 음표는 두 북을 동시에 치세요.',
  meter:3,bpm:124,pitch:123.47,scale:[0,7,2,9,5,7,10,11],pass:.72,
  movements:[
   {name:'천둥의 지휘봉',riffs:[[[0,L],[1,R],[2,B]],[[0,B],[1,R],[1.5,L],[2,R]],[[0,L],[.5,R],[1,B],[2,L]],[[0,B],[1,L],[1.5,R],[2.5,B]],[[0,R],[1,B],[2,L],[2.5,R]]]},
   {name:'구름섬 대합주',riffs:[[[0,B],[.5,L],[1,R],[1.5,L],[2,B]],[[0,R],[.5,L],[1.5,B],[2,R],[2.5,L]],[[0,B],[1,R],[1.5,L],[2,B],[2.5,R]],[[0,L],[.5,R],[1,B],[1.5,R],[2,B]],[[0,B],[.5,L],[1,R],[1.5,B],[2,L],[2.5,B]]]}
  ]
 }
];
const PRACTICE={id:'practice',name:'연습실',boss:'박자 연습',epithet:'SOUND CHECK',rule:'따라 치기',brief:'기준선에 닿을 때 F/J 또는 화면의 북을 누르세요. 결과에 따라 입력 보정을 조절할 수 있어요.',meter:4,bpm:84,pitch:146.83,scale:[0,3,7,10,5,3,7,2],pass:0,movements:[{name:'소리 맞추기',riffs:[[[0,L],[1,R],[2,L]],[[0,R],[1,L],[2,R],[3,L]],[[0,L],[1,R],[2,R],[3,B]]]}]};
const noteLanes=which=>which===B?[L,R]:[which];
export function buildScore(chapter,movement=0){
 const room=chapter==='practice'?PRACTICE:ENCORES[chapter];
 const part=room.movements[movement],beat=60/room.bpm;
 const countIn=room.meter, events=[],notes=[],cues=[],phases=[];
 part.riffs.forEach((riff,i)=>{
  const bar=countIn+i*room.meter*2;
  phases.push({at:bar*beat,kind:'call',phrase:i+1},{at:(bar+room.meter)*beat,kind:'answer',phrase:i+1});
  riff.forEach(([slot,which])=>{
   const cueAt=(bar+slot)*beat,answerAt=(bar+room.meter+slot)*beat;
   const mainNote=room.pitch*2**((room.scale[(i+Math.floor(slot)+movement*2)%room.scale.length]+5)/12);
   noteLanes(which).forEach(lane=>{
    cues.push({id:cues.length,at:cueAt,lane,pair:which===B});
    events.push({kind:'call',at:cueAt,lane,hz:mainNote*(lane===R?1.5:1)});
    notes.push({id:notes.length,at:answerAt,lane:room.id==='mirror'?1-lane:lane,pair:which===B});
   });
  });
 });
 const bars=part.riffs.length*2+2;
 for(let i=0;i<(bars-1)*room.meter+1;i++){
  const root=room.pitch*2**(room.scale[Math.floor(Math.max(0,i-countIn)/room.meter)%room.scale.length]/12);
  events.push({kind:'pulse',at:i*beat,strong:i%room.meter===0,hz:root,phrase:Math.floor(i/room.meter)});
 }
 const end=((bars-1)*room.meter+.9)*beat;
 phases.push({at:(bars-1)*room.meter*beat,kind:'outro',phrase:part.riffs.length});
 return {chapter,movement,room,part,beat,end,countIn,phrases:part.riffs.length,notes,cues,events:events.sort((a,b)=>a.at-b.at),phases};
}
export function getPhase(score,t){
 return score.phases.findLast(phase=>t>=phase.at)||{kind:'count',phrase:0};
}
const stamp=(state,result,lane,at)=>{state.feedback={result,lane,at,stamp:++state.serial};};
export function createTake(score){
 return {score,state:'playing',results:Array(score.notes.length).fill(null),perfect:0,good:0,edge:0,miss:0,stray:0,points:0,combo:0,best:0,feedback:null,serial:0,offsets:[]};
}
export function advanceTake(take,t,window=WINDOWS.hit){
 if(take.state!=='playing')return take;
 take.score.notes.forEach(note=>{
  if(take.results[note.id]||t<=note.at+window)return;
  take.results[note.id]='miss';take.miss++;take.combo=0;
  stamp(take,'miss',note.lane,t);
 });
 if(t>=take.score.end)take.state='finished';
 return take;
}
export function strike(take,lane,t,offset=0){
 if(take.state!=='playing'||!KEYS[lane])return null;
 const corrected=t-offset/1000;
 advanceTake(take,corrected);
 if(take.state!=='playing')return null;
 let selected=null,delta=Infinity;
 for(const note of take.score.notes){
  if(note.lane!==lane||take.results[note.id])continue;
  const distance=Math.abs(corrected-note.at);
  // At fast subdivisions, the judgement windows overlap. Preserve the
  // order of unanswered notes so a slightly late hit can't steal the next.
  if(distance<=WINDOWS.hit){delta=distance;selected=note;break;}
 }
 if(!selected||delta>WINDOWS.hit){
  if(getPhase(take.score,t).kind!=='answer')return null;
  take.stray++;take.combo=0;stamp(take,'stray',lane,t);return 'stray';
 }
 const result=delta<=WINDOWS.perfect?'perfect':delta<=WINDOWS.good?'good':'edge';
 take.results[selected.id]=result;take[result]++;
 const points=result==='perfect'?1000:result==='good'?850:640;
 take.points+=points;take.combo++;
 take.best=Math.max(take.combo,take.best);take.offsets.push(corrected-selected.at);
 stamp(take,result,lane,t);
 return result;
}
export function takeResult(take){
 const total=take.score.notes.length;
 const ratio=Math.max(0,(take.points-take.stray*85)/(total*1000));
 const offsets=[...take.offsets].sort((a,b)=>a-b);
 const i=Math.floor(offsets.length/2),mid=offsets.length?((offsets[i]+offsets[Math.floor((offsets.length-1)/2)])/2):0;
 const accuracy=Math.round(ratio*100);
 return {accuracy,passed:accuracy>=Math.round(take.score.room.pass*100),points:take.points,best:take.best,perfect:take.perfect,good:take.good,edge:take.edge,miss:take.miss,stray:take.stray,timing:Math.round(mid*1000),count:offsets.length,total};
}
export const initialProgress=()=>({version:1,unlocked:0,records:[null,null,null],checkpoint:null,offset:0,muted:false,crowned:false});
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function readResult(value,chapter,movement){
 if(!value||!int(value.accuracy,0,100)||typeof value.passed!=='boolean'||!int(value.points,0,60000)||!int(value.best,0,60))return null;
 if(value.passed&&value.accuracy<Math.round(ENCORES[chapter].pass*100))return null;
 if(!int(value.total,1,60)||!int(value.perfect,0,value.total)||!int(value.good,0,value.total)||!int(value.edge,0,value.total)||!int(value.miss,0,value.total)||!int(value.stray,0,6000))return null;
 if(value.perfect+value.good+value.edge+value.miss!==value.total||value.total!==buildScore(chapter,movement).notes.length)return null;
 return {accuracy:value.accuracy,passed:value.passed,points:value.points,best:value.best,perfect:value.perfect,good:value.good,edge:value.edge,miss:value.miss,stray:value.stray,total:value.total};
}
export function validateProgress(raw){
 const s=initialProgress();
 if(!raw||raw.version!==1)return s;
 for(let i=0;i<ENCORES.length;i++){
  const item=raw.records?.[i];
  const first=readResult(item?.first,i,0),second=readResult(item?.second,i,1);
  if(!first?.passed||!second?.passed)break;
  s.records[i]={first,second,accuracy:Math.round((first.accuracy+second.accuracy)/2)};
  s.unlocked=Math.min(i+1,ENCORES.length-1);
 }
 s.crowned=s.records.every(Boolean);
 if(int(raw.offset,-160,160))s.offset=raw.offset;
 s.muted=raw.muted===true;
 const cp=raw.checkpoint;
 if(cp&&int(cp.chapter,0,s.unlocked)&&[0,1].includes(cp.movement)){
  const first=cp.movement===1?readResult(cp.first,cp.chapter,0):null;
  s.checkpoint={chapter:cp.chapter,movement:first?.passed?1:0,first:first?.passed?first:null};
 }
 return s;
}
export function startCheckpoint(progress,chapter,movement=0,first=null){
 return {...progress,checkpoint:{chapter,movement,first}};
}
export function completeMovement(progress,chapter,movement,first,result){
 if(chapter==='practice'||!result.passed)return progress;
 if(movement===0)return startCheckpoint(progress,chapter,1,result);
 if(!first?.passed)return progress;
 const records=[...progress.records],accuracy=Math.round((first.accuracy+result.accuracy)/2);
 if(!records[chapter]||records[chapter].accuracy<accuracy)records[chapter]={first,second:result,accuracy};
 return {...progress,records,checkpoint:null,unlocked:Math.max(progress.unlocked,Math.min(chapter+1,ENCORES.length-1)),crowned:records.every(Boolean)};
}
