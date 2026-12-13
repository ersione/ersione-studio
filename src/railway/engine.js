export const SAVE_KEY='ersione.sky-rail.v1';
const station=(name,x,y,tone)=>({name,x,y,tone});
export const STATIONS={
 A:station('새벽 기지',148,355,'jade'), B:station('바람 언덕',320,182,'wheat'),
 C:station('은하 환승역',480,310,'violet'), D:station('노을 항구',708,195,'coral'),
 E:station('물결 정원',675,466,'jade'), F:station('등대섬',880,356,'violet'),
 G:station('달빛 전망대',489,126,'violet'), H:station('갈대 계곡',286,495,'wheat'),
 I:station('별가루 광산',909,518,'coral'), J:station('서쪽 관측소',102,159,'jade'),
};
const edge=(id,cost,bend=0)=>({id,a:id[0],b:id[1],cost,bend});
export const TRACKS=Object.fromEntries([
 edge('AB',2,-16),edge('AC',4),edge('AH',2,13),edge('AJ',2,-14),edge('BC',2,-16),
 edge('BG',2,9),edge('BJ',2,11),edge('CD',3,-10),edge('CE',2,12),edge('CG',2,-14),
 edge('CH',2,12),edge('DE',3,34),edge('DF',2,-15),edge('DG',2,10),edge('EF',2,13),
 edge('EH',3,16),edge('EI',2,11),edge('FI',2,9),
].map(t=>[t.id,t]));
export const ROUTE_COLORS=['#ffd389','#8be8d6','#dfb5ff'];
export const edgeId=(a,b)=>[a,b].sort().join('');
export function geometry(track){
 const a=STATIONS[track.a],b=STATIONS[track.b],len=Math.hypot(b.x-a.x,b.y-a.y);
 const c={x:(a.x+b.x)/2-(b.y-a.y)/len*track.bend,y:(a.y+b.y)/2+(b.x-a.x)/len*track.bend};
 return {a,b,c};
}
export function coordinate(track,progress,from=track.a){
 const {a,b,c}=geometry(track),t=from===track.a?progress:1-progress,s=1-t;
 return {x:s*s*a.x+2*s*t*c.x+t*t*b.x,y:s*s*a.y+2*s*t*c.y+t*t*b.y};
}
const post=(at,from,to,limit,count=1)=>({at,from,to,limit,count});
function day(id,name,district,sky,story,tip,edges,lines,maxStops,budget,minutes,orders,par,costPar,closed={}){
 return {id,name,district,sky,story,tip,edges:edges.split(' '),stations:[...new Set(edges.replace(/ /g,''))],lines,maxStops,budget,minutes,orders,par,costPar,closed,total:orders.reduce((sum,p)=>sum+p.count,0),capacity:id===1?3:2};
}
export const LEVELS=[
 day(1,'첫 우편 열차','새벽 우편국','dawn','오랫동안 잠들어 있던 기지에서 첫 우편을 발송합니다. 은하 환승역까지 두 정거장을 연결하세요.',
  '새벽 기지 A → 바람 언덕 B → 은하 환승역 C 순서로 눌러 보세요. 두 구간을 건너는 데 2분이 걸려요.',
  'AB BC',1,3,4,7,[post(1,'A','C',2,2),post(3,'C','A',5),post(5,'A','B',6)],5,4),
 day(2,'노을로 가는 손편지','새벽 우편국','dawn','항구까지 오가는 배달을 하나의 노선으로 맡습니다. 시간표가 빠듯한 항구행 우편부터 살펴보세요.',
  '열차는 마지막 역에 도착하면 방향을 바꿔요. 연결된 역이 같아도 노선의 출발역에 따라 배달 시간이 달라집니다.',
  'AB AC BC CD',1,4,8,9,[post(1,'A','D',3,2),post(2,'B','C',8),post(4,'D','A',6,2),post(6,'B','D',9)],9,7),
 day(3,'정원에서 갈아타기','두 바람의 분기점','rain','한 열차로 전부 갈 수 없는 날입니다. 두 개의 노선을 환승역에서 이어 주세요.',
  '두 노선 모두 은하 환승역 C에 정차하면 우편이 열차를 갈아탈 수 있어요. 먼저 떠난 열차는 되돌아올 때까지 기다려야 해요.',
  'AB BC CE EF',2,3,8,11,[post(1,'A','F',6,2),post(2,'E','A',8),post(5,'F','B',9,2),post(7,'C','F',11)],10,8),
 day(4,'등대섬 배달 경주','두 바람의 분기점','rain','섬마다 서로 다른 곳으로 우편이 몰립니다. 탑재 한도 때문에 같은 역을 더 자주 방문할 방법을 찾아야 합니다.',
  '열차마다 우편을 2통까지 실을 수 있어요. 열차가 가는 방향에 맞는 우편 중 먼저 마감되는 편지를 실어요.',
  'AB AC BC CD CE DF EF',2,4,12,14,[post(1,'A','D',7,2),post(2,'C','F',8,2),post(3,'D','B',10),post(4,'F','C',10,2),post(7,'B','E',14,2)],12,11),
 day(5,'갈대 계곡의 우회선','안개 낀 고가교','rain','폭풍 전 점검으로 제일 빠른 길이 곧 멈춥니다. 언제 어디로 우회할지 기상 안내를 읽으세요.',
  '빗금 표시가 있는 철로는 해당 분에 멈춥니다. 두 열차가 같은 철로에 진입하려 하면 한 대만 지나갈 수 있어요.',
  'AB AC AH BC CE CH EH EF',2,4,12,16,[post(1,'A','F',8,2),post(2,'H','C',8,2),post(5,'F','A',12,2),post(7,'C','E',12),post(9,'H','B',16)],15,10,{AC:[1,2,3],CE:[3]}),
 day(6,'세 갈래 산등성이','안개 낀 고가교','dusk','광산과 전망대의 급행 우편을 동시에 처리합니다. 선로 예산 안에서 환승을 늘릴지 헛도는 구간을 줄일지 정하세요.',
  '세 번째 열차도 이제 운행할 수 있어요. 같은 철로는 양쪽 노선이 써도 허가 비용은 한 번만 내요.',
  'AB BG BC CD CG CE DE DG DF EF EI FI',3,3,13,16,[post(1,'B','I',10,2),post(1,'G','D',3,2),post(3,'I','B',13,2),post(4,'D','G',9,2),post(5,'E','A',14,2),post(8,'G','I',16)],15,11),
 day(7,'거센 밤의 편지','자정 우편 협곡','dusk','철로 복구 공사와 교대 근무가 겹친 야간 운행입니다. 서로 다른 곳에서 시작하거나 한 열차를 늦춰 보세요.',
  '출발 시차를 1분씩 조절하면 환승 시각이 달라져요. 같은 선로에서 자주 만나면 노선을 분리해 보세요.',
  'AJ AB AH BJ BC BG CG CD CE CH DE DF EF EI FI',3,4,18,20,[post(1,'J','D',11,2),post(2,'I','H',14,2),post(3,'A','E',11,2),post(6,'D','J',17,2),post(7,'F','H',19,2),post(8,'H','G',20)],19,18,{BC:[2,3],EF:[5,6],DE:[7,8]}),
 day(8,'하늘섬 대특급','자정 우편 협곡','dusk','밤이 가장 깊어질 때, 섬 주민들이 쓴 열한 통의 편지가 마지막 열차를 부릅니다. 하늘섬 전역에 우편을 배달하세요.',
  '모든 역을 들를 필요는 없어요. 예약 우편표의 발송역, 도착역, 마감 시각을 보고 꼭 필요한 철로만 여세요.',
  'AB AC AH AJ BC BG BJ CD CE CG CH DE DF DG EF EH EI FI',3,4,18,22,[post(1,'J','I',10,2),post(2,'G','H',10,2),post(3,'F','A',17,2),post(5,'I','J',17,2),post(6,'A','G',18,2),post(9,'D','E',22)],17,16,{AC:[4,5],CE:[2,3],DF:[7]}),
];
export const emptyLines=l=>Array.from({length:l.lines},()=>({stops:[],offset:0}));
export function cleanPlan(level,raw){
 return emptyLines(level).map((fallback,i)=>{
  const line=raw?.[i],stops=[];
  if(!Array.isArray(line?.stops))return fallback;
  for(const item of line.stops){
   if(stops.includes(item)||!level.stations.includes(item)||stops.length===level.maxStops||
    (stops.length&&!level.edges.includes(edgeId(stops.at(-1),item))))break;
   stops.push(item);
  }
  const offset=level.id!==1&&Number.isInteger(line.offset)?Math.max(0,Math.min(2,line.offset)):0;
  return {stops,offset};
 });
}
export const routeLinks=line=>line.stops.slice(1).map((s,i)=>edgeId(s,line.stops[i]));
export function trackCost(lines){
 return [...new Set(lines.flatMap(routeLinks))].reduce((sum,id)=>sum+TRACKS[id].cost,0);
}
export const available=save=>LEVELS.find(l=>!save.records[l.id])?.id??LEVELS.length;
export function decodeSave(value){
 let raw;
 try{raw=typeof value==='string'?JSON.parse(value||'null'):value;}catch{raw=null;}
 const records={},drafts={};
 for(const l of LEVELS){
  const medals=raw?.records?.[l.id];
  if(Number.isInteger(medals)&&medals>=1&&medals<=3&&(l.id===1||records[l.id-1]))records[l.id]=medals;
  const d=raw?.drafts?.[l.id];
  if(d&&Array.isArray(d.plan)&&(l.id===1||records[l.id-1])){
   const plan=cleanPlan(l,d.plan),minute=Number.isInteger(d.minute)?Math.max(0,Math.min(l.minutes,d.minute)):0;
   drafts[l.id]={plan,minute:minute>0&&!planIssues(l,plan).length&&simulation(l,plan,minute).status==='running'?minute:0};
  }
 }
 const last=Number.isInteger(raw?.last)?Math.max(1,Math.min(raw.last,available({records}))):available({records});
 return {records,drafts,muted:raw?.muted!==false,last};
}
function network(level,plan){
 const neighbors=Object.fromEntries(level.stations.map(s=>[s,[]]));
 for(const line of plan)for(let i=1;i<line.stops.length;i++){
  const a=line.stops[i-1],b=line.stops[i];neighbors[a].push(b);neighbors[b].push(a);
 }
 const dist={};
 for(const start of level.stations){
  const queue=[start];dist[start]={[start]:0};
  for(const s of queue)for(const n of neighbors[s])if(dist[start][n]===undefined){
   dist[start][n]=dist[start][s]+1;queue.push(n);
  }
 }
 return dist;
}
const distance=(dist,from,to)=>dist[from]?.[to]??Infinity;
export function planIssues(level,plan){
 const result=[];
 if(trackCost(plan)>level.budget)result.push('선로 허가 예산을 넘었어요.');
 if(!plan.some(l=>l.stops.length>=2))result.push('한 노선에 역을 두 곳 이상 연결하세요.');
 if(plan.some(l=>l.stops.length===1))result.push('역이 하나뿐인 노선을 연결하거나 지워 주세요.');
 return result;
}
export function disconnected(level,plan){
 const dist=network(level,plan);
 return level.orders.filter(p=>!Number.isFinite(distance(dist,p.from,p.to))).reduce((sum,p)=>sum+p.count,0);
}
export function simulation(level,plan,minute=0){
 const dist=network(level,plan);
 const trains=plan.map((line,i)=>line.stops.length<2?null:{i,pos:0,dir:1,from:line.stops[0],to:line.stops[0],status:'ready',load:0});
 let queue=[],delivered=0,late=0,elapsed=0,status='running',conflicts=0,blocked=0,lastLog=[];
 const arrived=[];
 for(let t=1;t<=Math.min(minute,level.minutes);t++){
  elapsed=t;lastLog=[];
  for(const [i,p] of level.orders.entries())if(p.at===t){
   for(let n=0;n<p.count;n++)queue.push({id:i*100+n,station:p.from,to:p.to,limit:p.limit});
  }
  const trackTaken=new Set(),departures=[],order=[...trains.keys()];
  if(t%2===0)order.reverse();
  for(const i of order){
   const train=trains[i],line=plan[i];if(!train)continue;
   const from=line.stops[train.pos];
   Object.assign(train,{from,to:from,load:0,status:'ready'});
   if(t<=line.offset)continue;
   if(train.pos===0)train.dir=1;
   else if(train.pos===line.stops.length-1)train.dir=-1;
   const next=train.pos+train.dir,to=line.stops[next],id=edgeId(from,to);
   if(level.closed[id]?.includes(t)){
    train.status='weather';blocked++;lastLog.push({type:'weather',text:`${STATIONS[from].name} 열차, 기상 대기`});continue;
   }
   if(trackTaken.has(id)){
    train.status='yield';conflicts++;lastLog.push({type:'yield',text:`${STATIONS[from].name} 열차, 맞은편 열차에 양보`});continue;
   }
   trackTaken.add(id);
   const load=queue.filter(p=>p.station===from&&distance(dist,to,p.to)<distance(dist,from,p.to))
    .sort((a,b)=>a.limit-b.limit||a.id-b.id).slice(0,level.capacity);
   queue=queue.filter(p=>!load.includes(p));
   Object.assign(train,{from,to,load:load.length,status:'moving',pos:next});
   departures.push({load,to});
  }
  for(const {load,to} of departures)for(const p of load){
   if(p.to===to){delivered++;arrived.push({id:p.id,minute:t});lastLog.push({type:'arrival',text:`${STATIONS[to].name}에 도착`});}
   else queue.push({...p,station:to});
  }
  const expired=queue.filter(p=>p.limit<=t);
  if(expired.length){
   late+=expired.length;
   const groups=new Map();
   for(const p of expired){const key=p.station+' → '+p.to;groups.set(key,(groups.get(key)||0)+1);}
   for(const [key,count] of groups)lastLog.push({type:'expired',text:`${key} 우편 ${count}통 마감`});
  }
  queue=queue.filter(p=>p.limit>t);
  if(delivered===level.total){status='won';break;}
  if(late>0||t===level.minutes){status='lost';break;}
 }
 return {trains,queue,delivered,late,elapsed,status,conflicts,blocked,lastLog,arrived};
}
export const stamps=(level,plan,run)=>run.status!=='won'?0:1+Number(run.elapsed<=level.par)+Number(trackCost(plan)<=level.costPar);
