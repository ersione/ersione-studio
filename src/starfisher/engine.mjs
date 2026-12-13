export const SAVE_KEY = 'ersione-studio-starfisher-v1';
export const STEP = 1 / 120;
export const SKY = 580;
export const REACH = 294;
const R = 15;
const record = (left, right, y, design = 'rock', save = false) => ({left, right, y, design, save});
const hook = (x, y, sway=0) => ({x, y, sway});
const spark = (x, y, note) => ({x, y, note});

export const CHAPTERS = [
  {
    title: '여명의 관측소', en: 'THE DAWN OBSERVATORY', theme: 'dawn', end: 3060, exit: 2980,
    line: '유리 등대가 꺼진 밤, 첫 별이 구름 아래로 떨어졌다.',
    rule: '빛고리에 실을 걸고 오른쪽을 눌러요. 몸이 앞으로 올라갈 때 실을 놓으면 관성으로 건너가요. 움직이는 고리는 사정거리에 들어올 때 던지세요.',
    platforms: [
      record(-110, 257, 465, 'home'), record(557, 797, 436, 'beacon', true),
      record(1088, 1293, 413, 'garden'), record(1580, 1920, 433, 'beacon', true),
      record(2230, 2480, 418, 'garden'), record(2790, 3130, 433, 'gate'),
    ],
    hooks: [hook(414, 264), hook(949, 226), hook(1450, 231), hook(2072, 239, 27), hook(2640, 223, 24)],
    stars: [spark(642, 411, '첫 빛'), spark(1172, 383, '바람의 빛'), spark(1690, 398, '관측소의 빛'), spark(2355, 389, '나무의 빛'), spark(2902, 396, '새벽의 빛')],
    cues: {1:'관측소의 첫 등불에 별빛을 기록했어요.',3:'넘어온 섬을 돌아보니, 구름 사이에 여명이 비쳤다.'},
  },
  {
    title: '폭풍의 해협', en: 'THE TEMPEST STRAIT', theme: 'storm', end: 4460, exit: 4340,
    line: '번개 사이에 감춰진 별빛. 바람을 읽어야 건널 수 있다.',
    rule: '청록 기류는 올라가고, 분홍 기류는 내려가요. 높은 고리를 찍으면 하강기류 위로, 가까운 낮은 고리로는 일찍 걸고 버틸 수 있어요.',
    platforms: [
      record(-110, 251, 449, 'gate'), record(632, 873, 436, 'beacon', true),
      record(1211, 1463, 459, 'broken'), record(1826, 2050, 414, 'beacon', true),
      record(2293, 2630, 437, 'beacon', true), record(2960, 3220, 457, 'broken'),
      record(3580, 3830, 418, 'beacon', true), record(4150, 4510, 425, 'gate'),
    ],
    hooks: [hook(438, 248), hook(1036, 245), hook(1662, 247), hook(2172, 218), hook(2795, 237), hook(3405, 249), hook(3985, 232)],
    spareHooks: [hook(995,163,21), hook(3335,151,33)],
    stars: [spark(726, 406, '돌풍의 빛'), spark(1302, 429, '번개의 빛'), spark(1928, 388, '비의 빛'), spark(2485, 406, '구름의 빛'), spark(3085, 429, '폭풍의 빛'), spark(3695, 389, '천둥의 빛'), spark(4270, 393, '고요의 빛')],
    winds: [{left:362,right:615,top:205,bottom:550,force:-950}, {left:940,right:1171,top:240,bottom:565,force:460}, {left:1570,right:1790,top:186,bottom:553,force:-790},
      {left:2680,right:2930,top:195,bottom:544,force:-790}, {left:3300,right:3540,top:240,bottom:550,force:430}, {left:3940,right:4140,top:220,bottom:520,force:-620}],
    cues: {1:'청록 기류가 다시 솟구칠 때를 노려 보자.',3:'폭풍 너머로 달의 심장이 보이기 시작했다.',4:'폭풍의 눈에 도착했다. 잠깐 바람이 잦아들었다.',6:'마지막 기류를 타고 달빛 문까지 찾아가요.'},
  },
  {
    title: '달의 심장', en: 'THE HEART OF THE MOON', theme: 'moon', end: 4190, exit: 4036,
    line: '달을 지키던 파수꾼이 깨어났다. 세 봉인을 풀면 우리 집의 등대가 다시 켜진다.',
    rule: '보랏빛 예고 다음에 월식 파동이 지나가요. 섬 위와 표시 바깥은 안전해요. 마지막 봉인을 풀면 파동이 두 번 울려요.',
    platforms: [
      record(-110, 261, 459, 'gate'), record(580, 805, 427, 'beacon', true),
      record(1140, 1376, 402, 'beacon', true), record(1680, 1893, 438, 'beacon', true),
      record(2210, 2480, 425, 'beacon', true), record(2800, 3055, 397, 'beacon', true),
      record(3350, 3580, 420, 'broken'), record(3920, 4260, 426, 'lunar'),
    ],
    hooks: [hook(430, 229), hook(978, 208), hook(1524, 226), hook(2058, 213), hook(2640, 222), hook(3193, 211, 15), hook(3740, 235, 24)],
    stars: [spark(672, 397, '첫 번째 봉인'), spark(1775, 407, '두 번째 봉인'), spark(2920, 366, '세 번째 봉인')],
    waves: [{left:320,right:547,top:356,bottom:490,delay:0.85},{left:883,right:1123,top:303,bottom:452,delay:2.3},{left:1450,right:1654,top:333,bottom:474,delay:1.65},{left:1940,right:2180,top:303,bottom:474,delay:0.25},
      {left:2530,right:2770,top:302,bottom:469,delay:1.2}, {left:3100,right:3321,top:306,bottom:462,delay:2.4},
      {left:3626,right:3890,top:312,bottom:472,delay:.4}],
    cues: {1:'달 주위의 첫 번째 고리가 풀렸다.',2:'파수꾼의 그림자가 관측소를 덮었다.',3:'두 번째 고리도 풀렸다. 파동이 조금씩 잦아든다.',4:'오래된 문 너머로 마지막 봉인이 보인다.',5:'마지막 봉인이 풀렸다. 이제 등대에 불을 켤 수 있어.'},
  },
];

