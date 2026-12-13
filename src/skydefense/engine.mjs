export const W = 960, H = 520
export const PATH = [[-35,248],[138,248],[215,364],[370,364],[467,153],[600,153],[690,320],[810,320],[889,249]]
export const PADS = [[125,166],[220,262],[278,429],[363,280],[458,351],[510,219],[589,82],[653,230],[757,245],[822,393]]
export const TOWERS = {
  bolt:{name:'태양 석궁',cost:52,range:166,damage:19,cool:5,color:'#ffdb88',help:'빠르고 먼 사격'},
  frost:{name:'서리 풍차',cost:46,range:133,damage:6,cool:7,color:'#89edff',help:'적을 느리게'},
  prism:{name:'폭풍 수정',cost:68,range:148,damage:32,cool:13,color:'#eba8ff',help:'밀집한 적에 범위 피해'},
}
const FOES = {
  scout:{name:'날쌘 연',hp:49,speed:15,reward:8,leak:1,color:'#ffd38f'},
  hull:{name:'철갑 비행선',hp:180,speed:8,reward:14,leak:2,color:'#f6a58a'},
  swarm:{name:'구름 나방',hp:69,speed:18,reward:7,leak:1,color:'#b7a8ff'},
  flagship:{name:'폭풍 기함',hp:840,speed:6,reward:35,leak:5,color:'#f77ba6'},
}
const pack = (kind,n,space,start=0) => Array.from({length:n},(_,i)=>({kind,at:start+i*space}))
export const WAVES = [
  {title:'정찰대',note:'날쌘 연이 한 줄로 접근합니다.',pack:pack('scout',12,8)},
  {title:'철갑 행렬',note:'철갑선 사이로 날쌘 연이 파고듭니다.',pack:[...pack('hull',7,17),...pack('scout',10,8,12)]},
  {title:'구름 떼',note:'촘촘하게 모여 오는 구름 나방을 막으세요.',pack:[...pack('swarm',26,3),...pack('hull',5,19,30)]},
  {title:'폭풍 기함',note:'기함의 충돌은 등대 내구도를 5 깎습니다.',pack:[...pack('flagship',1,1),...pack('hull',10,8,15),...pack('swarm',21,3,36)]},
].map(w=>({...w,pack:w.pack.sort((a,b)=>a.at-b.at)}))
const lengths = PATH.slice(1).map(([x,y],i)=>Math.hypot(x-PATH[i][0],y-PATH[i][1]))
export const DISTANCE = lengths.reduce((a,b)=>a+b,0)
export function atDistance(dist){
  for(let i=0;i<lengths.length;i++){
    if(dist<=lengths[i]){
      const [x,y]=PATH[i], [a,b]=PATH[i+1], p=dist/lengths[i]
      return [x+(a-x)*p,y+(b-y)*p,Math.atan2(b-y,a-x)*180/Math.PI]
    }
    dist-=lengths[i]
  }
  return [...PATH.at(-1),0]
}
export const fresh = () => ({wave:0,phase:'ready',coins:145,life:12,towers:PADS.map(()=>null),enemies:[],fx:[],elapsed:0,spawn:0,pulse:true,kills:0,cleared:0})
export const upgradeCost = t => Math.ceil(TOWERS[t.kind].cost * (t.level===1?.72:1))
export const sellValue = t => Math.floor(t.invest*.65)
export function act(s,a){
  if(!['ready','battle'].includes(s.phase)) return s
  if(a.type==='start') return s.phase==='ready'?{...s,phase:'battle',elapsed:0,spawn:0,fx:[],pulse:true}:s
  if(a.type==='pulse'){
    if(s.phase!=='battle'||!s.pulse||!s.enemies.length) return s
    return {...s,pulse:false,enemies:s.enemies.map(e=>({...e,hp:e.hp-43,slow:Math.max(e.slow,28)})),fx:[...s.fx,{kind:'pulse',ttl:10}]}
  }
  if(!Number.isInteger(a.pad)||!PADS[a.pad]) return s
  const t=s.towers[a.pad], kind=TOWERS[a.kind], towers=[...s.towers]
  if(a.type==='build'&&!t&&Object.hasOwn(TOWERS,a.kind)&&kind.cost<=s.coins){
    towers[a.pad]={kind:a.kind,level:1,invest:kind.cost,cd:0}
    return {...s,towers,coins:s.coins-kind.cost}
  }
  if(a.type==='upgrade'&&t&&t.level<3&&s.coins>=upgradeCost(t)){
    const cost=upgradeCost(t)
    towers[a.pad]={...t,cd:0,level:t.level+1,invest:t.invest+cost}
    return {...s,towers,coins:s.coins-cost}
  }
  if(a.type==='sell'&&t&&s.phase==='ready'){
    towers[a.pad]=null
    return {...s,towers,coins:s.coins+sellValue(t)}
  }
  return s
}
export function tick(s){
  if(s.phase!=='battle') return s
  const wave=WAVES[s.wave], elapsed=s.elapsed+1
  let spawn=s.spawn, life=s.life,coins=s.coins,kills=s.kills
  let fx=s.fx.filter(f=>f.ttl>1).map(f=>({...f,ttl:f.ttl-1}))
  let enemies=s.enemies.map(e=>({...e,d:e.d+(e.slow>0?.56:1)*FOES[e.kind].speed,slow:Math.max(0,e.slow-1)}))
  while(spawn<wave.pack.length&&wave.pack[spawn].at<=s.elapsed){
    const {kind}=wave.pack[spawn], f=FOES[kind]
    enemies.push({id:spawn++,kind,hp:f.hp,max:f.hp,d:0,slow:0,color:f.color,name:f.name})
  }
  const pts=enemies.map(e=>atDistance(e.d))
  const towers=s.towers.map((t,i)=>{
    if(!t) return null
    if(t.cd>1) return {...t,cd:t.cd-1}
    const def=TOWERS[t.kind], [x,y]=PADS[i], range=def.range+(t.level-1)*15
    let j=-1
    for(let k=0;k<enemies.length;k++) if(enemies[k].hp>0&&enemies[k].d<DISTANCE&&(j<0||enemies[k].d>enemies[j].d)&&Math.hypot(x-pts[k][0],y-pts[k][1])<=range) j=k
    if(j<0) return {...t,cd:0}
    const [a,b]=pts[j], damage=Math.round(def.damage*(1+(t.level-1)*.68))
    enemies[j].hp-=damage
    if(t.kind==='frost') enemies[j].slow=Math.max(enemies[j].slow,13+t.level*4)
    if(t.kind==='prism') enemies.forEach((e,k)=>{if(k!==j&&e.hp>0&&Math.hypot(a-pts[k][0],b-pts[k][1])<49+t.level*8)e.hp-=Math.round(damage*.72)})
    fx.push({kind:t.kind,x,y,a,b,ttl:t.kind==='prism'?6:3,color:def.color})
    return {...t,cd:Math.max(3,def.cool-(t.level-1))}
  })
  enemies=enemies.filter(e=>{
    if(e.hp<=0){
      const [x,y]=atDistance(e.d)
      fx.push({kind:'pop',x,y,ttl:6,color:e.color})
      coins+=FOES[e.kind].reward;kills++;return false
    }
    if(e.d>=DISTANCE){life-=FOES[e.kind].leak;return false}
    return true
  })
  const done=spawn===wave.pack.length&&!enemies.length
  const phase=life<=0?'lost':done?(s.wave===WAVES.length-1?'won':'ready'):'battle'
  return {...s,elapsed,spawn,life:Math.max(0,life),coins:coins+(phase==='ready'?35:0),kills,enemies,towers,fx,phase,
    wave:s.wave+(phase==='ready'?1:0),cleared:s.cleared+(phase==='ready'||phase==='won'?1:0)}
}
