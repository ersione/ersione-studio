import * as THREE from 'three';
import { drawLettering } from './atelier-lettering';

export function atelierTexture(width,height,paint){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d'),width,height);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

function random(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}

export function oakTexture(){
  return atelierTexture(512,256,(ctx,w,h)=>{
    const rnd=random(1261),colors=['#be8e63','#c0926b','#ca9d72','#b58560','#d0a47c','#c59a70','#c09269'];
    const rows=28,t=h/rows;
    for(let row=0;row<rows;row++){
      const y=row*t;
      ctx.fillStyle=colors[Math.floor(rnd()*colors.length)];ctx.fillRect(0,y,w,t);
      for(let n=0;n<5;n++){
        const x=(n+row%4*.24)*w/4,grain=rnd();
        if(grain>.64){ctx.fillStyle='#f7d5ab28';ctx.fillRect(x,y,120,t);}
        ctx.fillStyle='#50331f65';ctx.fillRect(x,y,.8,t);
        ctx.fillStyle='#f9d7ac60';ctx.fillRect(x+1,y,.65,t);
      }
      ctx.fillStyle='#79523670';ctx.fillRect(0,y,w,.75);
      ctx.fillStyle='#f5cc9e62';ctx.fillRect(0,y+1,w,.8);
    }
    for(let n=0;n<380;n++){
      const x=rnd()*w,y=rnd()*h,len=4+rnd()*95,rise=(rnd()-.5)*2.8;
      ctx.strokeStyle=n%3?'#70483031':'#ffdabb58';ctx.lineWidth=.6+rnd()*.6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+len*.4,y+rise,x+len,y+.2);ctx.stroke();
    }
  });
}

export function textile(kind){
  return atelierTexture(512,384,(ctx,w,h)=>{
    const colors=kind==='rug'?['#527879','#88a09b','#d0b290','#375c63']:kind==='blanket'?['#bd6957','#e3b193','#f1ceaa','#a4524a']:['#567177','#839391','#c5ab8a','#42565f'];
    ctx.fillStyle=colors[0];ctx.fillRect(0,0,w,h);
    const rnd=random(377);
    for(let i=0;i<5500;i++){
      ctx.fillStyle=i%2?'#1a253018':'#fff2dd24';ctx.fillRect(rnd()*w,rnd()*h,1+rnd()*7,1+rnd()*1.5);
    }
    if(kind==='rug'){
      ctx.strokeStyle=colors[3];ctx.lineWidth=22;ctx.strokeRect(10,10,w-20,h-20);
      ctx.strokeStyle=colors[1];ctx.lineWidth=4;ctx.strokeRect(24,22,w-48,h-44);
      ctx.strokeStyle=colors[2];ctx.lineWidth=3;ctx.strokeRect(34,32,w-68,h-64);
      ctx.strokeStyle=colors[1];ctx.lineWidth=2;ctx.strokeRect(44,42,w-88,h-84);
      for(const [x,y] of [[70,64],[w-70,64],[70,h-64],[w-70,h-64],[w/2,h/2]]){
        for(let i=0;i<3;i++){
          const r=8+i*6;
          ctx.strokeStyle=i===1?colors[2]:colors[1];ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.stroke();
        }
      }
      for(let x=84;x<w-82;x+=16)for(const y of [66,h-66]){
        ctx.fillStyle=colors[2];ctx.fillRect(x,y,3,3);
      }
    }else if(kind==='blanket'){
      for(let x=22;x<w;x+=56){ctx.fillStyle='#f2c4a752';ctx.fillRect(x,0,14,h);ctx.fillStyle='#fae1bd75';ctx.fillRect(x+18,0,3,h);}
      for(let y=0;y<h;y+=54){ctx.fillStyle='#693c4740';ctx.fillRect(0,y,w,10);ctx.fillStyle='#fbe4c06e';ctx.fillRect(0,y+15,w,3);}
      ctx.strokeStyle=colors[2];ctx.lineWidth=3;ctx.setLineDash([5,4]);ctx.strokeRect(9,9,w-18,h-18);
    }else{
      ctx.strokeStyle='#f2c78cac';ctx.lineWidth=3;ctx.strokeRect(14,16,w-28,h-32);
      for(let y=46;y<h-30;y+=22)for(let x=55;x<w-40;x+=34){ctx.fillStyle=colors[1];ctx.fillRect(x+(y%7)*2,y,2,2);}
      ctx.fillStyle=colors[2];drawLettering(ctx,'✦',w/2,h/2,42,28);
    }
  });
}

