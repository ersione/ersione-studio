// All coordinates are chart metres. The renderer and simulator share the same survey.
export const SAVE_KEY='ersione-deeplight-campaign-v1';
export const STEP=1/60;
export const UPGRADES=[
 {id:'air',code:'O₂',name:'보조 산소 탱크',desc:'산소 용량 +35%. 먼 신호까지 들러올 여유를 확보합니다.'},
 {id:'motor',code:'50',name:'역류 추진기',desc:'최고 속도 +24%, 물살 영향 감소. 협곡과 탈출에 유리합니다.'},
 {id:'echo',code:'◉',name:'장거리 소나',desc:'탐지 거리 +33%, 충전 시간 감소. 숨겨진 신호를 일찍 찾습니다.'},
];
export const ZONES=[
 {
  id:'reef',code:'I',name:'발광 암초',en:'THE LUMINOUS REEF',depth:74,length:1770,air:1.65,start:{x:108,y:239},tone:'reef',
  line:'꺼진 등대 아래서, 산호 사이로 조난 신호가 반복된다.',
  objective:'항로 기록기를 열고 서쪽 등대 도크로 돌아오세요.',
  ceiling:[[0,104],[140,105],[260,70],[440,140],[565,208],[690,140],[804,48],[1120,49],[1290,162],[1420,155],[1540,98],[1770,145]],
  floor:[[0,402],[180,427],[330,370],[530,501],[680,529],[840,468],[950,347],[1050,367],[1240,507],[1390,445],[1540,520],[1770,405]],
  islands:[[[560,356],[610,333],[705,340],[760,389],[706,407],[627,402]]],
  flows:[{x:1110,y:277,rx:112,ry:63,vx:-28,vy:15}],
  sites:[
   {id:'r1',kind:'record',x:1425,y:289,name:'항로 기록기',entry:'등대는 바다를 향해 켜진 게 아니었다. 아래에서 집으로 돌아오라는 신호였다.'},
   {id:'rArchive',kind:'archive',x:656,y:452,name:'산호 아래 편지',entry:'“오늘도 23시 14분. 부표를 세 번 점멸해 줘. 아직 그걸 듣는 사람이 있어.”'},
   {id:'rAir',kind:'air',x:990,y:269,name:'정비용 산소 부표'},
  ]
 },
 {
  id:'caves',code:'II',name:'역류 동굴',en:'THE TIDAL CAVES',depth:183,length:2200,air:2.03,start:{x:100,y:234},tone:'caves',
  line:'되돌아오는 물살 속에 기지의 위치를 아는 중계기가 묻혀 있다.',
  objective:'두 중계기를 조사하고 서쪽 도크에 기록을 전달하세요.',
  ceiling:[[0,101],[190,81],[298,166],[495,222],[618,288],[774,221],[931,107],[1110,51],[1240,104],[1380,239],[1500,242],[1620,159],[1750,123],[1910,150],[2200,56]],
  floor:[[0,394],[180,430],[352,490],[498,475],[618,464],[740,541],[900,517],[970,382],[1120,357],[1230,432],[1380,527],[1590,535],[1768,423],[1960,510],[2200,520]],
  islands:[[[820,325],[880,275],[984,253],[1054,300],[984,332],[917,369]],[[1564,359],[1671,272],[1790,244],[1870,291],[1832,335],[1676,385]]],
  flows:[{x:507,y:378,rx:184,ry:91,vx:-68,vy:14},{x:1084,y:211,rx:156,ry:100,vx:48,vy:-60},{x:1472,y:436,rx:150,ry:93,vx:-72,vy:3},{x:1846,y:381,rx:104,ry:67,vx:42,vy:35}],
  sites:[
   {id:'c1',kind:'record',x:705,y:433,name:'중계기 A · 해류',entry:'관제 기록: 서쪽 침수 통로에는 하루 두 번, 바다 전체가 숨을 들이쉬는 듯한 역류가 찾아온다.'},
   {id:'c2',kind:'record',x:1957,y:246,name:'중계기 B · 좌표',entry:'수신 좌표 03.14 / 서쪽 도크. 살아 있는 신호가 심해 기지 안쪽에서 확인되었다.'},
   {id:'cArchive',kind:'archive',x:1131,y:136,name:'관제사의 항해 수첩',entry:'“장비는 모두 버려도 좋다. 신호가 누군가에게 닿는 마지막 순간까지, 그 주파수만 잊지 말 것.”'},
   {id:'cAir',kind:'air',x:1321,y:385,name:'침수 통로 산소 부표'},
  ]
 },
 {
  id:'station',code:'III',name:'침수된 심해 기지',en:'THE DROWNED STATION',depth:356,length:2420,air:2.25,start:{x:101,y:231},tone:'station',
  line:'등대의 마지막 교대 근무가 멈춘 곳. 아직 꺼지지 않은 불이 하나 남았다.',
  objective:'보조 전원을 켜고 중앙 신호핵을 인양한 뒤, 경보가 끝나기 전에 서쪽으로 탈출하세요.',
  ceiling:[[0,102],[273,103],[357,147],[572,232],[690,176],[780,173],[860,175],[860,96],[1210,96],[1210,160],[1390,160],[1390,124],[1640,124],[1720,93],[2100,93],[2100,157],[2420,157]],
  floor:[[0,398],[211,443],[350,499],[547,522],[669,455],[815,455],[815,500],[1150,500],[1150,408],[1360,408],[1360,475],[1709,475],[1710,412],[1910,412],[1910,491],[2420,491]],
  islands:[[[932,325],[994,308],[1132,308],[1153,335],[1110,355],[979,355]],[[1373,280],[1502,274],[1580,299],[1552,329],[1373,333]],[[1818,247],[1951,237],[2000,265],[1990,297],[1830,297]]],
  flows:[{x:540,y:368,rx:140,ry:94,vx:59,vy:17},{x:1218,y:312,rx:112,ry:103,vx:-27,vy:-55},{x:1673,y:345,rx:152,ry:105,vx:-60,vy:19}],
  sites:[
   {id:'sPower',kind:'power',x:795,y:309,name:'보조 전원',entry:'격납고 전원이 돌아왔다. 안전문이 열렸지만, 침수 센서도 함께 깨어났다.'},
   {id:'s1',kind:'core',x:2243,y:379,name:'등대 신호핵',entry:'“수면 관제소, 여기는 마지막 교대. 등대의 불은 꺼져도, 우리가 걸어온 길은 기억해 줘.”'},
   {id:'sArchive',kind:'archive',x:1062,y:213,name:'마지막 교대의 음성 기록',entry:'“위에서는 못 보겠지만, 밤이면 이 바다도 별이 뜬다. 여기 내려온 사람만 아는 별자리지.”'},
   {id:'sAir',kind:'air',x:1585,y:382,name:'격납고 산소 부표'},
  ],
  gate:1732,
 }
];
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hypot=Math.hypot;
const nearest=(px,py,ax,ay,bx,by)=>{
 const dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?clamp(((px-ax)*dx+(py-ay)*dy)/d,0,1):0;
 return hypot(px-ax-t*dx,py-ay-t*dy);
};
export function heightAt(points,x){
 for(let i=1;i<points.length;i++)if(x<points[i][0]){const [ax,ay]=points[i-1],[bx,by]=points[i];return ay+(by-ay)*clamp((x-ax)/Math.max(1,bx-ax),0,1);}
 return points.at(-1)[1];
}
function intersectsPolygon(poly,x,y,r){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [ax,ay]=poly[j],[bx,by]=poly[i];
  if(nearest(x,y,ax,ay,bx,by)<r)return true;
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
export function blocked(zone,x,y,r=16,powered=false){
 if(x<36+r||x>zone.length-r)return true;
 for(const points of [zone.ceiling,zone.floor]){
  const upper=points===zone.ceiling;
  if(upper?y<heightAt(points,x):y>heightAt(points,x))return true;
  for(let i=1;i<points.length;i++){
   const [ax,ay]=points[i-1],[bx,by]=points[i];
   if(x+r<ax||x-r>bx)continue;
   if(nearest(x,y,ax,ay,bx,by)<r)return true;
  }
 }
 return (!powered&&zone.gate&&x+r>=zone.gate&&x-r<=zone.gate+7)||zone.islands.some(p=>intersectsPolygon(p,x,y,r));
}
export function currentAt(zone,x,y){
 let ax=0,ay=0;
 for(const f of zone.flows){const n=((x-f.x)/f.rx)**2+((y-f.y)/f.ry)**2;if(n<1){const g=(1-n)**.45;ax+=f.vx*g;ay+=f.vy*g;}}
 return [ax,ay];
}
export function cleanProgress(raw){
 const zones=Array.isArray(raw?.cleared)?raw.cleared:[];
 const cleared=[];
 for(const zone of ZONES){if(!zones.includes(zone.id))break;cleared.push(zone.id);}
 const available=new Set(ZONES.filter(z=>cleared.includes(z.id)).flatMap(z=>z.sites.filter(s=>s.kind!=='air').map(s=>s.id)));
 const logs=Array.isArray(raw?.logs)?[...new Set(raw.logs.filter(id=>available.has(id)))]:[];
 const upgrades=Array.isArray(raw?.upgrades)?[...new Set(raw.upgrades.filter(id=>UPGRADES.some(u=>u.id===id)))].slice(0,cleared.length):[];
 return {cleared,logs,upgrades};
}
export function secureProgress(progress,state){
 if(state.phase!=='secured')return cleanProgress(progress);
 return cleanProgress({cleared:[...progress.cleared,state.zone.id],logs:[...progress.logs,...state.collected.filter(id=>state.zone.sites.find(s=>s.id===id)?.kind!=='air')],upgrades:progress.upgrades});
}
export function availableModules(progress){return Math.min(2,progress.cleared.length)-progress.upgrades.length;}
export function installModule(progress,id){
 if(availableModules(progress)<=0||progress.upgrades.includes(id)||!UPGRADES.some(u=>u.id===id))return progress;
 return cleanProgress({...progress,upgrades:[...progress.upgrades,id]});
}
export function makeDive(zone,upgrades=[]){
 const maxAir=upgrades.includes('air')?135:100;
 return {zone,upgrades,maxAir,air:maxAir,hull:100,x:zone.start.x,y:zone.start.y,vx:0,vy:0,facing:1,
  time:0,pulses:[],scanReady:0,scanned:[],collected:[],powered:false,escape:null,phase:'dive',
  message:'소나로 첫 번째 신호를 찾으세요.',messageUntil:7,lastImpact:-1,atDock:true,departed:false,event:null};
}
export const recordsFor=zone=>zone.sites.filter(s=>s.kind==='record'||s.kind==='core');
export function goalReady(s){return recordsFor(s.zone).every(p=>s.collected.includes(p.id));}
export function nearby(s){
 return s.zone.sites
  .filter(p=>(s.scanned.includes(p.id)||p.kind==='air')&&!s.collected.includes(p.id))
  .map(p=>[p,hypot(p.x-s.x,p.y-s.y)])
  .sort((a,b)=>a[1]-b[1])
  .find(([,d])=>d<57)?.[0]||null;
}
const say=(s,text,length=3.8)=>{s.message=text;s.messageUntil=s.time+length;};
export function command(before,action){
 if(before.phase!=='dive')return before;
 const s={...before,event:null};
 if(action==='sonar'){
  if(s.scanReady>s.time)return before;
  if(s.air<=4)return before;
  const range=s.upgrades.includes('echo')?434:326;
  s.pulses=[...s.pulses,{x:s.x,y:s.y,at:s.time,range}];
  s.scanReady=s.time+(s.upgrades.includes('echo')?2.2:3.2);
  s.air-=1.3;
  s.event='sonar';
 }
 if(action==='action'){
  if(s.atDock){
   if(goalReady(s)){s.phase='secured';s.event='secure';return s;}
   if(s.air<s.maxAir-1||s.hull<99){s.air=s.maxAir;s.hull=100;s.event='dock';say(s,'도크에서 산소와 선체를 보충했습니다.');return s;}
   say(s,'도크가 연결되어 있습니다. 기록을 가지고 돌아오세요.');return s;
  }
  const site=nearby(s);
  if(!site){say(s,'신호에 가까이 다가간 뒤 조사하세요.');return s;}
  s.collected=[...s.collected,site.id];s.event=site.kind==='air'?'dock':'recover';
  if(site.kind==='air'){s.air=Math.min(s.maxAir,s.air+40);say(s,'산소 부표 연결 · 산소를 보충했습니다.');}
  else if(site.kind==='power'){s.powered=true;say(s,'보조 전원 복구 · 동쪽 방수문이 열렸습니다.');}
  else if(site.kind==='core'){s.escape=27;say(s,'신호핵 인양 · 수압 경보! 서쪽 도크로 복귀하세요.',7);}
  else if(site.kind==='archive'){say(s,site.name+' · 항해 일지에 기록됨');}
  else {say(s,goalReady(s)?'목표 완료. 서쪽 도크에서 기록을 전달하세요.':site.name+' · 기록 확보');}
 }
 return s;
}
export function advance(before,input={},dt=STEP){
 if(before.phase!=='dive')return before;
 const s={...before,event:null,time:before.time+dt};
 const m=s.upgrades.includes('motor'),speed=m?194:156;
 let dx=(input.right?1:0)-(input.left?1:0),dy=(input.down?1:0)-(input.up?1:0);
 if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2;}
 if(dx)s.facing=Math.sign(dx);
 const [flowX,flowY]=currentAt(s.zone,s.x,s.y),resist=m?.47:.9;
 const easing=1-Math.exp(-4.55*dt);
 s.vx+=(dx*speed-s.vx)*easing;s.vy+=(dy*speed-s.vy)*easing;
 const nx=s.x+(s.vx+flowX*resist)*dt,ny=s.y+(s.vy+flowY*resist)*dt;
 let impact=false;
 if(!blocked(s.zone,nx,s.y,17,s.powered))s.x=nx;
 else if(Math.abs(s.vx)>84){s.vx*=-.25;impact=true;}else s.vx*=.25;
 if(!blocked(s.zone,s.x,ny,17,s.powered))s.y=ny;
 else if(Math.abs(s.vy)>84){s.vy*=-.25;impact=true;}else s.vy*=.25;
 if(impact&&s.time-s.lastImpact>.85){s.lastImpact=s.time;s.hull=Math.max(0,s.hull-8);s.event='bump';}
 s.atDock=s.x<160&&Math.abs(s.y-s.zone.start.y)<54;
 if(!s.atDock)s.departed=true;
 if(!s.atDock)s.air=Math.max(0,s.air-dt*s.zone.air*(1+((dx||dy) ? .16 : 0)+(s.hull<45 ? .55 : 0)));
 if(s.escape!==null&&!s.atDock)s.escape=Math.max(0,s.escape-dt);
 if(s.hull<=0||s.air<=0||s.escape===0){s.phase='lost';s.event='lost';}
 const active=s.pulses.filter(p=>s.time-p.at<=1.4);
 if(active.length!==s.pulses.length)s.pulses=active;
 for(const pulse of active){
  for(const site of s.zone.sites){
   if(s.scanned.includes(site.id))continue;
   if(hypot(site.x-pulse.x,site.y-pulse.y)<=pulse.range*Math.min(1,(s.time-pulse.at)/1.04)){
    s.scanned=[...s.scanned,site.id];if(!s.event)s.event='found';
   }
  }
 }
 return s;
}
