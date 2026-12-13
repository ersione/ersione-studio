import {clamp,heightAt} from './engine.mjs';

const themes={
 reef:{top:'#103942',mid:'#092a35',bottom:'#031421',far:'#194c51',near:'#0b353c',rock:'#123b46',rim:'#4ab3a4',plant:'#289e88',glow:'#8affdb',warm:'#ffb579'},
 caves:{top:'#202d41',mid:'#122338',bottom:'#0b1224',far:'#283b54',near:'#17273d',rock:'#29394d',rim:'#7191bb',plant:'#7b72aa',glow:'#9fc8ff',warm:'#ffb28b'},
 station:{top:'#19323b',mid:'#092531',bottom:'#03131d',far:'#183f48',near:'#122e3c',rock:'#223d46',rim:'#599698',plant:'#7aa7a2',glow:'#a0efe3',warm:'#ff9d6e'},
};
const TAU=Math.PI*2;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453123;return s-Math.floor(s);};
const mix=(a,b,t)=>a+(b-a)*t;
const rounded=(c,x,y,w,h,r=4)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();}
function line(c,points,color,width=1){c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function poly(c,points,fill){c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);c.closePath();c.fillStyle=fill;c.fill();}
function glow(c,x,y,r,color,a=1){c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(c,x,y,r,r,g);c.globalAlpha=1;}
function kelp(c,x,y,h,phase,t,theme,thin=false){
 const bend=Math.sin(t*.9+phase)*h*.19;
 c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-h*.23,y-h*.21,x+bend*.24,y-h*.58,x+bend,y-h);
 c.lineWidth=thin?1.1:Math.max(1.4,h*.033);c.strokeStyle=theme.plant;c.stroke();
 for(let i=1;i<=5;i++){const f=i/5,px=x+f*f*bend-h*.05*Math.sin(f*Math.PI),py=y-h*f,left=i%2?-1:1,s=h*(.18-f*.065);c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+left*s*.55,py-s*.8,px+left*s,py-s*.57);c.quadraticCurveTo(px+left*s*.55,py+.1*s,px,py);c.fillStyle=i%2?theme.plant:theme.rim;c.globalAlpha=.49;c.fill();c.globalAlpha=1;}
 oval(c,x+bend,y-h,thin?1.5:2.5,thin?1.5:2.5,theme.glow);
}
function jellies(c,zone,theme,cam,t){
 if(zone.id==='station')return;
 for(let i=0;i<(zone.id==='reef'?25:8);i++){
  const x=260+noise(i+22)*(zone.length-370),y=125+noise(i+29)*290+Math.sin(t*.65+i)*13,r=6+noise(i+37)*19;
  if(x<cam-100||x>cam+1500)continue;
  glow(c,x,y,r*3,theme.glow,.14);
  c.beginPath();c.ellipse(x,y,r,r*.62,0,Math.PI,TAU);c.quadraticCurveTo(x+r*.36,y+r*.29,x,y+r*.09);c.quadraticCurveTo(x-r*.44,y+r*.29,x-r,y);c.fillStyle=theme.glow;c.globalAlpha=.22;c.fill();c.globalAlpha=.53;c.strokeStyle=theme.glow;c.lineWidth=.8;c.stroke();
  for(let j=-2;j<=2;j++){const sx=x+j*r*.37; c.beginPath();c.moveTo(sx,y+1); c.bezierCurveTo(sx+3*Math.sin(t+j),y+r*.5,sx-5*Math.cos(t*1.2+j),y+r*.9,sx+3*Math.sin(t+j),y+r*(1.16+.09*j));c.stroke();}
  c.globalAlpha=1;
 }
}
function reefFish(c,zone,theme,cam,t){
 for(let group=0;group<8;group++){
  const bx=215+group*(zone.length-270)/7;
  if(bx<cam-115||bx>cam+1500)continue;
  const y=mix(heightAt(zone.ceiling,bx),heightAt(zone.floor,bx),.34+noise(group*2)*.42),dir=group%2?1:-1;
  for(let i=0;i<13;i++){
   const x=bx+Math.sin(t*.37+group)*57+noise(i+group*15)*100-50,y0=y+noise(i+group*21)*49-23+Math.sin(t*1.43+i)*4,sz=2+noise(i+.6)*4;
   c.globalAlpha=.25+.34*noise(i+group);
   poly(c,[[x+sz*dir,y0],[x,y0-sz*.53],[x-sz*.7*dir,y0],[x-sz*1.35*dir,y0-sz*.48],[x-sz*1.26*dir,y0+sz*.55],[x-sz*.7*dir,y0],[x,y0+sz*.52]],theme.glow);
  }c.globalAlpha=1;
 }
}
function terrain(c,pts,lower,zone,theme){
 const y=lower?690:-210,gr=c.createLinearGradient(0,lower?305:35,0,lower?668:205);
 gr.addColorStop(0,lower?theme.rock:'#071825');gr.addColorStop(1,lower?'#020c16':theme.rock);
 poly(c,[...pts,[zone.length+50,y],[-40,y]],gr);
 c.save();c.clip();
 for(let i=0;i<130;i++){
  const x=noise(i+1.918)*zone.length, y0=heightAt(pts,x)+(lower?1:-1)*(5+noise(i+.7)*100),w=17+noise(i+.33)*138,h=6+noise(i+.63)*52;
  c.globalAlpha=.13+noise(i+7.9)*.26;poly(c,[[x-w*.19,y0],[x+w*.33,y0-h],[x+w*.91,y0+h*.16],[x+w*.35,y0+h]],i%2?theme.rim:'#041621');
 }c.restore();
 c.globalAlpha=.54;line(c,pts,theme.rim,2.1);c.globalAlpha=.42;
 line(c,pts.map(([x,h])=>[x,h+(lower?6:-6)]),theme.rim,.75);c.globalAlpha=1;
}
function arch(c,x,y,flip,theme,t){
 c.save();c.translate(x,y);c.scale(flip,1);
 const g=c.createLinearGradient(0,-78,0,53);g.addColorStop(0,'#476773');g.addColorStop(.27,'#213f4d');g.addColorStop(1,'#101f30');
 poly(c,[[-62,-35],[-42,-73],[58,-73],[85,-48],[85,46],[72,65],[-61,65],[-78,47]],g);
 line(c,[[-62,-35],[-42,-73],[58,-73],[85,-48],[85,46],[72,65],[-61,65]],theme.rim,2);
 c.fillStyle='#122432';c.fillRect(-41,-38,100,67);c.strokeStyle='#466474';c.strokeRect(-41,-38,100,67);
 for(let i=0;i<4;i++){c.fillStyle='#3c6070';c.fillRect(-35+i*23,-31,13,28); c.fillStyle=i%2?'#6ed1bd':'#294b5d';c.fillRect(-32+i*23,-28,7,17);}
 line(c,[[58,11],[81,11],[109,-4],[132,-4]],'#67938f',2);line(c,[[62,25],[86,25],[109,8],[132,8]],'#37586c',3);
 glow(c,-38,-57,28,theme.warm,.32+Math.sin(t*1.15)*.1);oval(c,-38,-57,3,3,theme.warm);
 c.fillStyle='#9cbac3';c.font='700 13px monospace';c.scale(flip,1);c.fillText('D O C K',-28,48);c.restore();
}
function coral(c,x,y,h,p,t,theme){
 c.save();c.translate(x,y);c.lineCap='round';
 for(let k=-3;k<=3;k++){
  const top=-h*(.5+noise(p+k)*.52),tip=k*h*.13+Math.sin(t*.9+p+k)*2;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(k*h*.08,top*.43,tip,top);c.lineWidth=h*.046;c.strokeStyle=k%2?theme.plant:theme.rim;c.stroke();
  const yy=top*.67,xx=tip*.66;
  line(c,[[xx,yy],[xx+k*h*.045,yy-h*.2]],theme.plant,Math.max(.8,h*.028));oval(c,tip,top,1.7,1.7,theme.glow);
 }
 c.restore();
}
function station(c,zone,theme,t){
 c.save();
 c.strokeStyle='#32535d';c.lineWidth=7;
 for(let i=0;i<5;i++){
  const x=855+317*i;
  c.strokeRect(x,141,223,341);
  for(let j=0;j<7;j++){c.fillStyle=j%2?'#19333f':'#203b45';c.fillRect(x+7+j*32,146,28,320);}
  for(let j=0;j<3;j++){
   c.fillStyle='#0a2331';rounded(c,x+18+j*65,161,51,78,4);c.fill();c.strokeStyle='#365868';c.lineWidth=2;c.stroke();
   c.fillStyle='#27505a';c.fillRect(x+25+j*65,168,36,24);line(c,[[x+25+j*65,203],[x+61+j*65,203]],'#4b6871',1);
  }
  for(let j=0;j<4;j++){line(c,[[x-42,447+j*6],[x+252,447+j*6]],j===0?'#4e6771':'#182b36',3);}
  c.strokeStyle='#3b5158';c.lineWidth=4; c.strokeRect(x+3,132,218,16);
  const sign=['07 · AUX','06 · LAB','05 · LOCK','04 · RELAY','01 · CORE'][i];
  c.font='700 12px monospace';c.fillStyle='#83a5ad';c.fillText(sign,x+17,268);
  for(let n=0;n<4;n++){const light=(Math.floor(t*2+i*7+n)%7)!==0;oval(c,x+17+n*10,284,2,2,light?theme.warm:'#392e2b');}
 }
 c.restore();
}
function currents(c,zone,t,theme,cam){
 for(const f of zone.flows){
  if(f.x+f.rx<cam-50||f.x-f.rx>cam+1500)continue;
  const angle=Math.atan2(f.vy,f.vx);
  c.save();c.translate(f.x,f.y);c.rotate(angle);
  for(let j=0;j<29;j++){
   const y=(noise(j+f.x)*2-1)*f.ry*.8,span=f.rx*Math.sqrt(Math.max(0,1-(y/f.ry)**2))*.75,x=((((t*(55+noise(j)*28)+noise(j*2.17)*200)%(span*2))+span*2)%(span*2))-span;
   c.globalAlpha=Math.max(.06,(1-Math.abs(x/span))*.28);line(c,[[x-15,y+3],[x,y],[x+16,y]],theme.glow,1.1);
  }
  c.restore();
 }
}
function sub(c,s,t,theme,cam,vw,vh){
 const x=s.x,y=s.y,dir=s.facing,bob=Math.sin(t*3.4)*1.4;
 c.save();c.translate(x,y+bob);c.scale(dir,1);c.rotate(clamp(s.vy/760,-.28,.28)*dir);
 // Soft headlamp catches sediment in an expanding cone.
 c.save();const beam=c.createLinearGradient(21,0,263,0);beam.addColorStop(0,'#b9fff5aa');beam.addColorStop(.22,'#a0ffda3a');beam.addColorStop(1,'transparent');
 c.globalCompositeOperation='screen';c.beginPath();c.moveTo(27,-6);c.quadraticCurveTo(140,-27,270,-80);c.lineTo(270,74);c.quadraticCurveTo(108,24,27,3);c.closePath();c.fillStyle=beam;c.fill();c.restore();
 for(let i=0;i<6;i++){const p=(t*(s.departed?1.1:.65)+i/6)%1; c.globalAlpha=(1-p)*.7; c.strokeStyle=theme.glow;c.lineWidth=.7;c.beginPath();c.arc(-29-p*(s.departed?49:18),8-p*27+Math.sin(p*7+i)*4,1.1+p*3.4,0,TAU);c.stroke();}c.globalAlpha=1;
 const shell=c.createLinearGradient(0,-14,0,18);shell.addColorStop(0,'#fef3ce');shell.addColorStop(.26,'#d6e2d0');shell.addColorStop(.49,'#b3bcac');shell.addColorStop(.51,'#e58e5f');shell.addColorStop(.75,'#b85549');shell.addColorStop(1,'#663c44');
 oval(c,-31,5,7,9,'#132e39');line(c,[[-34,1],[-34,10]],'#79b8c3',2);
 poly(c,[[-17,-8],[-12,-21],[2,-21],[8,-10]],'#778e91');line(c,[[-12,-21],[2,-21],[8,-10]],'#e6d4aa',1.2);
 line(c,[[-6,-22],[-6,-29],[-2,-31],[3,-31]],'#c5d6cb',1.5);
 oval(c,0,2,32,13,shell);line(c,[[-27,-5],[-20,-9],[10,-10],[26,-6]],'#fcf7e5',1.1);
 line(c,[[-22,14],[-24,20],[22,20],[28,14]],'#6b908e',2.3);
 oval(c,12,-1,11,9,'#264758');oval(c,13,-2,8,6.7,'#6eb9bb');oval(c,14,-3,5,4.9,'#90e7db');oval(c,16,-5,2.8,1.2,'#dcfff4');oval(c,-8,1,4,5,'#36545c');
 oval(c,28,-2,3,2.8,'#e1ffee');glow(c,29,-3,18,'#c3fff7',.6);
 c.restore();
}
function surveyNodes(c,s,theme,t,cam,ww){
 for(const p of s.zone.sites){
  if(p.x<cam-70||p.x>cam+ww+70)continue;
  const seen=s.scanned.includes(p.id)||p.kind==='air',taken=s.collected.includes(p.id),o=p.kind==='air'?'#8cddff':p.kind==='archive'?'#c3d3ff':theme.warm;
  c.save();c.translate(p.x,p.y);
  if(seen&&!taken){
   glow(c,0,0,46,o,.32+.12*Math.sin(t*3));c.globalAlpha=.43;c.strokeStyle=o;c.lineWidth=.7;
   c.beginPath();c.arc(0,0,24+Math.sin(t*3)*2,0,TAU);c.stroke();c.globalAlpha=1;
  }
  const dark=seen?'#233e47':'#13313d';if(p.kind==='air'){
   c.fillStyle=dark;rounded(c,-8,-14,16,28,5);c.fill();c.strokeStyle=seen?o:'#355767';c.lineWidth=1.5;c.stroke();line(c,[[-5,3],[5,3]],seen?o:'#355767',2);line(c,[[0,-2],[0,8]],seen?o:'#355767',2);
  }else{
   poly(c,[[-12,-9],[0,-18],[13,-8],[13,8],[0,17],[-12,8]],dark);
   line(c,[[-12,-9],[0,-18],[13,-8],[13,8],[0,17],[-12,8],[-12,-9]],seen?o:'#284c57',1.45);
   if(!taken){oval(c,0,0,p.kind==='core'?5:3,p.kind==='core'?6:3,seen?o:'#49717a');}
  }
  if(seen&&!taken){
   c.fillStyle='#e6f8f7';c.font='700 10px system-ui,sans-serif';c.textAlign='center';c.fillText(p.name,0,-34);
  }
  if(taken){line(c,[[-5,-1],[-1,4],[6,-5]],'#8ce0ce',1.6);}
  c.restore();
 }
}
export function render(c,s,view,{reduced=false,browse=false,dt=1/60,now=0}={}){
 const width=view.w,height=view.h,dpr=view.dpr,w=c.canvas.width,h=c.canvas.height;
 if(!w||!h||!width||!height)return;
 const scale=clamp(width/950,.62,1.45),uw=width/scale,uh=height/scale,z=s.zone,theme=themes[z.tone],t=reduced?0:now*.001;
 const x=browse?Math.min(z.length-uw*.48,520):s.x;
 const targetX=clamp(x-uw*(browse?.31:.43),0,Math.max(0,z.length-uw+20));
 const targetY=uh>545?(545-uh)*.5:clamp((browse?273:s.y)-uh*.54,14,556-uh);
 if(view.zone!==z.id||view.browse!==browse){view.x=targetX;view.y=targetY;}
 view.zone=z.id;view.browse=browse;
 view.x=mix(view.x??targetX,targetX,1-Math.exp(-dt*5.4));view.y=mix(view.y??targetY,targetY,1-Math.exp(-dt*5.4));
 const cam=view.x,cy=view.y;
 c.setTransform(dpr,0,0,dpr,0,0);const bg=c.createLinearGradient(0,0,0,height);bg.addColorStop(0,theme.top);bg.addColorStop(.48,theme.mid);bg.addColorStop(1,theme.bottom);c.fillStyle=bg;c.fillRect(0,0,width,height);
 c.save();c.scale(scale,scale);c.translate(0,-cy*.17);
 glow(c,uw*.45,86,495,theme.rim,.18);
 for(let i=0;i<8;i++){const x=(i*193-cam*.08+Math.sin(t*.3+i)*12)%1660; c.globalAlpha=.105;poly(c,[[x-12,-10],[x+49,-10],[x+266,540],[x+183,540]],theme.rim);}c.globalAlpha=1;
 for(let layer=0;layer<3;layer++){
  const lag=.12+layer*.2,yy=370+layer*37,pts=[[-80,640]];
  for(let i=-2;i<19;i++){const offset=cam*lag,ox=i*128-(offset%128),ix=Math.floor(offset/128)+i;pts.push([ox,yy-24-noise(ix+layer*2.1)*(106+layer*20)]);}
  pts.push([2100,680]);c.globalAlpha=.42+layer*.12;poly(c,pts,layer===0?theme.far:theme.near);
 }
 c.globalAlpha=1;c.restore();
 c.save();c.scale(scale,scale);c.translate(-cam,-cy);
 if(z.id==='station')station(c,z,theme,t);
 else {reefFish(c,z,theme,cam,t);jellies(c,z,theme,cam,t);}
 currents(c,z,t,theme,cam);
 // Broad dark silhouette + narrow phosphor edge, from the actual collision geometry.
 terrain(c,z.ceiling,false,z,theme);terrain(c,z.floor,true,z,theme);
 for(const p of z.islands){
  const center=p.reduce((n,[,y])=>n+y,0)/p.length,gr=c.createLinearGradient(0,center-42,0,center+43);
  gr.addColorStop(0,theme.rock);gr.addColorStop(1,'#0b202e');poly(c,p,gr);c.globalAlpha=.45;line(c,[...p,p[0]],theme.rim,1.7);c.globalAlpha=1;
 }
 for(let i=0;i<Math.ceil(z.length/22);i++){
  const x=150+i*22+noise(i+.167)*13;if(x>cam+uw+120||x<cam-120||x>z.length-30)continue;
  const y=heightAt(z.floor,x),h0=(z.id==='reef'?34:15)+noise(i+.851)*(z.id==='reef'?54:46),seed=noise(i+.142);
  if(seed>.74)kelp(c,x,y+2,h0,i,t,theme,z.id!=='reef');
  else if(seed>.42)coral(c,x,y+2,h0*.55,i,t,theme);
  else {
   c.globalAlpha=.8;oval(c,x,y-4,5+seed*14,3+seed*8,theme.rock);oval(c,x+3,y-7,3+seed*9,1.3,theme.rim);c.globalAlpha=1;
  }
  if(seed>.77){glow(c,x,y-8,42,theme.glow,.21);oval(c,x-5,y-8,2.2,2.2,theme.glow);oval(c,x+5,y-5,1.6,1.6,theme.glow);}
  if(i%4===0){const top=heightAt(z.ceiling,x);poly(c,[[x-9,top-1],[x+13,top-3],[x+4,top+16+seed*39]],theme.rock);}
 }
 arch(c,77,z.start.y,-1,theme,t);
 if(z.gate){
  const x=z.gate,upper=heightAt(z.ceiling,x),lower=heightAt(z.floor,x);
  c.fillStyle='#39565d';c.fillRect(x-8,upper,17,31);
  c.fillStyle='#213847';c.fillRect(x-9,upper+17,18,s.powered?62:lower-upper-17);
  c.strokeStyle=s.powered?'#719ba0':'#a56559';c.lineWidth=2;c.strokeRect(x-9,upper+17,18,s.powered?62:lower-upper-17);
  oval(c,x,upper+28,3,3,s.powered?theme.glow:theme.warm);
 }
 for(let i=0;i<108;i++){
  const x=cam+(((noise(i+.35)*1860+t*(4+noise(i+6)*7)-cam*.53)%1860+1860)%1860)-190,y=(noise(i+107)*591+Math.sin(t*.65+i)*7)%591;
  if(x>cam+uw+30)continue;c.globalAlpha=.13+noise(i+.127)*.37;oval(c,x,y,.55+noise(i+5)*1.3,.55+noise(i+5)*1.3,theme.glow);
 }
 c.globalAlpha=1;surveyNodes(c,s,theme,t,cam,uw);
 for(const p of s.pulses){
  const age=s.time-p.at,rad=Math.max(1,p.range*Math.min(1,age/1.04)),a=Math.max(0,1-(age/1.42));
  c.globalAlpha=a*.75;c.strokeStyle=theme.glow;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,rad,0,TAU);c.stroke();c.globalAlpha=a*.18;c.lineWidth=11;c.stroke();c.globalAlpha=1;
 }
 if(browse){
  const ship={...s,x:cam+uw*.55,y:clamp(cy+uh*.52,heightAt(z.ceiling,cam+uw*.55)+26,heightAt(z.floor,cam+uw*.55)-30)};
  sub(c,ship,t,theme,cam,uw,uh);
 }else sub(c,s,t,theme,cam,uw,uh);
 if(z.id==='station'&&s.escape!==null&&s.escape>0){
  c.globalAlpha=.05+Math.max(0,Math.sin(t*6.1))*.13;c.fillStyle='#f4635d';c.fillRect(cam,cy,uw,uh);c.globalAlpha=1;
 }
 c.restore();
 const vignette=c.createRadialGradient(width*.52,height*.56,Math.min(width,height)*.23,width*.5,height*.5,Math.max(width,height)*.66);
 vignette.addColorStop(0,'transparent');vignette.addColorStop(.77,'#020a183a');vignette.addColorStop(1,'#020812b8');c.fillStyle=vignette;c.fillRect(0,0,width,height);
}
