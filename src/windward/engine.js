export const CHAPTERS = [
  {
    name:'새벽 연안', type:'DAWN COAST', boss:'등대지기', seconds:29, hp:20, color:'#7efbe5',
    objective:'고장 난 등대에 접근해 첫 항로를 열어라.',
    dispatch:'기록 01 · 떠 있는 섬들을 잇던 등대가 꺼졌다. 마지막 신호가 들려온 새벽 연안으로 간다.',
    tip:'청록빛 상승기류를 타면 펄스가 빨리 충전됩니다.',
    route:[
      [1,'draft',.55],[1.7,'chain',.55],[4.1,'rock',.23],[4.4,'chain',.69],[6.2,'drone',.59],
      [7.7,'chain',.28],[9.2,'rock',.75],[9.9,'draft',.38],[10.8,'chain',.42],
      [12,'drone',.27],[13.1,'drone',.69],[13.6,'chain',.51],[15.4,'rock',.24],[15.7,'rock',.79],
      [16.4,'chain',.51],[18.2,'drone',.51],[19,'chain',.73],[20.4,'draft',.24],[21.7,'drone',.33],
      [22.6,'chain',.31],[23.4,'rock',.67],[25.2,'drone',.26],[26.2,'drone',.65],[26.6,'chain',.47]
    ]
  },
  {
    name:'황동 협곡', type:'BRASS CANYON', boss:'황동 수문장', seconds:36, hp:34, color:'#ffd18b',
    objective:'협곡의 오래된 수문을 해제해 구름 위로 올라가라.',
    dispatch:'기록 02 · 등대가 북쪽을 비춘다. 바위틈의 황동 수문 너머에는 지도에 없는 항로가 있다.',
    tip:'붉은 예고선이 보이면 위나 아래로. 돌진 중에는 공격을 피할 수 있습니다.',
    route:[
      [.5,'pillar',.17],[1,'pillar',.84],[1.5,'chain',.52],[3.6,'rock',.53],[4,'chain',.22],[5,'skiff',.67],
      [6.2,'pillar',.17],[6.2,'draft',.62],[7,'chain',.66],[8.8,'pillar',.82],[9.2,'chain',.36],
      [11,'skiff',.31],[12.1,'drone',.58],[13.5,'rock',.21],[13.6,'pillar',.83],[14,'chain',.5],
      [16,'skiff',.71],[17,'skiff',.28],[18,'draft',.45],[19,'chain',.47],[20.3,'rock',.31],
      [20.5,'rock',.7],[21.9,'chain',.53],[22.4,'pillar',.18],[23.7,'pillar',.85],[24,'chain',.32],
      [25.2,'skiff',.52],[26.1,'drone',.61],[27.2,'chain',.76],[28.2,'rock',.26],[29,'draft',.75],
      [30,'skiff',.73],[31,'skiff',.29],[32,'chain',.53],[33,'rock',.72],[33.8,'drone',.47]
    ]
  },
  {
    name:'별무리 해협', type:'AURORA STRAIT', boss:'길 잃은 항로핵', seconds:43, hp:48, color:'#b9aaff',
    objective:'부서진 항로핵을 진정시키고 세 섬에 신호를 되돌려라.',
    dispatch:'기록 03 · 별빛 아래에서 오래된 항로핵이 표류하고 있다. 이제 그 빛을 제자리로 돌려놓자.',
    tip:'펄스를 계속 쏘면 에너지가 바닥납니다. 필요한 순간에 모아서 쏘세요.',
    route:[
      [.6,'mine',.3],[1.5,'mine',.68],[1.9,'chain',.49],[3.7,'skiff',.47],[4.6,'draft',.76],[5.6,'chain',.7],
      [6.1,'pillar',.21],[7.4,'mine',.63],[8.7,'skiff',.32],[9.1,'skiff',.75],[10,'chain',.51],
      [11.5,'mine',.4],[12.4,'rock',.61],[13.6,'draft',.25],[14.2,'chain',.29],
      [16.5,'mine',.25],[16.7,'mine',.74],[18.1,'skiff',.54],[18.6,'chain',.44],[20,'pillar',.17],
      [20.8,'pillar',.84],[21.3,'chain',.49],[23.4,'skiff',.35],[23.8,'skiff',.67],[25,'draft',.71],
      [26,'chain',.74],[27.9,'mine',.56],[28.3,'mine',.24],[29.8,'rock',.72],[30,'chain',.48],
      [32,'skiff',.24],[32.7,'skiff',.53],[33.6,'draft',.6],[34.5,'chain',.6],[35,'mine',.34],
      [36.5,'pillar',.81],[37.5,'rock',.22],[38.3,'chain',.48],[39.8,'skiff',.62],[40.5,'mine',.32]
    ]
  }
]

