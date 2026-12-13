import {REACH, countStars, waveAt, windAt} from './engine.mjs';

const TAU=Math.PI*2;
const P={
  dawn:{zenith:'#102c42',horizon:'#dda697',floor:'#20374c',far:'#6a7497',middle:'#485d74',front:'#2f4a56',dust:'#a6ede0',light:'#ffe5ba',shadow:'#1c2d3d',rim:'#83ddcb',leaf:'#497e79'},
  storm:{zenith:'#11142e',horizon:'#79648d',floor:'#20223d',far:'#61557d',middle:'#45395f',front:'#322a4b',dust:'#bbb5ff',light:'#ffcced',shadow:'#20213a',rim:'#e0a8e7',leaf:'#705787'},
  moon:{zenith:'#0c1025',horizon:'#4d426f',floor:'#1a1931',far:'#585482',middle:'#373454',front:'#27263f',dust:'#c9bcff',light:'#ffdfa7',shadow:'#17152d',rim:'#ffc17e',leaf:'#785d98'},
};

function noise(value) {
  const x=Math.sin(value*106.41+3.3)*43758.924;
  return x-Math.floor(x);
}
const mod=(a,b)=>(a%b+b)%b;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const col=(hex,a)=>hex+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');

function lines(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
}
function poly(ctx,pts,fill,stroke) {
  lines(ctx,pts);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
function ellipse(ctx,x,y,rx,ry,fill) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();
}
function ring(ctx,x,y,r,stroke,w=1,from=0,to=TAU) {
  ctx.beginPath();ctx.arc(x,y,r,from,to);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();
}
function glow(ctx,x,y,r,color,alpha=.5) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col(color,alpha));g.addColorStop(.42,col(color,alpha*.35));g.addColorStop(1,col(color,0));
  ellipse(ctx,x,y,r,r,g);
}
function star(ctx,x,y,r,c) {
  poly(ctx,[[x,y-r],[x+r*.22,y-r*.25],[x+r*.8,y],[x+r*.22,y+r*.25],[x,y+r],[x-r*.22,y+r*.25],[x-r*.8,y],[x-r*.22,y-r*.25]],c);
}
function scrollGradient(ctx,y1,y2,items) {
  const g=ctx.createLinearGradient(0,y1,0,y2);
  items.forEach(([at,c])=>g.addColorStop(at,c));return g;
}

function mountains(ctx,w,cam,y,depth,spacing,ht,color,salt,bottom) {
  const off=cam*depth;
  const start=Math.floor(off/spacing)-1;
  const end=Math.ceil((w+off)/spacing)+2;
  const pts=[];
  for(let i=start;i<=end;i++){
    const x=i*spacing-off;
    const a=noise(i*7+salt),b=noise(i*16.1+salt),c=noise(i*3.1-salt);
    pts.push([x,y-ht*a],[x+spacing*.27,y-ht*(b*.54+.21)],[x+spacing*.66,y-ht*c]);
  }
  poly(ctx,[...pts,[w+spacing,bottom],[0,bottom]],color);
  lines(ctx,pts);ctx.strokeStyle=col('#f7e8f6',.10);ctx.lineWidth=.9;ctx.stroke();
}

function mist(ctx,w,t,camera,color,p) {
  for(let i=0;i<16;i++){
    const x=mod(i*214+55-camera*(.12+p*.062)+t*(7+p*4),w+390)-195;
    const y=176+noise(i*3+2)*345+p*24;
    const r=60+noise(i*2+7)*130;
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,col(color,p?.21:.15));g.addColorStop(.5,col(color,p?.12:.08));g.addColorStop(1,col(color,0));
    ctx.save();ctx.translate(x,y);ctx.scale(1,.18+p*.012);ellipse(ctx,0,0,r,r,g);ctx.restore();
  }
}

