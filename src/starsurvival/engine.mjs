export const W=800,H=560, BOSS_TIME=85;
const TAU=2*Math.PI;
export const TYPES={
  mite:{hp:15,v:65,r:12,c:'#ef8d8b'},
  dart:{hp:10,v:121,r:9,c:'#ffc775'},
  shell:{hp:42,v:47,r:17,c:'#b5a7fa'},
  hex:{hp:28,v:54,r:14,c:'#74e5d8'},
  boss:{hp:430,v:53,r:33,c:'#ff6985'},
};
export const MODS=[
  ['prism','▰','프리즘 포신','탄환 피해 +7. 한 발을 더 강하게.'],
  ['coil','⌁','번개 코일','근처 적들에게 연쇄 방전. 강화할수록 더 넓게.'],
  ['orbit','◉','수호 위성','주위를 도는 위성이 적을 타격. 강화할수록 위성 증가.'],
  ['drive','➤','항성 추진기','이동 속도 +15. 대시 재사용 대기시간 감소.'],
  ['burst','✦','분광 렌즈','발사 간격 감소. 최대 단계에서 2연발.'],
  ['armor','⬢','재생 장갑','최대 체력 +20, 즉시 체력 35 회복.'],
];
const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
function rng(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296;}
export function createGame(seed=87941){
  return {seed,t:0,status:'playing',p:{x:W/2,y:H/2,hp:100,maxHp:100,angle:-Math.PI/2,cd:0,dash:0,inv:0},mods:Object.fromEntries(MODS.map(([id])=>[id,0])),level:1,xp:0,need:4,kills:0,spawnIn:1.1,shootIn:.28,coilIn:0,rocksIn:6,enemies:[],bolts:[],gems:[],rings:[],fx:[],choices:[],boss:false,bossPhase:0,serial:0};
}
export function spawn(g,type,x,y){
  if(x==null){
    const side=Math.floor(rng(g)*4), pos=rng(g);
    [x,y]=[[-22,pos*H],[W+22,pos*H],[pos*W,-22],[pos*W,H+22]][side];
  }
  const a=TYPES[type];
  const e={id:++g.serial,type,x,y,hp:a.hp,maxHp:a.hp,phase:rng(g)*TAU,cd:type==='boss'?2.6:1+rng(g)*2,hit:0,guard:0};
  g.enemies.push(e);return e;
}
function hurt(g,n){
  const p=g.p;if(p.inv>0||p.dash>0)return;
  p.hp=Math.max(0,p.hp-n);p.inv=.66;
  if(!p.hp)g.status='lost';
}
function hit(g,e,n){
  if(e.hp<=0)return;
  e.hp-=n;e.hit=.12;
  if(e.hp>0)return;
  g.fx.push({x:e.x,y:e.y,t:.37,type:'pop',c:TYPES[e.type].c,r:TYPES[e.type].r});
  g.kills++;
  if(e.type==='boss'){if(g.status==='playing')g.status='won';return;}
  g.gems.push({x:cap(e.x,18,W-18),y:cap(e.y,18,H-18),v:e.type==='shell'?2:1});
  if(g.kills%16===0)g.gems.push({x:cap(e.x+12,18,W-18),y:cap(e.y+8,18,H-18),v:0});
  if(g.gems.length>160)g.gems.shift();
}
function offer(g){
  if(g.xp<g.need||g.status!=='playing')return;
  const pool=MODS.filter(([key])=>g.mods[key]<3).map(([key])=>key);
  if(!pool.length)return;
  g.xp-=g.need;g.level++;g.need+=2;
  g.choices=[];
  while(pool.length&&g.choices.length<3)g.choices.push(pool.splice(Math.floor(rng(g)*pool.length),1)[0]);
  g.status='upgrade';
}
export function choose(g,id){
  if(g.status!=='upgrade'||!g.choices.includes(id))return false;
  g.mods[id]++;g.choices=[];
  if(id==='armor'){g.p.maxHp+=20;g.p.hp=Math.min(g.p.maxHp,g.p.hp+35);}
  g.status='playing';offer(g);return true;
}
function warning(g,x,y,r,fuse){
  g.rings.push({x:cap(x,14,W-14),y:cap(y,14,H-14),r,t:fuse,span:fuse,fired:false});
}
function bullet(g,x,y,a,friendly,damage,speed){
  g.bolts.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,friendly,damage,t:friendly?1.6:3.2});
}
export function step(g,dt,move={}){
  if(g.status!=='playing')return g;
  dt=cap(dt,0,.05);g.t+=dt;
  const {p,mods}=g;
  p.cd=Math.max(0,p.cd-dt);p.dash=Math.max(0,p.dash-dt);p.inv=Math.max(0,p.inv-dt);
  let dx=move.x||0,dy=move.y||0;
  const mag=Math.hypot(dx,dy);
  if(mag>.02){dx/=Math.max(1,mag);dy/=Math.max(1,mag);if(!p.dash)p.angle=Math.atan2(dy,dx);}
  if(move.dash&&!p.cd){p.dash=.19;p.cd=3.6-.5*mods.drive;}
  if(p.dash){dx=Math.cos(p.angle)*3.35;dy=Math.sin(p.angle)*3.35;g.fx.push({x:p.x,y:p.y,t:.16,type:'trail'});}
  const speed=155+15*mods.drive;
  p.x=cap(p.x+dx*dt*speed,15,W-15);p.y=cap(p.y+dy*dt*speed,15,H-15);
  if(g.t>=BOSS_TIME&&!g.boss){g.boss=true;g.bossPhase=1;spawn(g,'boss',W/2,-30);}
  g.spawnIn-=dt;
  if(g.spawnIn<=0&&g.enemies.length<75){
    g.spawnIn=g.boss?1.9:Math.max(.32,1.16-g.t*.0095);
    const r=rng(g);
    spawn(g,g.t>26&&r<.17?'hex':g.t>15&&r<.37?'shell':g.t>8&&r<.67?'dart':'mite');
    if(g.t>45&&r>.79)spawn(g,'mite');
  }
  g.rocksIn-=dt;
  if(g.rocksIn<=0){
    g.rocksIn=g.bossPhase===2?3.3:g.boss?5:8;
    warning(g,p.x,p.y,g.boss?56:47,1.15);
    if(g.t>36)warning(g,p.x+(rng(g)-.5)*230,p.y+(rng(g)-.5)*230,42,1.4);
  }
  let focus=null,best=310**2;
  for(const e of g.enemies){const d=d2(e,p);if(e.hp>0&&d<best){best=d;focus=e;}}
  g.shootIn-=dt;
  if(focus&&g.shootIn<=0){
    g.shootIn=.48-mods.burst*.105;
    const a=Math.atan2(focus.y-p.y,focus.x-p.x);
    bullet(g,p.x,p.y,a,true,16+7*mods.prism,415);
    if(mods.burst===3)bullet(g,p.x,p.y,a+.12,true,10+5*mods.prism,415);
  }
  g.coilIn-=dt;
  if(mods.coil&&g.coilIn<=0){
    const close=g.enemies.filter(e=>e.hp>0&&d2(e,p)<(89+22*mods.coil)**2).sort((a,b)=>d2(a,p)-d2(b,p)).slice(0,mods.coil+1);
    if(close.length){g.coilIn=1.02;for(const e of close){g.fx.push({x:p.x,y:p.y,ex:e.x,ey:e.y,t:.22,type:'zap'});hit(g,e,13+8*mods.coil);}}
  }
  for(const e of g.enemies){
    if(e.hp<=0)continue;
    const a=TYPES[e.type],d=Math.hypot(p.x-e.x,p.y-e.y),theta=Math.atan2(p.y-e.y,p.x-e.x);
    e.hit=Math.max(0,e.hit-dt);e.guard=Math.max(0,e.guard-dt);e.cd-=dt;
    const sway=e.type==='dart'?Math.sin(g.t*5+e.phase)*.45:0;
    if((e.type!=='hex'||d>155)&&(e.type!=='boss'||d>90)){
      e.x+=Math.cos(theta+sway)*dt*a.v;e.y+=Math.sin(theta+sway)*dt*a.v;
    }
    if(d<a.r+10)hurt(g,e.type==='boss'?25:e.type==='shell'?18:12);
    if(e.type==='hex'&&d<320&&e.cd<0){e.cd=2.8;bullet(g,e.x,e.y,theta,false,12,152);}
    if(e.type==='boss'){
      if(e.hp<=e.maxHp/2)g.bossPhase=2;
      if(e.cd<0){
        e.cd=g.bossPhase===2?2.2:3.2;
        for(let i=0,n=g.bossPhase===2?11:7;i<n;i++)bullet(g,e.x,e.y,theta+i*TAU/n,false,16,150+g.bossPhase*19);
        warning(g,p.x,p.y,60,1.05);
        if(g.bossPhase===2){warning(g,p.x+65,p.y-58,44,1.35);warning(g,p.x-63,p.y+56,44,1.35);}
      }
    }
    if(!e.guard)for(let i=0;i<mods.orbit;i++){
      const b=orb(g,i);
      if(d2(b,e)<(a.r+9)**2){hit(g,e,12+mods.orbit*3);e.guard=.35;break;}
    }
  }
  for(const b of g.bolts){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;
    if(b.t<=0)continue;
    if(b.friendly){for(const e of g.enemies)if(e.hp>0&&d2(e,b)<(TYPES[e.type].r+4)**2){hit(g,e,b.damage);b.t=0;break;}}
    else if(d2(p,b)<13**2){hurt(g,b.damage);b.t=0;}
  }
  for(const r of g.rings){
    r.t-=dt;
    if(r.t<=0&&!r.fired){r.fired=true;if(d2(p,r)<r.r**2)hurt(g,25);}
  }
  for(const gem of g.gems){
    const d=Math.sqrt(d2(p,gem));
    if(d<15){if(gem.v)g.xp+=gem.v;else p.hp=Math.min(p.maxHp,p.hp+14);gem.collected=true;}
    else if(d<64){gem.x+=(p.x-gem.x)*dt*7;gem.y+=(p.y-gem.y)*dt*7;}
  }
  for(const fx of g.fx)fx.t-=dt;
  g.gems=g.gems.filter(v=>!v.collected);
  g.fx=g.fx.filter(v=>v.t>0);
  g.rings=g.rings.filter(v=>v.t>-.23);
  g.bolts=g.bolts.filter(v=>v.t>0&&v.x>-80&&v.y>-80&&v.x<W+80&&v.y<H+80);
  g.enemies=g.enemies.filter(e=>e.hp>0);
  offer(g);return g;
}
export function orb(g,i){
  const a=g.t*3.65+i*TAU/g.mods.orbit;
  return {x:g.p.x+Math.cos(a)*45,y:g.p.y+Math.sin(a)*45};
}
