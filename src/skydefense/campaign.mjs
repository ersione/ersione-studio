export const WIDTH=1000, HEIGHT=560, STEP=78
export const SAVE_KEY='ers-studio-skydefense-campaign-v1'
export const SOUND_KEY='ers-studio-skydefense-sound'
export const BUILD={
  bolt:{name:'태양 석궁',role:'정밀 · 중장거리',help:'앞선 적을 빠르게 사격합니다.',cost:54,damage:18,range:157,period:5,ink:'#ffda94',symbol:'bolt'},
  frost:{name:'서리 풍차',role:'감속 · 장갑 약화',help:'적을 늦추고 장갑을 약화시킵니다.',cost:47,damage:8,range:134,period:7,ink:'#a7edf8',symbol:'frost'},
  prism:{name:'폭풍 박격포',role:'포격 · 범위 피해',help:'밀집한 적에게 강하고 장갑을 관통합니다.',cost:69,damage:33,range:169,period:12,ink:'#ffa5af',symbol:'prism'},
  arc:{name:'뇌광 첨탑',role:'연쇄 · 차폐 해제',help:'인근 비행선에 번개가 번집니다.',cost:79,damage:26,range:151,period:9,ink:'#d6b8ff',symbol:'arc'},
}
const pack=(kind,n,space,at=0,lane=0)=>Array.from({length:n},(_,i)=>({kind,at:at+i*space,lane:lane==='alternate'?i%2:lane}))
const wave=(name,note,expected,...fleets)=>({name,note,expected,fleet:fleets.flat().sort((a,b)=>a.at-b.at)})
const boss=(kind,at=32,lane=0)=>pack(kind,1,0,at,lane)