function sky(ctx,w,h,t,cam,run,pal) {
  const {theme}=run.level;
  ctx.fillStyle=scrollGradient(ctx,0,h,[[0,pal.zenith],[.54,pal.middle],[.83,pal.horizon],[1,pal.floor]]);ctx.fillRect(0,0,w,h);
  const sunX=w*.73+Math.sin(cam*.0013)*32,sunY=theme==='dawn'?195:165;
  glow(ctx,sunX,sunY,theme==='dawn'?232:156,pal.light,.49);
  if(theme==='dawn'){
    ellipse(ctx,sunX,sunY,35,35,scrollGradient(ctx,sunY-35,sunY+35,[[0,'#fff0c5'],[1,'#ffbf92']]));
    for(let i=0;i<4;i++){ctx.fillStyle=col(pal.horizon,.45);ctx.fillRect(sunX-37,sunY+6+i*7,74,1.6+i*.5);}
  }else if(theme==='moon'){
    const r=clamp(w*.16,74,130);
    ellipse(ctx,sunX,sunY,r,r,scrollGradient(ctx,sunY-r,sunY+r,[[0,'#9678a8'],[1,'#363252']]));
    ctx.save();ctx.beginPath();ctx.arc(sunX,sunY,r,0,TAU);ctx.clip();
    for(let i=0;i<19;i++){
      const x=sunX+(noise(i*12.13)*2-1)*r,y=sunY+(noise(i*6.54+8.2)*2-1)*r,rr=9+noise(i*6+42)*29;
      ellipse(ctx,x,y,rr,rr*.64,col('#f6cbd4',.08));ellipse(ctx,x+3,y+4,rr*.81,rr*.58,col('#2b2147',.32));
    }
    const shift=12+countStars(run.stars)*22;
    ellipse(ctx,sunX-shift,sunY-13,r*.96,r*.96,pal.zenith);ctx.restore();
    ring(ctx,sunX,sunY,r+12,col(pal.light,.55),.8,-Math.PI/2,Math.PI*.98);
    for(let i=0;i<3;i++)ring(ctx,sunX,sunY,r+25+i*12,col(pal.light,i>=3-countStars(run.stars)?.49:.15),i===2?1.4:.72,t*.12+i*1.6,t*.12+i*1.6+4.7);
    if(!run.finished && countStars(run.stars)<3) {
      glow(ctx,sunX-5,sunY-8,44,'#f69cca',.62);
      lines(ctx,[[sunX-36,sunY-7],[sunX-5,sunY-17],[sunX+23,sunY-7],[sunX-5,sunY+1],[sunX-36,sunY-7]]);
      ctx.strokeStyle='#fbc3df';ctx.lineWidth=1.1;ctx.stroke();ellipse(ctx,sunX-5,sunY-8,3,7,'#fff0e8');
    }
  } else {
    ellipse(ctx,sunX,sunY,56,56,col('#d6c8ef',.16));ring(ctx,sunX,sunY,59,col('#ffb4e7',.22),.7);
    if(mod(t,6.2)<.33){
      const flare=(1-mod(t,6.2)/.33)*.64;
      const xa=w*.78-w*.19*noise(Math.floor(t/6.2));
      lines(ctx,[[xa,52],[xa-26,104],[xa-17,105],[xa-49,169],[xa-34,171],[xa-82,253]]);
      ctx.strokeStyle=col('#eacaff',flare);ctx.lineWidth=1.2;ctx.stroke();
    }
  }
  if(theme==='moon'&&run.finished){
    const constellation=[[.10,105],[.24,145],[.36,95],[.52,152],[.68,92],[.82,130],[.94,91]].map(([x,y])=>[w*x,y+Math.sin(t*.91+x)*3]);
    lines(ctx,constellation);ctx.lineWidth=1;ctx.strokeStyle=col(pal.light,.63);ctx.stroke();
    for(const [i,[x,y]] of constellation.entries()){
      glow(ctx,x,y,35,pal.light,.44);star(ctx,x,y,5+i%3,pal.light);
    }
  }
  const starCount=Math.ceil(w/8);
  for(let i=0;i<starCount;i++){
    const x=mod(i*91+noise(i*7+2)*85-cam*.034,w+10)-5;
    const y=30+noise(i*22)*254;
    const alpha=(.35+.34*Math.sin(t*.65+i*2.7))*((1-y/440))*(theme==='dawn'?.66:1);
    if(i%19===0)star(ctx,x,y,3.7,col(pal.light,alpha+.17));
    else ellipse(ctx,x,y,i%4===0?1.1:.6,i%4===0?1.1:.6,col('#fff4df',alpha));
  }
  mountains(ctx,w,cam,431,.105,142,196,pal.far,24,h);
  mist(ctx,w,t,cam,pal.light,0);
  mountains(ctx,w,cam,503,.24,183,185,pal.middle,76,h);
  mountains(ctx,w,cam,560,.44,164,134,pal.front,189,h);
  mist(ctx,w,t,cam,pal.dust,1);
  ctx.fillStyle=scrollGradient(ctx,470,h,[[0,col(pal.floor,0)],[1,col(pal.zenith,.88)]]);ctx.fillRect(0,470,w,h-470);
}