export const MODULES = [
  {id:'coil', icon:'ϟ', name:'축전 코일', text:'펄스 위력 +1 · 에너지 회복 +3/초'},
  {id:'sail', icon:'◈', name:'이중 돛', text:'조종 속도 +17% · 돌진 대기시간 −0.7초'},
  {id:'hull', icon:'⬡', name:'보강 외장', text:'최대 내구도 +2'}
]
export const SAVE_KEY = 'ers-studio-windward-v1'
export const FIT_UPGRADE = ['coil','sail','hull']
export const clamp = (v,a,b) => Math.max(a,Math.min(v,b))
const hit = (ax,ay,bx,by,r) => (ax-bx)*(ax-bx)+(ay-by)*(ay-by)<r*r
export const initialSave = () => ({chapter:0,modules:[],score:0,signals:0,won:false})
export const readSave = raw => {
  try {
    const s = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!s || !Number.isInteger(s.chapter) || s.chapter<0 || s.chapter>2 || !Array.isArray(s.modules)) return initialSave()
    const modules = s.modules.filter(m => FIT_UPGRADE.includes(m)).slice(0,s.chapter)
    return {chapter:s.chapter,modules,score:clamp(Number(s.score)||0,0,999999),signals:clamp(Number(s.signals)||0,0,9999),won:s.chapter===2 && s.won===true}
  } catch { return initialSave() }
}
export function checkpoint(sim, moduleId) {
  if (sim.status!=='cleared') return null
  if (sim.chapter!==2 && !FIT_UPGRADE.includes(moduleId)) return null
  const won = sim.chapter===2
  return { chapter:won?2:sim.chapter+1, modules:won?[...sim.modules]:[...sim.modules,moduleId], score:sim.score, signals:sim.signals, won }
}
const event = (s,type,detail) => s.events.push({type,detail})
export function createFlight(save, w=1100, h=620) {
  const state = readSave(save)
  const {chapter,modules,score,signals} = state
  const mods = Object.fromEntries(FIT_UPGRADE.map(id => [id,modules.filter(x=>x===id).length]))
  const hp = 5 + mods.hull*2
  return {
    chapter,modules,mods,score,signals,w,h,clock:0,time:0,routeIndex:0,uid:0,
    status:'running', release:0, boss:null, impacts:[], events:[], objects:[], bolts:[], hostile:[], trails:[], shake:0,
    ship:{x:w*.23,y:h*.5,vx:0,vy:0, hp,maxHp:hp, energy:100, cooldown:0,dash:0,dashMax:2.6-mods.sail*.7,dashing:0,invulnerable:0,ry:0,trail:.024, draft:false},
  }
}

export function resizeFlight(s,w,h) {
  if(w===s.w && h===s.h) return
  const sx=w/s.w,sy=h/s.h
  for (const o of [s.ship,...s.objects,...s.bolts,...s.hostile,...s.trails,...s.impacts,...(s.boss?[s.boss]:[])]) {
    o.x*=sx;o.y*=sy
    if(typeof o.baseY==='number') o.baseY*=sy
    if(typeof o.beamY==='number') o.beamY*=sy
  }
  s.w=w;s.h=h
}

export function snapshot(s) {
  return {
    chapter:s.chapter,status:s.status,hp:s.ship.hp,maxHp:s.ship.maxHp,energy:Math.ceil(s.ship.energy), inDraft:s.ship.draft,
    dash:s.ship.dash ? Math.ceil(s.ship.dash*10)/10 : 0,signals:s.signals,score:s.score,travel:Math.min(1,s.time/CHAPTERS[s.chapter].seconds),
    boss:s.boss ? {hp:s.boss.hp,maxHp:s.boss.maxHp,intro:s.boss.intro,beam:s.boss.beam} : null,
  }
}