export const FOES={
 scout:{name:'날쌘 연',hp:54,speed:13.5,reward:9,breach:1,ink:'#ffe5b3'},
 shell:{name:'철갑 수송선',hp:171,speed:8.1,reward:16,breach:2,armor:.40,ink:'#ffc5a2'},
 swarm:{name:'나방 편대',hp:70,speed:15.8,reward:7,breach:1,ink:'#f8a6c1'},
 veil:{name:'가림막 순양함',hp:177,speed:9.3,reward:18,breach:2,armor:.22,ward:38,ink:'#c7b9ff'},
 anvil:{name:'청동 갑주',hp:780,speed:7.5,reward:105,breach:5,armor:.44,ink:'#ffac76',gimmick:'과충전 차폐'},
 manta:{name:'흰꼬리 가오리',hp:1170,speed:9.2,reward:115,breach:6,ward:92,ink:'#a5e9fc',gimmick:'가속 돌진'},
 eclipse:{name:'검은 노을',hp:1840,speed:8.6,reward:135,breach:8,armor:.26,ward:134,ink:'#f7a8d3',gimmick:'공명 교란'}
}
export const MISSIONS=[
 {
   id:'ember',name:'붉은 등대',tag:'황혼의 첫 불빛',label:'황혼 · 단일 항로',brief:'북쪽 하늘에서 온 선단이 등대로 향합니다. 굽은 길에서 발을 묶고 포격으로 마무리하세요.',
   gain:'뇌광 첨탑 설계도를 확보합니다.',life:12,coins:182,lanes:['등대 항로'],
   colors:{sky:'#26385e',haze:'#c87465',upper:'#efd09a',light:'#fff2ca',stone:'#203350',face:'#40516d',grass:'#87908c',route:'#ffd4a0',mist:'#e7b9a5'},
   paths:[[[-40,312],[117,312],[204,208],[365,208],[435,405],[610,405],[705,265],[849,265],[925,190]]],
   pads:[[123,241],[271,288],[371,126],[490,326],[541,457],[642,317],[770,198],[828,347]],
   waves:[
     wave('붉은 연','빠른 정찰대를 석궁으로 끊으세요. 굽은 곳에서는 한 포탑이 두 구간을 맡을 수 있어요.',['scout'],pack('scout',12,8)),
     wave('철의 행렬','철갑 수송선은 직격 피해를 줄입니다. 서리로 장갑을 약화시키거나 박격포로 관통하세요.',['scout','shell'],pack('shell',8,15,8),pack('scout',10,9)),
     wave('날개의 물결','나방 편대가 대열을 좁힙니다. 서리 풍차 뒤에 박격포를 두면 아주 효율적입니다.',['swarm','shell'],pack('swarm',25,3),pack('shell',6,18,19)),
     wave('청동 갑주','기함은 체력이 약해지면 차폐막을 충전합니다. 경고 중 낙뢰를 쓰면 충전을 끊습니다.',['anvil','shell','swarm'],boss('anvil',26),pack('shell',7,13),pack('swarm',16,4,38))
   ]
 },
 {
   id:'reef',name:'빙류 수문',tag:'두 갈래로 흐르는 구름',label:'폭설 · 두 갈래 항로',brief:'빙류 수문 아래로 두 항로가 만납니다. 수문을 닫아 다음 적을 배치한 포탑 쪽으로 유도하세요.',
   gain:'최종 요새부터 공세마다 낙뢰를 두 번 충전합니다.',life:14,coins:293,lanes:['북쪽 얼음굴','남쪽 수로'],
   colors:{sky:'#122f47',haze:'#538aa0',upper:'#b5e6e9',light:'#d5fff7',stone:'#142f4d',face:'#39617f',grass:'#7ab1b7',route:'#b7f5ef',mist:'#a3d3e5'},
   paths:[
     [[-40,288],[182,288],[252,139],[428,141],[540,285],[749,285],[904,199]],
     [[-40,288],[182,288],[275,434],[518,434],[637,285],[749,285],[904,199]]
   ],pads:[[126,215],[275,214],[420,79],[380,366],[530,354],[602,202],[728,358],[827,220]],
   waves:[
     wave('작은 표류자','두 길을 번갈아 탑니다. 첫 편대를 보고 어느 쪽 수문을 닫을지 정하세요.',['scout','swarm'],pack('scout',12,8,0,'alternate'),pack('swarm',8,6,33,'alternate')),
     wave('빙맥의 유령','가림막 순양함의 차폐막은 뇌광 첨탑과 낙뢰로 곧바로 벗길 수 있어요.',['veil','shell'],pack('veil',9,13,0,'alternate'),pack('shell',11,11,20,'alternate')),
     wave('두 갈래 역류','북쪽에는 수송선, 남쪽에는 나방 떼가 몰립니다. 수문 제어만으로 혼잡한 길을 만들 수 있어요.',['shell','swarm','veil'],pack('shell',8,12,0,0),pack('swarm',28,3,6,1),pack('veil',6,16,29,'alternate')),
     wave('흰꼬리 가오리','기함이 속도를 높이기 전 서리 풍차로 발을 묶으세요. 낙뢰로 가속을 끊을 수도 있습니다.',['manta','veil','swarm'],boss('manta',32,1),pack('veil',8,13,0,'alternate'),pack('swarm',22,4,36,'alternate'))
   ]
 },
 {
   id:'crown',name:'월식 왕관',tag:'검은 달 아래 마지막 방어선',label:'월식 · 교차 항로',brief:'월식 사이로 왕관 요새가 모습을 드러냅니다. 중앙 교차로를 지키되 포탑을 한 곳에 모두 몰아 두지 마세요.',
   gain:'구름 방벽 인장을 발견합니다.',life:16,coins:345,lanes:['상층 회랑','하층 회랑'],
   colors:{sky:'#251d46',haze:'#785886',upper:'#ff9eac',light:'#ffe3dc',stone:'#161733',face:'#493f71',grass:'#867eab',route:'#ffc4cf',mist:'#ceb0d8'},
   paths:[
     [[-40,246],[133,246],[224,145],[409,145],[500,359],[690,359],[758,268],[922,268]],
     [[-40,246],[133,246],[220,397],[395,397],[548,167],[693,167],[758,268],[922,268]]
   ],pads:[[130,318],[256,231],[352,476],[440,290],[550,87],[566,424],[660,248],[829,352]],
   waves:[
     wave('왕관의 문지기','상하 회랑이 중앙에서 만납니다. 교차로에 포탑을 두면 두 항로를 엄호할 수 있어요.',['shell','scout','veil'],pack('shell',6,16,8,'alternate'),pack('scout',12,8,0,'alternate'),pack('veil',4,20,45,'alternate')),
     wave('별이 지는 밤','두 회랑이 동시에 붐빕니다. 여러 대를 명중시킬 때 두 발의 낙뢰를 나누어 쓰세요.',['swarm','veil'],pack('swarm',34,3,0,'alternate'),pack('veil',9,11,22,'alternate')),
     wave('무너지는 궤도','차폐함 뒤에 철갑 선단이 따라옵니다. 방어력이 높은 포탑에 구름석을 집중하세요.',['veil','shell','swarm'],pack('veil',11,10,0,'alternate'),pack('shell',11,12,11,'alternate'),pack('swarm',22,3,42,'alternate')),
     wave('검은 노을','교란 범위가 표시되면 낙뢰를 쓰세요. 발동을 놓치면 가까운 포탑이 잠시 멈춥니다.',['eclipse','veil','shell','swarm'],boss('eclipse',44),pack('veil',10,12,0,'alternate'),pack('shell',8,12,30,'alternate'),pack('swarm',26,3,48,'alternate'))
   ]
 }
]
for(const m of MISSIONS){
 m.routes=m.paths.map(path=>{
   const steps=path.slice(1).map(([x,y],i)=>({length:Math.hypot(x-path[i][0],y-path[i][1]),x,y}))
   return {path,steps,total:steps.reduce((n,s)=>n+s.length,0)}
 })
}
export function location(mission,lane,d){
 const {path,steps}=MISSIONS[mission].routes[lane] || MISSIONS[mission].routes[0]
 for(let i=0;i<steps.length;i++){
   const {length,x,y}=steps[i], [a,b]=path[i]
   if(d<=length)return [a+(x-a)*d/length,b+(y-b)*d/length,Math.atan2(y-b,x-a)]
   d-=length
 }
 const [x,y]=path.at(-1), [a,b]=path.at(-2)
 return [x,y,Math.atan2(y-b,x-a)]
}
const total=(mission,lane)=>MISSIONS[mission].routes[lane].total
export const unlocked=(mission,kind)=>Object.hasOwn(BUILD,kind)&&(kind!=='arc'||mission>=1)
export const upgradePrice=t=>Math.ceil(BUILD[t.kind].cost*(t.level===1?.79:1.1))
export const sellPrice=t=>Math.floor((BUILD[t.kind].cost+(t.level>=2?upgradePrice({...t,level:1}):0)+(t.level>=3?upgradePrice({...t,level:2}):0))*.72)
export function towerStats(t){
 const base=BUILD[t.kind],spread=t.branch==='reach',power=t.branch==='power'
 return {range:base.range+(t.level-1)*14+(spread?33:0),damage:Math.round(base.damage*(1+(t.level-1)*.68+(power?.62:0))),period:Math.max(3,base.period-(t.level-1)),extra:spread?24:0}
}
export const freshMission=(mission=0,records=[],kills=0)=>({
 phase:'ready',mission,wave:0,coins:MISSIONS[mission].coins,life:MISSIONS[mission].life,score:kills,fortKills:0,records,
 towers:MISSIONS[mission].pads.map(()=>null),gate:'split',gateUsed:false,elapsed:0,spawn:0,enemies:[],fx:[],charges:mission===2?2:1
})
export function checkpoint(s){
 return {v:1,mission:s.mission,wave:s.wave,phase:s.phase==='won'?'won':s.phase==='cleared'?'cleared':'ready',towers:s.towers.map(t=>t?{kind:t.kind,level:t.level,branch:t.branch??null}:null),coins:s.coins,life:s.life,score:s.score,fortKills:s.fortKills,records:s.records,gate:s.gate}
}
export function restore(raw){
 try{
 const p=typeof raw==='string'?JSON.parse(raw):raw
 const n=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
 if(!p||p.v!==1||!n(p.mission,0,MISSIONS.length-1))return null
 const m=MISSIONS[p.mission]
 if(!n(p.wave,0,m.waves.length-1)||!n(p.life,1,m.life)||!n(p.coins,0,25000)||!n(p.score,0,10000)||!n(p.fortKills,0,p.score))return null
 if(!['ready','cleared','won'].includes(p.phase)||!['split','north','south'].includes(p.gate)||(!p.mission&&p.gate!=='split'))return null
 if((p.phase==='won'||p.phase==='cleared')&&p.wave!==m.waves.length-1)return null
 if(p.phase==='won'&&p.mission!==MISSIONS.length-1||p.phase==='cleared'&&p.mission===MISSIONS.length-1)return null
 if(!Array.isArray(p.records)||p.records.length!==p.mission+(p.phase==='ready'?0:1)||!p.records.every((r,i)=>r&&n(r.life,1,MISSIONS[i].life)&&n(r.stars,1,3)&&n(r.kills,0,2000)))return null
 if(!Array.isArray(p.towers)||p.towers.length!==m.pads.length)return null
 if(!p.towers.every(t=>t===null||(t&&unlocked(p.mission,t.kind)&&n(t.level,1,3)&&(t.level===3?['reach','power'].includes(t.branch):t.branch===null))))return null
 return {...freshMission(p.mission,p.records,p.score),...p,towers:p.towers.map(t=>t?{...t,cd:0,jam:0}:null)}
 }catch{return null}
}
const canAct=s=>s.phase==='ready'||s.phase==='battle'
export function command(s,a){
 if(a.type==='next'&&s.phase==='cleared')return freshMission(s.mission+1,s.records,s.score)
 if(!canAct(s))return s
 const m=MISSIONS[s.mission]
 switch(a.type){
 case 'start':
   if(s.phase!=='ready')return s
   return {...s,phase:'battle',elapsed:0,spawn:0,enemies:[],fx:[],gateUsed:false,charges:s.mission===2?2:1,towers:s.towers.map(t=>t?{...t,cd:0,jam:0}:null)}
 case 'repair':
   if(s.phase!=='ready'||s.coins<36||s.life===m.life)return s
   return {...s,coins:s.coins-36,life:Math.min(m.life,s.life+2)}
 case 'gate':
   if(!s.mission||s.gateUsed||!['split','north','south'].includes(a.gate)||s.gate===a.gate)return s
   return {...s,gate:a.gate,gateUsed:s.phase==='battle',fx:[...s.fx,{type:'gate',ttl:20}]}
 case 'strike': {
   if(s.phase!=='battle'||!s.charges||!s.enemies.length)return s
   // A charged flagship takes priority so the emergency ability is also a dependable interrupt.
   const target=s.enemies.find(e=>e.wind>0)??s.enemies.reduce((a,b)=>a.d/total(s.mission,a.lane)>b.d/total(s.mission,b.lane)?a:b)
   const [x,y]=location(s.mission,target.lane,target.d)
   const enemies=s.enemies.map(e=>{
     const [a,b]=location(s.mission,e.lane,e.d)
     if(Math.hypot(x-a,y-b)>166&&e.id!==target.id)return e
     return {...e,hp:e.hp-(e.id===target.id?128:83),ward:0,slow:Math.max(e.slow,27),wind:0}
   })
   return {...s,enemies,charges:s.charges-1,fx:[...s.fx,{type:'strike',x,y,ttl:18,ink:'#ffeab6'}]}
 }
 default: {
   if(!Number.isInteger(a.pad)||!m.pads[a.pad])return s
   const t=s.towers[a.pad], towers=[...s.towers]
   let cost=0
   if(a.type==='build'&&!t&&unlocked(s.mission,a.kind)){
     cost=BUILD[a.kind].cost;towers[a.pad]={kind:a.kind,level:1,branch:null,cd:0,jam:0}
   }else if(a.type==='upgrade'&&t&&t.level<3&&(t.level===1||['reach','power'].includes(a.branch))){
     cost=upgradePrice(t);towers[a.pad]={...t,level:t.level+1,branch:t.level===2?a.branch:null,cd:0}
   }else if(a.type==='sell'&&t&&s.phase==='ready'){cost=-sellPrice(t);towers[a.pad]=null}
   else return s
   if(cost>s.coins)return s
   return {...s,towers,coins:s.coins-cost}
 }
 }
}
const square=(a,b,x,y)=>(a-x)**2+(b-y)**2