function pine(ctx,x,y,s,pal,salt) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.strokeStyle=pal.shadow;ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-3,-19,0,-49);ctx.stroke();
  for(let i=0;i<3;i++){
    const off=i*12,y=-51+off,d=8+i*5;
    poly(ctx,[[0,y],[-d*.58,y+11],[-d,y+19],[-3,y+17],[2,y+19],[d,y+17],[d*.61,y+10]],i===0?pal.leaf:pal.front);
    lines(ctx,[[0,y+3],[-d*.50,y+13],[-d*.33,y+13]]);ctx.strokeStyle=col(pal.rim,.4);ctx.lineWidth=.7;ctx.stroke();
  }
  if(salt%3===0)star(ctx,27,-13,2,pal.light);
  ctx.restore();
}
function tower(ctx,x,y,scale,pal,t,kind=0,lit=false) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  poly(ctx,[[-22,0],[-22,-11],[-14,-12],[-11,-74],[-17,-77],[-17,-84],[-10,-87],[-9,-107],[9,-107],[10,-87],[17,-84],[17,-77],[11,-74],[14,-12],[22,-11],[22,0]],pal.shadow,col(pal.rim,.65));
  poly(ctx,[[-14,-107],[0,-132],[14,-107],[11,-101],[-11,-101]],pal.front,pal.rim);
  poly(ctx,[[-8,-100],[8,-100],[8,-86],[-8,-86]],lit?pal.light:pal.middle,col(pal.rim,.63));
  if(lit){
    const bright=.23+Math.sin(t*2.5)*.08;
    glow(ctx,0,-93,57,pal.light,bright+.42);
    poly(ctx,[[0,-93],[129,-150],[119,-102],[0,-88]],col(pal.light,bright));
    poly(ctx,[[0,-93],[-129,-150],[-119,-102],[0,-88]],col(pal.light,bright));
  }
  for(let i=0;i<4;i++){
    const yn=-68+i*15;
    ctx.fillStyle=i<3?col(pal.rim,.38):pal.rim;
    ctx.fillRect(-3,yn,6,i<3?9:16);
    lines(ctx,[[-11,yn-2],[11,yn-2]]);ctx.strokeStyle=col(pal.rim,.22);ctx.lineWidth=.8;ctx.stroke();
  }
  if(kind===1){
    lines(ctx,[[2,-128],[2,-143],[32,-143],[16,-134],[2,-137]]);
    ctx.fillStyle=pal.rim;ctx.fill();ctx.strokeStyle=pal.light;ctx.lineWidth=.8;ctx.stroke();
  }
  ctx.restore();
}
function arch(ctx,x,y,pal,t,lit) {
  ctx.save();ctx.translate(x,y-3);
  const g=scrollGradient(ctx,-89,0,[[0,pal.middle],[.6,pal.shadow],[1,pal.front]]);
  poly(ctx,[[-38,1],[-36,-68],[-25,-87],[-11,-91],[11,-91],[25,-87],[36,-68],[38,1],[21,1],[20,-61],[13,-72],[-13,-72],[-20,-61],[-21,1]],g,pal.rim);
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++)ctx.fillStyle=col(pal.rim,.35),ctx.fillRect(sign*23-5,-15-i*11,10,1.25);
    star(ctx,sign*27,-79,4,pal.light);
  }
  star(ctx,0,-84,lit?9:5,pal.light);
  if(lit){
    glow(ctx,0,-32,78,pal.light,.31);
    for(let i=0;i<6;i++){
      const a=t*.7+i*TAU/6;ellipse(ctx,Math.sin(a)*19,-35+Math.cos(a)*31,1.5,1.5,pal.light);
    }
  }
  ctx.restore();
}