export const blankSave = () => ({unlocked: 0, active: 0, checkpoints: [0, 0, 0], stars: [0, 0, 0], best: [null, null, null], at: [null, null, null]});
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
export const countStars = mask => {
  let n = 0;
  for (let v = mask >>> 0; v; v >>>= 1) n += v & 1;
  return n;
};

const validRecord=value=>Number.isFinite(value?.time)&&value.time>0&&value.time<=86400&&Number.isSafeInteger(value.falls)&&value.falls>=0;

export function parseSave(raw) {
  const clean = blankSave();
  try {
    const stored = JSON.parse(raw);
    if (!stored || typeof stored !== 'object') return clean;
    if (Number.isSafeInteger(stored.unlocked)) clean.unlocked = clamp(stored.unlocked, 0, CHAPTERS.length-1);
    if (Number.isSafeInteger(stored.active)) clean.active = clamp(stored.active, 0, clean.unlocked);
    for (const [i, level] of CHAPTERS.entries()) {
      if (i > clean.unlocked) break;
      const cp = stored.checkpoints?.[i], mask=stored.stars?.[i], best=stored.best?.[i], at=stored.at?.[i];
      if (Number.isSafeInteger(mask) && mask>=0 && mask < 1<<level.stars.length) clean.stars[i]=mask;
      const platform=level.platforms[cp];
      if (Number.isSafeInteger(cp) && platform?.save && level.stars.every((s,j)=>s.x>platform.right || !!(clean.stars[i] & (1<<j)))) clean.checkpoints[i]=cp;
      if (!clean.checkpoints[i]) clean.stars[i]=0;
      if (validRecord(best)) clean.best[i]={time:best.time, falls:best.falls};
      if (clean.checkpoints[i] && validRecord(at)) clean.at[i]={time:at.time, falls:at.falls};
    }
  } catch { /* A malformed browser record is treated as a new campaign. */ }
  return clean;
}

export function windAt(w,t) {
  const period = w.force<0?3.85:3.0;
  const shape = .70 + Math.sin((t+w.left/300) * Math.PI*2/period)*.30;
  return shape*w.force;
}

