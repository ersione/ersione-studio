import {W,H,TYPES,orb} from './engine.mjs';
const TAU=Math.PI*2;
function shape(c,x,y,n,r,angle=0,inner=r){
  c.beginPath();
  for(let i=0;i<n*2;i++){
    const a=angle+i*Math.PI/n,v=i%2?inner:r;
    if(!i)c.moveTo(x+Math.cos(a)*v,y+Math.sin(a)*v);else c.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v);
  }
  c.closePath();
}
function disk(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function ring(c,x,y,r,stroke,width=1){c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}
let field;
function backdrop(){
  const out=document.createElement('canvas');out.width=W;out.height=H;
  const c=out.getContext('2d'),v=c.createRadialGradient(420,270,25,420,270,500);
  v.addColorStop(0,'#242850');v.addColorStop(.65,'#10162e');v.addColorStop(1,'#070b19');
  c.fillStyle=v;c.fillRect(0,0,W,H);
  c.lineWidth=1;
  for(let i=0;i<14;i++){
    c.strokeStyle=i%3===0?'#808bbc22':'#99a7d611';
    c.beginPath();c.ellipse(415,280,32+i*34,20+i*24,-.22,0,TAU);c.stroke();
  }
  for(let i=0;i<13;i++){
    const a=i*TAU/13;c.beginPath();c.moveTo(415,280);c.lineTo(415+Math.cos(a)*540,280+Math.sin(a)*540);c.stroke();
  }
  for(let i=0;i<125;i++){
    const x=(i*157.713)%W,y=(i*i*39.417)%H;
    disk(c,x,y,i%9===0?1.4:.75,i%9===0?'#e1e7ff99':'#a7bdfa4f');
    if(i%15===0)ring(c,x,y,5,'#b2caff37');
  }
  c.strokeStyle='#adbbff29';c.lineWidth=1.5;
  [[26,27,1,1],[W-26,27,-1,1],[26,H-27,1,-1],[W-26,H-27,-1,-1]].forEach(([x,y,sx,sy])=>{
    c.beginPath();c.moveTo(x,y+sy*18);c.lineTo(x,y);c.lineTo(x+sx*18,y);c.stroke();
  });
  return out;
}
export function paint(c,g){
  field||=backdrop();c.drawImage(field,0,0);
  for(const r of g.rings){
    if(r.t>0){
      disk(c,r.x,r.y,r.r,'#ff416927');
      c.setLineDash([7,5]);ring(c,r.x,r.y,r.r,'#ff8798',2);c.setLineDash([]);
      ring(c,r.x,r.y,Math.max(2,r.r*(1-r.t/r.span)),'#ffac9877',2);
      c.fillStyle='#ffc9bf';c.textAlign='center';c.font='bold 20px sans-serif';c.fillText('!',r.x,r.y+7);
    }else{
      disk(c,r.x,r.y,r.r,'#ffb08766');ring(c,r.x,r.y,r.r,'#ffe6aa',4);
    }
  }
  for(const gem of g.gems){
    const a=g.t*2.8+gem.x;
    c.fillStyle=gem.v?'#9ee8ff':'#a7ffbb';
    shape(c,gem.x,gem.y,4,gem.v===2?7:5,a,2.2);c.fill();
    disk(c,gem.x,gem.y,10,gem.v?'#6bd9fb1c':'#a7ffbb22');
  }
  for(const e of g.enemies){
    const {x,y,type}=e,{r,c:color}=TYPES[type],a=g.t*(type==='boss'?.65:1.8)+e.phase;
    disk(c,x+3,y+5,r+4,'#050616b3');
    const n=type==='boss'?8:type==='dart'?3:type==='hex'?6:type==='shell'?5:4;
    shape(c,x,y,n,r+3,a,type==='boss'?r*.73:r*.67);
    c.fillStyle=e.hit?'#fff3e1':'#1c173a';c.fill();
    c.strokeStyle=e.hit?'#ffffff':color;c.lineWidth=type==='boss'?3:1.8;c.stroke();
    shape(c,x,y,n,r*.59,-a,r*.28);c.fillStyle=color;c.fill();
    disk(c,x,y,type==='boss'?6:3,'#fff5ee');
    if(type==='boss'){ring(c,x,y,r+12,g.bossPhase===2?'#ff9876aa':'#e784c087',2);ring(c,x,y,r+18,'#e784c047',1);}
    if(e.hp<e.maxHp&&type!=='mite'&&type!=='dart'){
      c.fillStyle='#080b17';c.fillRect(x-r,y-r-10,2*r,4);
      c.fillStyle=color;c.fillRect(x-r,y-r-10,2*r*e.hp/e.maxHp,4);
    }
  }
  for(const b of g.bolts){
    c.lineWidth=b.friendly?3:2.5;c.strokeStyle=b.friendly?'#b9f7ff':'#ff9966';
    c.beginPath();c.moveTo(b.x-b.vx*.028,b.y-b.vy*.028);c.lineTo(b.x,b.y);c.stroke();
    disk(c,b.x,b.y,b.friendly?2.4:4.2,b.friendly?'#edfeff':'#ffe2a1');
  }
  for(const f of g.fx){
    if(f.type==='trail')disk(c,f.x,f.y,11,'#adfbff42');
    else if(f.type==='pop'){c.globalAlpha=Math.max(0,f.t/.37);ring(c,f.x,f.y,f.r*(2-f.t/.37),f.c,2);c.globalAlpha=1;}
    else{
      c.strokeStyle='#bcaaff';c.lineWidth=2;c.beginPath();c.moveTo(f.x,f.y);
      c.lineTo((f.x+f.ex)/2+5,(f.y+f.ey)/2-7);c.lineTo(f.ex,f.ey);c.stroke();
    }
  }
  for(let i=0;i<g.mods.orbit;i++){
    const b=orb(g,i);disk(c,b.x,b.y,10,'#80edff44');shape(c,b.x,b.y,4,8,g.t*3,4);c.fillStyle='#adffff';c.fill();
  }
  const {x,y,angle,dash,inv}=g.p;
  c.save();c.translate(x,y);c.rotate(angle);
  if(inv>0&&Math.floor(inv*18)%2===0)c.globalAlpha=.4;
  disk(c,0,0,18,'#8efaff27');ring(c,0,0,15,dash?'#ffeba2':'#9aebfb8f',1.2);
  c.fillStyle='#78e6f2';c.beginPath();c.moveTo(15,0);c.lineTo(-10,9);c.lineTo(-5,0);c.lineTo(-10,-9);c.closePath();c.fill();
  c.strokeStyle='#dcffff';c.lineWidth=1.5;c.stroke();disk(c,1,0,3.3,'#fff5b9');
  c.restore();
}