function island(ctx,run,platform,i,pal,t,simple=false) {
  const {left,right,y,design}=platform;
  const w=right-left, d=w*.55+45, seed=i*32.4+run.stage*198;
  const slab=scrollGradient(ctx,y+3,y+d,[[0,pal.front],[.22,pal.shadow],[.67,pal.middle],[1,col(pal.middle,0)]]);
  const pt=[[left,y+1],[right,y+1],[right-13,y+22],[right-w*.17,y+d*.45],[right-w*.26,y+d*.76],[right-w*.46,y+d],[left+w*.37,y+d*.78],[left+w*.21,y+d*.60],[left+16,y+d*.28]];
  poly(ctx,pt,slab);
  ctx.save();lines(ctx,pt);ctx.closePath();ctx.clip();
  for(let j=0;j<12;j++){
    const x=left+noise(seed+j*3.1)*w;
    poly(ctx,[[x,y+7],[x+6+noise(j)*38,y+7],[x-6+noise(j+3)*58,y+66],[x+14,y+d*.92],[x-17,y+48]],col(j%2?pal.rim:pal.zenith,j%2?.12:.37));
  }
  for(let j=0;j<17;j++){
    const x=left+noise(seed+j*19)*w,yy=y+20+noise(j*13+seed)*d*.65;
    lines(ctx,[[x,yy],[x+8,yy-2],[x+12,yy],[x+27,yy-4]]);ctx.strokeStyle=col(pal.rim,j%3===0?.47:.19);ctx.lineWidth=.55;ctx.stroke();
  }
  if((design==='garden'||design==='beacon')&&!simple){
    const x=left+w*.79;
    const trail=scrollGradient(ctx,y,y+d,[[0,col(pal.rim,.7)],[.5,col(pal.dust,.32)],[1,col(pal.rim,0)]]);
    poly(ctx,[[x-8,y],[x+8,y],[x+15,y+d],[x-15,y+d]],trail);
    for(let j=0;j<12;j++){
      const yy=y+mod(t*108+j*13,d);
      ctx.fillStyle=col(pal.light,.42*(1-(yy-y)/d));ctx.fillRect(x+noise(j*21)*18-7,yy,1,3+noise(j)*6);
    }
  }
  ctx.restore();
  poly(ctx,[[left,y],[left+16,y-6],[right-10,y-6],[right,y],[right-8,y+5],[left+7,y+5]],pal.leaf,pal.rim);
  lines(ctx,[[left+3,y],[right-4,y]]);ctx.strokeStyle=col(pal.light,.6);ctx.lineWidth=.7;ctx.stroke();
  for(let j=0;j<7;j++){
    const x=left+12+noise(j*18+seed)*Math.max(1,w-27);
    const height=9+noise(j*8.3+seed)*24;
    if (design==='broken'||j===2){
      poly(ctx,[[x-4,y-2],[x-4,y-height+4],[x+3,y-height],[x+6,y-2]],pal.middle,col(pal.rim,.45));
    }else if (j%2===0 || design==='garden')pine(ctx,x,y-4,.42+height/63,pal,j);
    else{
      const a=x-8+Math.sin(t*.9+j)*3;
      lines(ctx,[[x,y-1],[x-3,y-11],[a,y-16]]);ctx.strokeStyle=col(pal.rim,.75);ctx.lineWidth=1;ctx.stroke();
      star(ctx,a,y-17,2.8,pal.light);
    }
  }
  if(design==='home')tower(ctx,right-180,y-3,1.13,pal,t,1,run.finished);
  if(design==='gate')arch(ctx,i===0?left+188:run.level.exit,y,pal,t,run.stars===(1<<run.level.stars.length)-1);
  if(design==='beacon'){
    const mid=left+w*.48,lit=run.checkpoint>=i;
    arch(ctx,mid+22,y,pal,t,lit);
    tower(ctx,mid-64,y-3,.52,pal,t,0,lit);
  }
  if(design==='lunar'){
    for(let k=0;k<2;k++)arch(ctx,run.level.exit-47+k*94,y,pal,t,k<countStars(run.stars));
    tower(ctx,run.level.exit,y-3,1.37,pal,t,1,run.stars===(1<<run.level.stars.length)-1);
  }
}