export function waveAt(w,t,levelStars=0) {
  const phase = (((t+w.delay)%4.68)+4.68)%4.68;
  // The seals weaken the attack but never remove its telegraph.
  const strike = Math.max(.17,.41-.075*levelStars);
  if((phase>2.25&&phase<3.18)||(levelStars>=3&&phase>3.65&&phase<4.19))return 'warning';
  return ((phase>=3.18&&phase<3.18+strike)||(levelStars>=3&&phase>=4.19&&phase<4.40))?'strike':'quiet';
}

const spawn = (stage, checkpoint) => {
  const land=CHAPTERS[stage].platforms[checkpoint];
  return {x:checkpoint ? land.left+80 : 135, y:land.y-R, vx:0, vy:0, floor:checkpoint, face:1, rope:null, hadRope:false, timeSinceGround:0};
};

export function makeRun(stage=0, checkpoint=0, stars=0, at=null) {
  const level = CHAPTERS[stage];
  return {
    level, hooks:[...level.hooks,...(level.spareHooks||[])].map(h=>({...h,homeX:h.x,homeY:h.y})), stage, checkpoint, banked:stars, stars, t:at?.time||0, falls:at?.falls||0, p:spawn(stage,checkpoint),
    hookHeld:false, target:null, jumpHeld:false, finished:false, revive:0, invulnerable:0,
    fx:[], cameraX:0, flare:0,
  };
}

export function chooseHook(run, input={}) {
  const {p}=run;
  const heading=(input.right?1:0)-(input.left?1:0);
  const aim=input.aim;
  let best=null;
  let lowest=Infinity;
  for (const h of run.hooks) {
    const dx=h.x-p.x, dy=h.y-p.y, distance=Math.hypot(dx,dy);
    if (distance>REACH || dy>30 || distance<16) continue;
    let score=distance+(dx*(heading||p.face)<-32?65:0)+(input.high?(h.y-p.y)*1.2:0);
    if (aim) {
      const aimDistance=Math.hypot(h.x-aim.x,h.y-aim.y);
      // Explicitly aiming near a reachable ring always beats auto target selection.
      if (aimDistance<80) score=aimDistance-400;
    }
    if (score<lowest) { best=h; lowest=score; }
  }
  return best;
}

function respawn(run,tone='fall') {
  if (run.revive>0 || run.finished) return;
  run.falls++;
  run.revive=.55;
  run.fx.push({type:tone,x:run.p.x,y:run.p.y});
  run.p.rope=null;
}

export function resetAtBeacon(run) {
  const fresh=makeRun(run.stage,run.checkpoint,run.banked,{time:run.t,falls:run.falls});
  fresh.cameraX=run.cameraX;
  return fresh;
}