function add(s,type,x,y,extra={}) {
  s.objects.push({type,id:++s.uid,x,y,baseY:y,age:0,...extra})
}
function spawn(s,type,position) {
  const x=s.w+90,y=s.h*position
  if(type==='chain') {
    const pattern=s.routeIndex%3
    for(let i=0;i<6;i++) {
      const n=pattern===0?Math.sin(i/5*Math.PI)*.075:pattern===1?(i-2.5)*.018:Math.cos(i/5*Math.PI)*.055
      add(s,'shard',x+i*46,clamp(y+n*s.h,s.h*.12,s.h*.87),{r:15})
    }
  } else if(type==='rock') add(s,type,x,y,{r:48+s.uid%4*6})
  else if(type==='pillar') add(s,type,x,y,{r:80+s.uid%3*4})
  else if(type==='draft') add(s,type,x,y,{r:94})
  else if(type==='mine') add(s,type,x,y,{r:25, hp:2})
  else add(s,type,x,y,{r:type==='skiff'?29:22,hp:type==='skiff'?3:2,fire:.94})
}
function drift(s,o,dt) {
  const scale=1+s.chapter*.11
  const driftSpeed=o.type==='skiff'?164 : o.type==='drone'?146 : o.type==='mine'?143 : 132
  o.age+=dt;o.x-=driftSpeed*scale*dt
  if(o.type==='skiff') o.y=o.baseY+Math.sin(o.age*1.6+o.id)*65
  if(o.type==='drone') o.y=o.baseY+Math.sin(o.age*2.3+o.id)*26
  if(o.type==='mine') o.y=o.baseY+Math.sin(o.age*2+o.id)*12
  if(o.type==='skiff'||o.type==='drone') {
    if(o.x<s.w*.98 && o.x>s.ship.x+92) {
      o.fire-=dt
      if(o.fire<=0) {
        const aimed=Math.atan2(s.ship.y-o.y,s.ship.x-o.x)
        shot(s,o.x-14,o.y,aimed,177+s.chapter*22,5)
        if(o.type==='skiff') shot(s,o.x-14,o.y,aimed+(o.id%2?.22:-.22),192+s.chapter*18,5)
        o.fire=o.type==='skiff'?2.1:2.7
      }
    }
  }
}
function shot(s,x,y,direction,speed,r=6) {
  s.hostile.push({x,y,vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,r,age:0})
}
function dust(s,x,y,kind) {
  s.impacts.push({x,y,kind,age:0,id:++s.uid})
}
function damage(s,x,y) {
  const p=s.ship
  if(p.invulnerable>0||p.dashing>0)return
  p.hp=Math.max(0,p.hp-1);p.invulnerable=1.35;s.shake=.21
  dust(s,x,y,'damage')
  event(s,'damage')
  if(!p.hp){s.status='lost';event(s,'lost')}
}

function summon(s) {
  const maxHp=CHAPTERS[s.chapter].hp
  s.boss={x:s.w+108,y:s.h*.48,baseY:s.h*.48,hp:maxHp,maxHp,r:54,intro:2.7,age:0,cooldown:2.4,pattern:0,beam:0,beamY:0,beamHit:false,flash:0}
  event(s,'boss')
}

function updateBoss(s,dt) {
  const b=s.boss,p=s.ship
  b.age+=dt
  b.x+=(s.w*.83-b.x)*Math.min(1,dt*1.34)
  const rage=b.hp<b.maxHp*.48
  b.y=s.h*.5+Math.sin(b.age*(rage?.94:.67))*s.h*(s.chapter===0?.21:.28)
  b.flash=Math.max(0,b.flash-dt)
  if(b.intro>0){b.intro-=dt;return}
  if(b.beam>0) {
    b.beam=Math.max(0,b.beam-dt)
    if(b.beam>0&&b.beam<.24&&!b.beamHit&&Math.abs(p.y-b.beamY)<24) {
      damage(s,p.x,b.beamY)
      b.beamHit=true
    }
    return
  }
  b.cooldown-=dt
  if(b.cooldown>0)return
  const k=b.pattern++
  const d=Math.atan2(p.y-b.y,p.x-b.x),boost=rage?23:0
  if(s.chapter>0 && k%3===1) {
    b.beam=s.chapter===2?1.14:1.33;b.beamY=p.y;b.beamHit=false
    event(s,'warning')
  } else if(s.chapter===2 && k%3===2) {
    for(let i=0;i<10;i++)shot(s,b.x,b.y,(i+k*.32)*Math.PI/5,153+boost,7)
    for(let i=-1;i<=1;i++)shot(s,b.x-35,b.y,d+i*.17,221+boost,5)
  } else {
    const fan=1+s.chapter+(rage?1:0)
    for(let i=-fan;i<=fan;i++)shot(s,b.x-42,b.y,d+i*.19,183+s.chapter*23+boost,6)
  }
  b.cooldown=(s.chapter===0?1.8:1.55)-(rage?.26:0)
  if(k%3===2) {
    add(s,'shard',s.w*.75,s.h*(b.y>s.h*.5?.28:.72),{r:17})
    add(s,'shard',s.w*.76,s.h*(b.y>s.h*.5?.36:.64),{r:17})
  }
}

