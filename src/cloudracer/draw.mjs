import {bend,rise,pad} from './engine.mjs';
const W=960,H=520, horizon=172;
const poly=(ctx,color,pts)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()};
const oval=(ctx,color,x,y,w,h)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()};
const rnd=n=>{const a=Math.sin(n*103.23+3.16)*31758.52;return a-Math.floor(a)};
export function draw(ctx,s,at){
 const c=s.course,z=s.z, t=at/1000;
 ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
 const sky=ctx.createLinearGradient(0,0,0,H);
 sky.addColorStop(0,c.sky[0]);sky.addColorStop(.63,c.sky[1]);sky.addColorStop(1,'#e6c1c4');
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 if(c.id!=='sun')for(let i=0;i<75;i++){let x=rnd(i)*W,y=rnd(i+78)*horizon;oval(ctx,'rgba(232,222,255,.6)',x,y,.6+rnd(i+15),.6+rnd(i+15))}
 const sun=c.id==='sun'?'#ffdeb6':'#e3c4ff';
 oval(ctx,sun,755,105,c.id==='sun'?41:24,c.id==='sun'?41:24);
 if(c.id==='sun')for(let j=0;j<5;j++){ctx.fillStyle=c.sky[1];ctx.fillRect(712,108+j*8,88,1+j*.68)}
 for(let layer=0;layer<3;layer++){
  let color=['#7e77aa','#655b95',c.rock][layer];
  const stride=115-layer*12,off=(z*(.022+layer*.039))%stride;
  for(let k=-1;k<11;k++){
   const i=k+Math.floor(z*(.022+layer*.039)/stride),x=k*stride-off,y=horizon+19+layer*46,peak=26+rnd(i+layer*71)*(55+layer*16);
   poly(ctx,color,[[x-46,y+13],[x-15,y-peak*.35],[x+5,y-peak],[x+29,y-peak*.67],[x+76,y+19],[x+99,y+24],[x+26,y+63]]);
   if(layer===2)poly(ctx,'rgba(38,23,76,.36)',[[x+5,y-peak],[x+16,y-peak*.25],[x+76,y+19],[x+26,y+63],[x+22,y+22]]);
  }
 }
 for(let i=0;i<13;i++){const x=((rnd(i+95)*1100-z*(.055+rnd(i+9)*.051))%1100+1100)%1100-60;oval(ctx,'rgba(244,225,244,.22)',x,193+rnd(i+60)*178,45+rnd(i+23)*92,4+rnd(i+39)*8)}
 function p(d,l){
  const scale=112/(d+112),curve=(bend(c,z+d)-bend(c,z))*d*.72;
  return [W*.5+(l*372-s.x*265+curve)*scale,horizon+(318-(rise(c,z+d)-rise(c,z))*2.3)*scale];
 }
 function ribbon(color,d0,d1,a,b){poly(ctx,color,[p(d0,a),p(d0,b),p(d1,b),p(d1,a)])}
 const width=c.width, segment=34;
 for(let k=42;k>=0;k--){
  const d0=Math.max(0,k*segment-z%segment), d1=(k+1)*segment-z%segment;
  if(d1<=0)continue;
  const i=Math.floor(z/segment)+k,shade=Math.floor(i/2)%2;
  ribbon(shade?'#67507c':'#4e4065',d0,d1,-width-.13,width+.13);
  ribbon(shade?'#302f53':'#353657',d0,d1,-width,width);
  for(const side of [-1,1]){
   ribbon(shade?'#dc996d':'#806586',d0,d1,side*width,side*(width+.085));
   if(i%4===0)ribbon('#94d4e1',d0,Math.min(d1,d0+8),side*(width-.04),side*(width-.055));
  }
  if(i%3===0)ribbon('#797994',d0,Math.min(d1,d0+17),-.012,.012);
 }
 const end=c.length-z;
 if(end>0&&end<1400)for(let row=0;row<2;row++)for(let i=0;i<12;i++)ribbon((i+row)%2?'#29243a':'#fdf1f0',end+row*8,end+row*8+8,-width+i*width/6,-width+(i+1)*width/6);
 for(let i=c.gates.length-1;i>=s.gate;i--){
  let d=c.gates[i]*c.length-z;if(d<0||d>1400)continue;
  const x=pad(i);
  for(let j=0;j<3;j++)ribbon(j===1?'#f8ec9a':'#5ae8f3',Math.max(0,d+j*6-13),d+j*6+1,x-.29,x+.29);
  for(const k of [-1,1]){
   const pt=p(d,x+k*.31),r=112/(d+112);ctx.strokeStyle='#98f8ff';ctx.lineWidth=Math.max(1,3*r);
   ctx.beginPath();ctx.moveTo(...pt);ctx.lineTo(pt[0],pt[1]-51*r);ctx.stroke();
   oval(ctx,'#ddfff3',pt[0],pt[1]-51*r,4*r,4*r);
  }
 }
 if(s.v>115)for(let i=0;i<32;i++){
  const f=(rnd(i+67)+t*(s.boost?1.44:.56))%1,r=38+f*f*530,ang=rnd(i+3)*Math.PI*2;
  const px=480+Math.cos(ang)*r,py=278+Math.sin(ang)*r*.68;
  ctx.lineWidth=s.boost?2:1;ctx.strokeStyle=s.boost?'rgba(137,246,255,.55)':'rgba(236,229,255,.23)';
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(ang)*(3+f*26),py+Math.sin(ang)*(3+f*18));ctx.stroke();
 }
 ctx.save();ctx.translate(480+s.x*44,425+Math.sin(t*9)*2.4);ctx.rotate(s.vx*.085);
 oval(ctx,'rgba(9,10,34,.57)',0,46,71,13);
 const plume=17+s.v*.1+(s.boost?30:0);
 for(const x of [-29,29]){
  const g=ctx.createLinearGradient(0,24,0,24+plume);
  g.addColorStop(0,s.boost?'#f4feff':'#ffd6a2');g.addColorStop(.29,s.boost?'#49eaff':'#fd826e');g.addColorStop(1,'transparent');
  poly(ctx,g,[[x-8,22],[x+8,22],[x+3,plume+23],[x-2,plume+23]]);
 }
 poly(ctx,'#271c45', [[-74,17],[-54,-18],[-22,-11],[0,-35],[22,-11],[54,-18],[74,17],[55,34],[-55,34]]);
 poly(ctx,'#ff917c',[[-73,13],[-52,-21],[-23,-13],[-30,17],[-56,26]]);
 poly(ctx,'#ff917c',[[73,13],[52,-21],[23,-13],[30,17],[56,26]]);
 poly(ctx,'#fcd5b5',[[0,-38],[20,-12],[25,14],[13,25],[-13,25],[-25,14],[-20,-12]]);
 poly(ctx,'#7164b6',[[0,-24],[13,-9],[16,4],[8,12],[-8,12],[-16,4],[-13,-9]]);
 poly(ctx,'#bce9fe',[[0,-21],[10,-9],[14,2],[1,-4],[-13,2],[-10,-9]]);
 for(const x of [-50,50])oval(ctx,'#ffe5aa',x,15,7,3);
 ctx.restore();
 if(s.flash>0){ctx.strokeStyle='rgba(96,250,239,'+s.flash+')';ctx.lineWidth=12;ctx.strokeRect(0,0,W,H)}
}