function wind(ctx,w,t,pal) {
  const speed=windAt(w,t), width=w.right-w.left,rise=speed<0;
  const color=rise?'#9deede':'#ffa9de';
  const strength=Math.abs(speed)/950;
  const g=scrollGradient(ctx,w.top,w.bottom,[[0,col(color,0)],[.52,col(color,.09+strength*.08)],[1,col(color,0)]]);
  ctx.fillStyle=g;ctx.fillRect(w.left,w.top,width,w.bottom-w.top);
  for(let i=0;i<19;i++){
    const x=w.left+noise(i*16+w.left)*width,y=w.top+mod(t*speed*.26+i*38,w.bottom-w.top);
    const a=.44*Math.sin((y-w.top)/(w.bottom-w.top)*Math.PI);
    const length=5+noise(i*7+2)*29;
    lines(ctx,[[x,y],[x+7,y+(rise?-length:length)]]);ctx.strokeStyle=col(color,a);ctx.lineWidth=.8;ctx.stroke();
    if(i%6===0)poly(ctx,[[x-3,y],[x+4,y+(rise?-9:9)],[x+6,y+1]],col(pal.light,a*.75));
  }
}

function wave(ctx,w,t,stars) {
  const phase=waveAt(w,t,stars);
  if(phase==='quiet')return;
  const color=phase==='strike'?'#ffb5d9':'#cf92de',wide=w.right-w.left,h=w.bottom-w.top;
  ctx.fillStyle=col(color,phase==='strike'?.33:.10+.06*Math.sin(t*23));ctx.fillRect(w.left,w.top,wide,h);
  ctx.lineWidth=1.15;ctx.strokeStyle=col(color,phase==='strike'?.84:.48);
  ctx.setLineDash(phase==='warning'?[7,10]:[]);ctx.strokeRect(w.left,w.top,wide,h);ctx.setLineDash([]);
  for(let i=0;i<visibleBands(phase);i++){
    const y=w.top+mod(t*(phase==='strike'?492:56)+i*(phase==='strike'?14:31),h);
    const line=[];
    for(let j=0;j<=12;j++)line.push([w.left+j*wide/12,y+Math.sin(t*9+j*1.4+i)*7]);
    lines(ctx,line);ctx.stroke();
  }
}
const visibleBands=p=>p==='strike'?4:1;