export function advance(s){
 if(s.phase!=='battle')return s
 const {pads,waves,life:max}=MISSIONS[s.mission], w=waves[s.wave],elapsed=s.elapsed+1
 let spawn=s.spawn,life=s.life,coins=s.coins,score=s.score,fortKills=s.fortKills
 const fx=s.fx.filter(f=>f.ttl>1).map(f=>({...f,ttl:f.ttl-1}))
 const towers=s.towers.map(t=>t?{...t,cd:Math.max(0,t.cd-1),jam:Math.max(0,t.jam-1)}:null)
 let enemies=s.enemies.map(e=>{
   const spec=FOES[e.kind]
   const next={...e,slow:Math.max(0,e.slow-1),rush:Math.max(0,e.rush-1),wind:Math.max(0,e.wind-1)}
   if(e.hp>0&&spec.gimmick){
     if(e.wind===1){
       const [x,y]=location(s.mission,e.lane,e.d)
       if(e.kind==='anvil')next.ward+=240
       else if(e.kind==='manta')next.rush=38
       else towers.forEach((t,i)=>{if(t&&square(...pads[i],x,y)<182**2)t.jam=31})
       fx.push({type:'hazard',x,y,ttl:20,ink:spec.ink})
     }else if(!e.wind&&(e.cast===0&&e.hp<e.max*.83||e.cast===1&&e.kind==='eclipse'&&e.hp<e.max*.43)){
       next.wind=40;next.cast++
     }
   }
   next.d+=spec.speed*(next.slow?(.55):1)*(next.rush?1.85:1)*(next.wind?.68:1)
   return next
 })
 while(spawn<w.fleet.length&&w.fleet[spawn].at<=s.elapsed){
   const {kind,lane}=w.fleet[spawn], spec=FOES[kind]
   const entry=s.gate==='north'?0:s.gate==='south'?1:lane
   enemies.push({id:spawn++,lane:entry,kind,hp:spec.hp,max:spec.hp,ward:spec.ward??0,d:0,slow:0,wind:0,rush:0,cast:0})
 }
 const points=enemies.map(e=>location(s.mission,e.lane,e.d))
 function hit(i,amount,kind){
   const e=enemies[i],spec=FOES[e.kind]
   if(e.ward>0){
     if(kind==='arc')e.ward=0
     else {
       const absorb=Math.min(e.ward,amount)
       e.ward-=absorb;amount-=absorb
     }
   }
   const armor=kind==='prism'?0:(spec.armor??0)*(e.slow?.34:1)
   e.hp-=amount*(1-armor)
 }
 towers.forEach((t,i)=>{
   if(!t||t.cd||t.jam)return
   const [x,y]=pads[i], stats=towerStats(t), base=BUILD[t.kind]
   let target=-1,best=-1
   for(let j=0;j<enemies.length;j++){
     const e=enemies[j],progress=e.d/total(s.mission,e.lane)
     if(e.hp>0&&progress<1&&progress>best&&square(...points[j].slice(0,2),x,y)<=stats.range**2){target=j;best=progress}
   }
   if(target<0)return
   const [a,b]=points[target]
   hit(target,stats.damage,t.kind)
   if(t.kind==='frost')enemies[target].slow=Math.max(enemies[target].slow,18+t.level*3)
   if(t.kind==='prism'||t.kind==='arc'||t.kind==='frost'){
     const r=(t.kind==='prism'?55:t.kind==='arc'?80:46)+stats.extra
     let chain=0
     for(let j=0;j<enemies.length;j++){
       if(j===target||enemies[j].hp<=0||square(...points[j].slice(0,2),a,b)>r*r)continue
       if(t.kind==='arc'&&chain++>=t.level+1)break
       if(t.kind==='frost')enemies[j].slow=Math.max(enemies[j].slow,12+t.level*2)
       hit(j,stats.damage*(t.kind==='prism'?.74:.47),t.kind)
       if(t.kind==='arc')fx.push({type:'arc',x:a,y:b,a:points[j][0],b:points[j][1],ttl:5,ink:base.ink})
     }
   }
   fx.push({type:t.kind,x,y,a,b,ttl:t.kind==='prism'?9:5,ink:base.ink})
   t.cd=stats.period
 })
 enemies=enemies.filter((e,i)=>{
   const spec=FOES[e.kind], [x,y]=points[i]
   if(e.hp<=0){score++;fortKills++;coins+=spec.reward;fx.push({type:'pop',x,y,ttl:12,ink:spec.ink,big:!!spec.gimmick});return false}
   if(e.d>=total(s.mission,e.lane)){life=Math.max(0,life-spec.breach);fx.push({type:'leak',x,y,ttl:17,ink:'#ffad99'});return false}
   return true
 })
 const done=spawn===w.fleet.length&&!enemies.length
 const common={...s,spawn,life,coins,score,fortKills,elapsed,towers,enemies,fx}
 if(life<=0)return {...common,phase:'lost'}
 if(!done)return common
 if(s.wave<waves.length-1)return {...common,phase:'ready',wave:s.wave+1,fx:[],coins:coins+35+life}
 const stars=life===max?3:life>=Math.ceil(max*.65)?2:1
 return {...common,phase:s.mission===MISSIONS.length-1?'won':'cleared',records:[...s.records,{life,stars,kills:fortKills}]}
}