export function step(run,input={},dt=STEP) {
  run.fx.length=0;
  if (run.finished) return;
  const newJump=Boolean(input.jump)&&!run.jumpHeld;
  const newHook=Boolean(input.hook)&&!run.hookHeld;
  const released=!input.hook && run.hookHeld;
  run.hookHeld=Boolean(input.hook);
  run.jumpHeld=Boolean(input.jump);
  run.t+=dt;
  for(const h of run.hooks){
    if(h.sway){
      const phase=run.t*1.67+h.homeX*.062;
      h.x=h.homeX+Math.sin(phase)*h.sway*.55;
      h.y=h.homeY+Math.sin(phase*.81)*h.sway;
    }
  }
  run.flare=Math.max(0,run.flare-dt);
  run.invulnerable=Math.max(0,run.invulnerable-dt);
  if (run.revive>0) {
    run.revive-=dt;
    if (run.revive<=0) {
      run.p=spawn(run.stage,run.checkpoint);
      run.stars=run.banked;
      run.invulnerable=1.25;
      run.fx.push({type:'revive',x:run.p.x,y:run.p.y});
    }
    return;
  }
  const {p,level}=run;
  const dir=(input.right?1:0)-(input.left?1:0);
  if (dir) p.face=dir;
  if(p.floor>=0&&!p.rope)p.hadRope=false;
  if (released && p.rope) {
    run.fx.push({type:'release',x:p.x,y:p.y});
    p.rope=null;
  }
  const target=chooseHook(run,input);
  run.target=target;
  if (newHook && !target) run.fx.push({type:'miss',x:p.x,y:p.y});
  // A held cast buffers an out-of-range input until the first reachable ring.
  if (input.hook && !p.rope && target) {
    const length=Math.hypot(p.x-target.x,p.y-target.y);
    p.rope={hook:target,length:Math.min(REACH,length*.97)};
    p.hadRope=true;
    run.fx.push({type:'latch',x:target.x,y:target.y});
  }
  if (newJump && p.timeSinceGround<.105) {
    p.floor=-1;
    p.vy=-480;
    p.timeSinceGround=.2;
    run.fx.push({type:'jump',x:p.x,y:p.y+R});
  }
  const oldX=p.x, oldY=p.y;
  let ax=dir*(p.floor>=0?2250:p.rope?920:505);
  if (!dir && p.floor>=0) ax=-p.vx*13.5;
  let ay=950;
  for (const w of level.winds||[]) {
    if (p.x>w.left && p.x<w.right && p.y>w.top && p.y<w.bottom) ay+=windAt(w,run.t);
  }
  const vxLimit=p.floor>=0||p.hadRope?655:285;
  p.vx=clamp(p.vx+ax*dt,-vxLimit,vxLimit);
  p.vy=clamp(p.vy+ay*dt,-900,980);
  if (p.floor>=0 && !p.rope && Math.abs(p.vx)>288) p.vx*=1-6.2*dt;
  p.x=clamp(p.x+p.vx*dt,31,level.end);
  p.y=Math.max(42,p.y+p.vy*dt);
  if ((p.x===31&&p.vx<0)||(p.x===level.end&&p.vx>0)) p.vx=0;
  if (p.rope) {
    const r=p.rope;
    // Reel gently while held; constrain only if taut so a jump can generate slack.
    r.length=Math.max(77,r.length-82*dt);
    const dx=p.x-r.hook.x,dy=p.y-r.hook.y,dist=Math.hypot(dx,dy);
    if (dist>r.length) {
      const nx=dx/dist,ny=dy/dist,radial=p.vx*nx+p.vy*ny;
      p.x=r.hook.x+nx*r.length;
      p.y=r.hook.y+ny*r.length;
      const outward=Math.max(0,radial);
      p.vx-=outward*nx;p.vy-=outward*ny;
    }
  }
  let floor=-1;
  for (const [i,s] of level.platforms.entries()) {
    const nearEdge=p.x+R*.42 >= s.left && p.x-R*.42 <= s.right;
    if (nearEdge && oldY+R<=s.y+2 && p.y+R>=s.y && p.y>=oldY) {
      floor=i;
      p.y=s.y-R;
      if (p.floor<0 && p.vy>145) run.fx.push({type:'land',x:p.x,y:s.y});
      p.vy=0;
      break;
    }
    // Catch a side wall instead of tunnelling through an island on a low trajectory.
    if (oldY+R>s.y+3 && p.y>s.y+1 && p.y<s.y+84) {
      if(oldX+R<=s.left && p.x+R>s.left) {p.x=s.left-R; p.vx=Math.min(0,p.vx);}
      if(oldX-R>=s.right && p.x-R<s.right) {p.x=s.right+R; p.vx=Math.max(0,p.vx);}
    }
  }
  p.floor=floor;
  p.timeSinceGround=floor>=0?0:p.timeSinceGround+dt;
  if (p.y>SKY+84) { respawn(run);return; }
  const stars=countStars(run.stars);
  if (p.floor<0 && run.invulnerable===0) {
    for (const w of level.waves||[]) {
      if (p.x>w.left&&p.x<w.right&&p.y>w.top&&p.y<w.bottom&&waveAt(w,run.t,stars)==='strike') {respawn(run,'shock');return;}
    }
  }
  for (const [i,s] of level.stars.entries()) {
    if (!(run.stars & (1<<i)) && Math.hypot(p.x-s.x,(p.y-s.y)*.77)<68) {
      run.stars|=1<<i;
      run.fx.push({type:'star',x:s.x,y:s.y,note:s.note});
    }
  }
  const land=level.platforms[floor];
  if (land?.save && floor>run.checkpoint && level.stars.every((s,i)=>s.x>land.right || !!(run.stars & (1<<i)))) {
    run.checkpoint=floor;
    run.banked=run.stars;
    run.flare=1;
    run.fx.push({type:'save',x:p.x,y:p.y});
  }
  if (p.x>=level.exit && floor===level.platforms.length-1 && countStars(run.stars)===level.stars.length) {
    run.finished=true;
    p.rope=null;
    run.fx.push({type:'win',x:p.x,y:p.y});
  }
}