function anchors(ctx,run,t,pal) {
  for(const h of run.hooks){
    const target=run.target===h,held=run.p.rope?.hook===h;
    const distance=Math.hypot(run.p.x-h.x,run.p.y-h.y);
    glow(ctx,h.x,h.y,held?65:target?53:34,pal.rim,target?.57:.40);
    ring(ctx,h.x,h.y,target?15:11,col(pal.rim,target?.87:.46),1.25);
    ring(ctx,h.x,h.y,19,col(pal.light,held?.96:.52),1.1,t*.84,t*.84+2.4);
    ring(ctx,h.x,h.y,19,col(pal.light,held?.96:.52),1.1,t*.84+Math.PI,t*.84+Math.PI+2.4);
    star(ctx,h.x,h.y,held?11:8,pal.light);
    if(h.sway){
      ctx.setLineDash([2,6]);lines(ctx,[[h.homeX,h.homeY-h.sway-8],[h.homeX,h.homeY+h.sway+8]]);
      ctx.strokeStyle=col(pal.rim,.27);ctx.lineWidth=.8;ctx.stroke();ctx.setLineDash([]);
    }
    if(target&&!held&&run.p.floor>=0&&distance<REACH){
      ctx.fillStyle=pal.light;ctx.font='700 8px system-ui';ctx.textAlign='center';ctx.fillText('CAST',h.x,h.y-27);
    }
  }
}

function souls(ctx,run,t,pal) {
  for(const [i,s] of run.level.stars.entries()){
    if(run.stars & (1<<i))continue;
    const x=s.x,y=s.y+Math.sin(t*3.3+i)*4;
    glow(ctx,x,y,48,pal.light,.54);
    ring(ctx,x,y,16,col(pal.light,.62),.8,t*.8,t*.8+4.0);
    ellipse(ctx,x,y,10,12,col(pal.rim,.15));
    star(ctx,x,y,13,pal.light);
    ellipse(ctx,x-2,y,.72,1,pal.zenith);ellipse(ctx,x+2,y,.72,1,pal.zenith);
    for(let j=0;j<3;j++){
      const a=t*.85+j*TAU/3;star(ctx,x+Math.sin(a)*27,y+Math.cos(a)*13,2.4,pal.light);
    }
  }
}

function kid(ctx,p,t,pal,revive) {
  const front=p.face||1;
  const velocity=Math.min(1,Math.abs(p.vx)/500), f=p.floor>=0?velocity:0;
  const footA=Math.sin(t*19)*11*f, footB=-footA;
  ctx.save();ctx.translate(p.x,p.y);
  if(revive>0)ctx.globalAlpha=clamp(revive*1.6,.1,1);
  if(p.floor>=0)ellipse(ctx,0,15,16,3.2,col(pal.zenith,.41));
  ctx.scale(front,1);
  ctx.save();ctx.rotate(p.floor>=0?velocity*.12:clamp(p.vx*front/2300,-.33,.33));
  glow(ctx,-8,-9,38,'#ffe2ab',.17);
  const scarf=18+velocity*28;
  ctx.fillStyle='#ea825b';ctx.beginPath();ctx.moveTo(-4,-3);ctx.bezierCurveTo(-16,-6,-scarf*.7,-1+Math.sin(t*12)*7,-scarf,-5+Math.cos(t*9)*6);ctx.lineTo(-scarf+7,5+Math.cos(t*9)*6);ctx.bezierCurveTo(-scarf*.4,6,-14,1,0,1);ctx.closePath();ctx.fill();
  poly(ctx,[[-4,5],[1,6],[footA+3,15],[footA-3,15]],'#263247');
  poly(ctx,[[1,5],[5,5],[footB+7,13],[footB+2,14]],'#42506b');
  poly(ctx,[[-6,-4],[5,-5],[9,9],[-9,9]],'#557181','#9bdac7');
  poly(ctx,[[-13,-1],[-11,-14],[-4,-22],[7,-22],[13,-14],[11,-5],[4,0]],'#dae3cb','#fff0cf');
  poly(ctx,[[-5,-14],[7,-16],[14,-12],[13,-6],[6,-3],[0,-7]],'#bf866f');
  ellipse(ctx,8,-11,1.45,2.15,'#21243e');
  lines(ctx,[[-9,-1],[-2,3],[9,4]]);ctx.strokeStyle='#ffb489';ctx.lineWidth=2.55;ctx.stroke();
  const reach=p.rope?-6:6;
  lines(ctx,[[2,0],[10,4],[16,reach]]);ctx.strokeStyle='#dce8db';ctx.lineWidth=3.4;ctx.stroke();
  ellipse(ctx,16,reach,2.5,2.5,pal.light);
  ctx.restore();ctx.restore();
}