export function advance(s,input={},delta=1/60) {
  if(s.status!=='running')return
  const dt=clamp(delta,0,.05),p=s.ship,ch=CHAPTERS[s.chapter]
  s.clock+=dt;s.time+=dt;s.shake=Math.max(0,s.shake-dt)
  p.invulnerable=Math.max(0,p.invulnerable-dt)
  p.dash=Math.max(0,p.dash-dt);p.dashing=Math.max(0,p.dashing-dt)
  p.cooldown=Math.max(0,p.cooldown-dt);p.trail-=dt
  if(input.dash&&p.dash===0){
    p.dash=p.dashMax;p.dashing=.31
    dust(s,p.x,p.y,'dash');event(s,'dash')
  }
  const ax=clamp(input.x||0,-1,1),ay=clamp(input.y||0,-1,1),normal=Math.max(1,Math.hypot(ax,ay))
  const rate=(222+s.mods.sail*38)*(p.dashing?2.35:1)
  const targetX=(p.dashing&&!ax&&!ay?1:ax)/normal*rate,targetY=ay/normal*rate
  p.vx+=(targetX-p.vx)*Math.min(1,dt*(p.dashing?18:10))
  p.vy+=(targetY-p.vy)*Math.min(1,dt*(p.dashing?18:10))
  p.x=clamp(p.x+p.vx*dt,30,s.w*.69);p.y=clamp(p.y+p.vy*dt,32,s.h-32)
  p.ry+=(clamp(p.vy/520,-.37,.37)-p.ry)*Math.min(1,dt*12)
  if(p.trail<=0){
    s.trails.push({x:p.x-21,y:p.y+2,age:0,boost:p.dashing>0})
    p.trail=p.dashing?.013:.033
  }
  p.draft=s.objects.some(o=>o.type==='draft'&&hit(p.x,p.y,o.x,o.y,o.r))
  p.energy=clamp(p.energy+(6+s.mods.coil*3+(p.draft?25:0))*dt,0,100)
  if(input.fire&&p.cooldown===0&&p.energy>=9){
    p.cooldown=.19;p.energy-=9
    s.bolts.push({x:p.x+19,y:p.y,age:0,power:1+s.mods.coil})
    event(s,'fire')
  }
  while(s.routeIndex<ch.route.length&&ch.route[s.routeIndex][0]<=s.time){
    const [,type,position]=ch.route[s.routeIndex++]
    spawn(s,type,position)
  }
  if(!s.boss && s.time>=ch.seconds) summon(s)
  if(s.boss)updateBoss(s,dt)
  for(const o of s.objects) {
    drift(s,o,dt)
    if(o.dead||o.type==='draft')continue
    if(o.type==='shard') {
      if(hit(p.x,p.y,o.x,o.y,28)){
        o.dead=true;s.signals++;s.score+=40;p.energy=Math.min(100,p.energy+18)
        if(s.signals%8===0 && p.hp<p.maxHp){p.hp++;event(s,'heal')}
        dust(s,o.x,o.y,'shard');event(s,'shard')
      }
    } else if(hit(p.x,p.y,o.x,o.y,o.r+9)) {
      if(p.dashing&&(o.type==='drone'||o.type==='skiff'||o.type==='mine')) {
        o.dead=true;s.score+=90;dust(s,o.x,o.y,'impact');event(s,'pop')
      } else damage(s,p.x,p.y)
    }
  }
  for(const l of s.bolts) {
    l.x+=dt*610;l.age+=dt
    for(const o of s.objects) {
      if(o.dead||o.hp==null)continue
      if(hit(l.x,l.y,o.x,o.y,o.r+6)) {
        o.hp-=l.power;l.dead=true;dust(s,l.x,l.y,'impact')
        if(o.hp<=0) {
          o.dead=true;s.score+=90
          add(s,'shard',o.x,o.y,{r:15})
          event(s,'pop')
        }
        break
      }
    }
    const b=s.boss
    if(!l.dead&&b&&b.intro<=0&&b.hp>0&&hit(l.x,l.y,b.x,b.y,b.r)){
      l.dead=true;b.hp=Math.max(0,b.hp-l.power);b.flash=.11;dust(s,l.x,l.y,'impact')
      if(!b.hp && s.status==='running') {
        s.score+=500+s.chapter*350;s.status='cleared'
        dust(s,b.x,b.y,'clear');event(s,'cleared')
      }
    }
  }
  if(s.status==='cleared')return
  for(const bullet of s.hostile) {
    bullet.x+=bullet.vx*dt;bullet.y+=bullet.vy*dt;bullet.age+=dt
    if(hit(p.x,p.y,bullet.x,bullet.y,bullet.r+11)){
      const wasLive=p.invulnerable<=0&&p.dashing<=0
      if(wasLive||p.dashing>0)bullet.dead=true
      damage(s,p.x,p.y)
    }
  }
  for(const o of s.trails){o.x-=dt*112;o.age+=dt}
  for(const o of s.impacts){o.x-=dt*42;o.age+=dt}
  s.objects=s.objects.filter(o=>!o.dead&&o.x>-135)
  s.bolts=s.bolts.filter(o=>!o.dead&&o.x<s.w+50)
  s.hostile=s.hostile.filter(o=>!o.dead&&o.x>-60&&o.x<s.w+60&&o.y>-60&&o.y<s.h+60)
  s.trails=s.trails.filter(o=>o.age<(o.boost?.48:.31))
  s.impacts=s.impacts.filter(o=>o.age<(o.kind==='clear'?1.15:.43))
}