export function skyTexture(night,view){
  return atelierTexture(384,352,(ctx,w,h)=>{
    const rnd=random(191+view*71);
    const sky=ctx.createLinearGradient(0,0,0,h);
    if(night){
      sky.addColorStop(0,'#172a55');sky.addColorStop(.64,'#405b8e');sky.addColorStop(1,'#879bb6');
    }else{
      sky.addColorStop(0,'#70b6cc');sky.addColorStop(.7,'#b2dbdf');sky.addColorStop(1,'#fae5c2');
    }
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    if(night&&view===3||!night&&view===1){
      ctx.fillStyle=night?'#f9e9bf':'#ffefb9';ctx.beginPath();ctx.arc(w*.60,h*.25,night?36:43,0,Math.PI*2);ctx.fill();
      if(night){ctx.fillStyle='#253b66';ctx.beginPath();ctx.arc(w*.635,h*.216,34,0,Math.PI*2);ctx.fill();}
    }
    if(night){
      for(let i=0;i<36;i++){
        const x=15+rnd()*(w-30),y=15+rnd()*h*.63;
        if(view===3&&Math.hypot(x-w*.60,y-h*.25)<53)continue;
        ctx.fillStyle=i%3?'#f6e8ccb3':'#c3e6ff';ctx.fillRect(x,y,i%5?2:4,i%5?2:4);
        if(i%5===0){ctx.fillRect(x+1,y-4,2,12);ctx.fillRect(x-3,y+1,10,2);}
      }
    }
    const cloud=(x,y,s,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,60*s,16*s,0,0,Math.PI*2);ctx.fill();
      for(const [dx,dy,rx,ry] of [[-34,-6,27,19],[-10,-14,28,25],[23,-8,24,21],[48,-1,18,11]]){
        ctx.beginPath();ctx.ellipse(x+dx*s,y+dy*s,rx*s,ry*s,0,0,Math.PI*2);ctx.fill();
      }
    };
    cloud(43+view*31,110+view*17,.55+view*.06,night?'#8198bb88':'#fffaf0bb');cloud(336-view*15,172-view*16,.75,night?'#8596bda3':'#fff8ecc9');
    ctx.fillStyle=night?'#c8d0d693':'#faf1d9';ctx.beginPath();ctx.moveTo(0,262);ctx.quadraticCurveTo(w*.42,239,w,258);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
    ctx.save();ctx.translate([134,-15,72,208][view],[6,-2,-11,11][view]);
    ctx.fillStyle=night?'#718ab3':'#6d97a0';
    ctx.beginPath();ctx.moveTo(15,275);ctx.lineTo(72,258);ctx.lineTo(95,226);ctx.lineTo(139,238);ctx.lineTo(171,272);ctx.lineTo(136,284);ctx.lineTo(69,285);ctx.closePath();ctx.fill();
    ctx.fillStyle=night?'#8aa1c2':'#87a685';
    ctx.beginPath();ctx.moveTo(15,275);ctx.lineTo(72,258);ctx.lineTo(95,226);ctx.lineTo(139,238);ctx.lineTo(154,253);ctx.lineTo(114,251);ctx.lineTo(97,267);ctx.closePath();ctx.fill();
    ctx.restore();
    cloud(28,330,2,night?'#aebcd4':'#fff5e3');cloud(280,338,2.45,night?'#abbbd0':'#fffbee');
    if(!night&&view===2){
      ctx.strokeStyle='#466776b2';ctx.lineWidth=2;
      for(const [x,y,s] of [[190,149,1],[212,159,.66],[181,171,.47]]){
        ctx.beginPath();ctx.quadraticCurveTo(x+7*s,y-2*s,x+11*s,y+5*s);ctx.quadraticCurveTo(x+17*s,y-1*s,x+22*s,y+1*s);ctx.stroke();
      }
    }
  });
}

export function shadowTexture(){
  return atelierTexture(64,64,(ctx,w,h)=>{
    const glow=ctx.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);
    glow.addColorStop(0,'#26242271');glow.addColorStop(.55,'#26242242');glow.addColorStop(1,'#26242200');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  });
}