function rope(ctx,p,pal,t) {
  const r=p.rope;
  if(!r)return;
  const {x,y}=r.hook,px=p.x+(p.face||1)*15,py=p.y-6;
  const sag=Math.min(10,Math.max(0,r.length-Math.hypot(x-p.x,y-p.y))*.24);
  ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo((x+px)/2,(y+py)/2+sag,x,y);
  ctx.strokeStyle=col(pal.rim,.26);ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=pal.light;ctx.lineWidth=1.35;ctx.stroke();
  for(let j=0;j<4;j++){
    const a=mod(t*.94+j*.24,1);
    star(ctx,x+(px-x)*a,y+(py-y)*a+2*(1-a)*a*sag,2.8,pal.light);
  }
}

function effects(ctx,fx,t,pal) {
  for(const e of fx){
    const a=clamp((t-e.t)/e.duration,0,1);
    const color=e.type==='shock'?'#ff9bb8':(e.type==='star'||e.type==='win')?pal.light:pal.rim;
    const r=(e.type==='miss'?8:11)+a*(e.type==='win'?165:59);
    ring(ctx,e.x,e.y,r,col(color,(1-a)*.76),1.9*(1-a)+.65);
    for(let i=0;i<(e.type==='miss'?3:10);i++){
      const theta=i*TAU/10+e.t*.31,dd=r*(.6+noise(i*12+e.t)*.63);
      star(ctx,e.x+Math.cos(theta)*dd,e.y+Math.sin(theta)*dd,2.4*(1-a)+.7,col(color,(1-a)*.87));
    }
  }
}

export function paint(ctx, run,{width:w,height:h,time:t,camera:cam,sceneY=0,particles=[],cover=false}) {
  const pal=P[run.level.theme];
  ctx.imageSmoothingEnabled=true;
  sky(ctx,w,h,t,cam,run,pal);
  ctx.save();ctx.translate(-cam,sceneY);
  for(const windField of run.level.winds||[])if(windField.right>=cam&&windField.left<=cam+w)wind(ctx,windField,t,pal);
  for(const field of run.level.waves||[])if(field.right>=cam&&field.left<=cam+w)wave(ctx,field,t,countStars(run.stars));
  for(const [i,platform] of run.level.platforms.entries())if(platform.right>=cam-50&&platform.left<=cam+w+50)island(ctx,run,platform,i,pal,t,cover);
  anchors(ctx,run,t,pal);
  souls(ctx,run,t,pal);
  if(cover){
    const x=cam+w*.39, y=332+Math.sin(t*.91)*8;
    const posed={...run.p,x,y,face:1};
    glow(ctx,x,y,138,pal.light,.27);
    rope(ctx,posed,pal,t);
    ctx.save();ctx.translate(x,y);ctx.scale(2.38,2.38);kid(ctx,{...posed,x:0,y:0},t,pal,0);ctx.restore();
    const orbX=x+w*.19,orbY=y-80;
    glow(ctx,orbX,orbY,54,pal.light,.74);star(ctx,orbX,orbY,14,pal.light);
    for(let j=0;j<6;j++)star(ctx,orbX+Math.sin(t+j)*24,orbY+Math.cos(t+j*1.4)*17,2.5,pal.rim);
  }else{
    rope(ctx,run.p,pal,t);
    kid(ctx,run.p,t,pal,run.revive);
  }
  effects(ctx,particles,t,pal);
  ctx.restore();
  const g=ctx.createRadialGradient(w*.5,h*.42,h*.16,w*.5,h*.49,Math.max(w*.63,h*.72));
  g.addColorStop(0,col(pal.zenith,0));g.addColorStop(1,col(pal.zenith,.48));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
