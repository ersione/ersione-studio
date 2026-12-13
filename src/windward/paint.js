const PI=Math.PI,TAU=2*PI
const palettes=[
 {sky:['#192947','#56648c','#b98fa9','#ffc9a2','#fae9c2'],mist:'#ffe0c5',lit:'#fff1cf',rock:['#24435e','#466889','#7293a3'],turf:'#8ae4ca',water:'#93e8e6'},
 {sky:['#271e38','#6e4e69','#b87476','#e8a37a','#ffd99c'],mist:'#ffcf9d',lit:'#ffeecb',rock:['#4a334f','#764761','#9a6274'],turf:'#ffbd7b',water:'#ffeab6'},
 {sky:['#0c102b','#252147','#49376a','#665a89','#a2ccbf'],mist:'#afe9dc',lit:'#e8ffef',rock:['#1c264b','#3e3f68','#575b89'],turf:'#92ffda',water:'#9df7d8'},
]
const rnd=i=>{const x=Math.sin(i*47.1821+1.3)*21424.316;return x-Math.floor(x)}
const mod=(x,m)=>(x%m+m)%m
function trace(g,pts){g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])}
function poly(g,pts,color,edge,w=1){trace(g,pts);g.closePath();g.fillStyle=color;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}}
function line(g,pts,color,w=1){trace(g,pts);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function disc(g,x,y,r,color){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()}
function ring(g,x,y,rx,ry,a,c,w){g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function glow(g,x,y,r,a,b){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);disc(g,x,y,r,q)}
function cloud(g,x,y,w,h,p,i,a){
 g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha=a
 g.beginPath();g.moveTo(-1,.29)
 for(let k=0;k<14;k++){const dx=-1+2*k/13,d=Math.sin(k/13*PI)*(.19+.35*rnd(i+k));g.quadraticCurveTo(dx-.05,-d-.2,dx+.07,.11-d)}
 g.bezierCurveTo(1.23,.39,.61,.53,0,.54);g.bezierCurveTo(-.54,.53,-.85,.49,-1,.29)
 const q=g.createLinearGradient(0,-.38,0,.54);q.addColorStop(0,p.mist+'dd');q.addColorStop(.57,p.mist+'53');q.addColorStop(1,p.mist+'00')
 g.fillStyle=q;g.fill();g.restore()
}
function tower(g,x,y,s,p,t,k){
 g.save();g.translate(x,y);g.scale(s,s)
 if(k===2){
  line(g,[0,0,0,-40],p.turf,1.65)
  for(let j=0;j<3;j++)ring(g,0,-35,7+j*4,3+j*2,j*.04-.06,p.water+'a9',1)
  glow(g,0,-35,19,p.water+'8b',p.water+'00');disc(g,0,-35,3,p.lit)
 }else{
  poly(g,[-11,0,-7,-36,-12,-43,-12,-55,12,-55,12,-43,7,-36,11,0],p.rock[0],p.turf,.71)
  poly(g,[0,0,0,-36,7,-43,9,0],p.rock[1])
  poly(g,[-16,-55,0,-72,16,-55,12,-52,-12,-52],p.rock[0],p.lit,.88)
  poly(g,[-8,-52,8,-52,8,-43,-8,-43],p.lit)
  glow(g,0,-47,19,'#ffdf9fb8','#ffdf9f00')
  for(let j=0;j<3;j++)line(g,k===1?[-10,-10-j*8,10,-10-j*8]:[1,-10-j*8,4,-10-j*8],p.lit,1)
 }
 g.restore()
}
function island(g,x,y,s,p,t,k,a=1){
 g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=a
 poly(g,[-143,0,-107,-17,-60,-24,-30,-18,16,-37,52,-27,94,-22,136,-6,165,9,129,33,92,47,56,74,18,85,-9,122,-40,101,-76,64,-113,38],p.rock[0],p.rock[2],1.18)
 poly(g,[-136,4,-47,-5,-14,-8,-40,101,-76,64,-85,47,-113,38],p.rock[1])
 poly(g,[-12,-8,54,-11,47,52,-9,122,-40,101],p.rock[2])
 poly(g,[134,-1,165,9,129,33,92,47,56,74,70,30],p.rock[1])
 poly(g,[38,18,84,9,74,29,56,74,18,85],p.rock[0]+'ad')
 const q=g.createLinearGradient(0,-37,0,29);q.addColorStop(0,p.turf);q.addColorStop(1,p.rock[2])
 poly(g,[-143,0,-107,-17,-60,-24,-30,-18,16,-37,52,-27,94,-22,136,-6,165,9,127,15,72,13,23,28,-21,19,-69,17,-105,7],q,p.turf,.81)
 line(g,[-86,-8,-56,-11,-20,-5,0,-2,24,-4,60,4,51,11,25,16,22,22],p.lit+'a8',1.7)
 for(let i=0;i<22;i++){
  const xx=(rnd(i*2+14)-.49)*236,yy=-7+rnd(i*2+15)*16,h=3+rnd(i+29)*11
  if(!k)line(g,[xx,yy,xx,yy-h],p.rock[0],.9)
  poly(g,[xx-2.8,yy-h*.24,xx,yy-h-2,xx+3.1,yy-h*.26],k?p.turf+'b1':p.rock[1])
 }
 tower(g,53,-21,1.17,p,t,k);tower(g,13,-26,.59,p,t,k===0?1:k)
 if(!k){
  g.save();g.translate(-41,-15)
  poly(g,[-6,0,-4,-28,4,-28,6,0],p.rock[0],p.lit,.7)
  poly(g,[-9,-26,0,-40,9,-26],p.rock[0],p.lit,.88)
  g.translate(0,-28);g.rotate(t*.62+.54)
  for(let j=0;j<4;j++){g.rotate(TAU/4);poly(g,[0,0,-3,-22,2,-28,8,-22,4,-2],p.lit+'cf',p.rock[1],.65)}
  g.restore()
  for(let i=0;i<3;i++){const xx=-72+i*12,yy=-1+i%2*4;poly(g,[xx-4,yy,xx-4,yy-8,xx,yy-12,xx+5,yy-7,xx+5,yy],p.rock[1],p.lit+'bb',.85)}
 }else tower(g,-37,-16,.76,p,t,k)
 const f=g.createLinearGradient(0,15,0,130);f.addColorStop(0,p.lit+'c9');f.addColorStop(.3,p.water+'91');f.addColorStop(1,p.water+'00')
 poly(g,[-58,13,-37,17,-36,67,-42,105,-56,129,-53,68],f)
 for(let i=0;i<10;i++){const yy=17+mod(t*48+i*14,101);line(g,[-52+i%5*3,yy,-52+i%5*3,yy+8],p.lit+'78',.7)}
 g.restore()
}
function sky(g,w,h,t,ch,preview,reduced){
 const p=palettes[ch],bg=g.createLinearGradient(0,0,0,h)
 p.sky.forEach((c,i)=>bg.addColorStop([0,.35,.62,.82,1][i],c));g.fillStyle=bg;g.fillRect(0,0,w,h)
 for(let i=0;i<(ch===2?140:52);i++){
  const x=mod(rnd(i+78)*w-t*(.65+i%3*.47),w),y=h*.48*rnd(i+722)
  g.globalAlpha=(ch===2?.83:.42)*(i%4===0?.65+.35*Math.sin(t+i):.68);disc(g,x,y,i%19===0?1.6:i%3===0?1:.57,p.lit)
  if(i%19===0)line(g,[x-3,y,x+3,y],p.lit,.55)
 }
 g.globalAlpha=1
 if(ch===2)for(let k=0;k<4;k++){
  const top=h*(.055+k*.038),curve=x=>top+Math.sin(t*.23+x*.008+k*.18)*29+Math.cos(x*.021-t*.34)*15
  g.beginPath();g.moveTo(-18,curve(-18));for(let x=-18;x<w+26;x+=15)g.lineTo(x,curve(x))
  for(let x=w+26;x>=-18;x-=15)g.lineTo(x,curve(x)+63)
  const q=g.createLinearGradient(0,top-39,0,top+79);q.addColorStop(0,'#aaffff00');q.addColorStop(.60,k%2?'#a995ff38':'#83f6cc4d');q.addColorStop(1,'#aaffff00')
  g.fillStyle=q;g.fill()
 }
 const x=w*(preview?.73:.79),y=h*(preview?.37:.41),r=Math.min(w,h)*(preview?.135:.085)
 glow(g,x,y,r*4,ch===2?'#c1f9cf3f':'#ffdf9d88','#ffe9c100')
 const sun=g.createLinearGradient(0,y-r,0,y+r);sun.addColorStop(0,p.lit);sun.addColorStop(1,p.mist+'a5');disc(g,x,y,r,sun)
 if(ch===2)disc(g,x+r*.42,y-r*.31,r*.93,'#302750')
 else for(let i=1;i<=8;i++){const yy=i*r*.102,d=Math.sqrt(r*r-yy*yy);line(g,[x-d,y+yy,x+d,y+yy],p.mist+'67',.8+i*.24)}
 for(let i=0;i<12;i++)cloud(g,mod(i*w*.119-t*(2.8+i%3*2.4),w+w*.44)-w*.22,h*(.22+rnd(i+66)*.55),w*(.1+rnd(i+52)*.17),h*.039,p,i*5,.47)
 for(let row=0;row<3;row++){
  const dx=w*.24,dist=t*(row+1)*(preview?3:7),shift=mod(dist,dx),seed=Math.floor(dist/dx)
  g.globalAlpha=.54+row*.14
  for(let i=-2;i<7;i++){
   const v=i+seed+row*21,tip=.31+rnd(v+119)*.37
   g.save();g.translate(i*dx-shift,h*(.65+row*.101)+29*(rnd(v+18)-.5));g.scale(dx*(.88+rnd(v+9)*.68),h*(.07+rnd(v+15)*.18))
   poly(g,[0,0,.14,-.23,tip*.62,-.29,tip,-1,tip+.11,-.45,.84,-.36,1,0,.73,.13,.32,.27],p.rock[2-row])
   poly(g,[tip,-1,tip+.11,-.45,.84,-.36,tip+.12,-.27],p.mist+'32')
   g.restore()
  }
 }
 g.globalAlpha=1
 if(preview){
  const s=Math.min(w*.00188,h*.00285)
  island(g,w*.74,h*.69+Math.sin(t*.45)*4,s,p,t,ch)
  island(g,w*.93,h*.47+Math.sin(t*.52)*3,s*.43,p,t,ch,.82)
  island(g,w*.43,h*.84+Math.sin(t*.42)*4,s*.31,p,t,ch,.78)
 }else{
  const dist=t*39,dx=w*.89,n=Math.floor(dist/dx),shift=mod(dist,dx)
  for(let i=-1;i<3;i++){const v=i+n+8;island(g,i*dx+w*.8-shift,h*(.87+v%2*.078),Math.min(w*.00108,h*.00195)*(.67+rnd(v)*.49),p,t,ch,.83)}
 }
 for(let i=0;i<9;i++)cloud(g,mod(i*(w+360)/9-t*(11+i%3*4),w+360)-180,h*(.83+rnd(i+58)*.2),w*(.14+rnd(i+23)*.13),h*.125,p,i+33,.67)
 if(!reduced)for(let i=0;i<29;i++){
  const x=mod(rnd(i+291)*w-t*(65+rnd(i+789)*80),w+40),y=rnd(i+726)*h
  line(g,[x,y,x+7+rnd(i+97)*24,y-.23],p.lit+(i%4===0?'65':'29'),i%5===0?.86:.59)
 }
}
function craft(g,x,y,s,t,rot=0,boost=false){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s)
 const q=g.createLinearGradient(0,-23,0,23);q.addColorStop(0,'#f3ffea');q.addColorStop(.48,'#beece4');q.addColorStop(1,'#588da6')
 glow(g,-25,1,boost?31:19,boost?'#d0ffeecf':'#9affda87','#55ffda00')
 poly(g,[-26,2,-31,-8,-15,-6,-9,0,-17,4],'#87d5d5','#d1fff2bb',.85)
 poly(g,[-20,1,-4,-6,18,-5,29,0,12,6,-16,6,-27,3],'#354963','#b6f3e4',1.2)
 poly(g,[-7,0,-23,-20,-3,-17,18,-3,11,1],q,'#eafff0',1.1)
 poly(g,[-5,2,11,5,-12,23,-25,13],q,'#d8ffed',1.2)
 poly(g,[-6,2,7,6,-12,23,-15,18],'#77bec1','#a2dbd0',.79)
 line(g,[-20,-17,-6,-3,15,-2],'#5b9aa7',.93)
 poly(g,[2,-5,12,-7,20,-4,16,-1,7,-1],'#fbce87','#fff1c7',.69)
 line(g,[-7,4,18,1],'#ffce89',1.18)
 disc(g,-25,2,1.7+Math.sin(t*25)*.58,'#dfffe9');disc(g,28,0,1.42,'#fff8ca')
 g.restore()
}
function rock(g,o,p){
 g.save();g.translate(o.x,o.y);g.rotate(Math.sin(o.id)*.71);g.scale(o.r,o.r)
 poly(g,[-.88,-.4,-.32,-.94,.25,-.85,.66,-.51,.95,-.11,.66,.68,.34,.92,-.16,.62,-.74,.36,-.93,.07],p.rock[0],p.turf+'a9',.019)
 poly(g,[-.88,-.4,-.32,-.94,.25,-.85,.29,-.34,-.31,-.23,-.64,-.12],p.rock[2])
 poly(g,[-.64,-.12,-.31,-.23,-.02,.12,-.16,.62,-.74,.36,-.93,.07],p.rock[1])
 poly(g,[.25,-.85,.66,-.51,.95,-.11,.61,.13,.29,-.34],p.rock[1])
 poly(g,[-.31,-.23,.29,-.34,.61,.13,.34,.92,-.02,.12],p.rock[2])
 for(let i=0;i<5;i++){const x=-.56+rnd(i+o.id*4)*.72,y=-.43+rnd(i+o.id)*.78;line(g,[x,y,x+.13,y+.07,x+.18,y+.06],p.turf+'96',.014)}
 g.restore()
}
function shard(g,o,t){
 const x=o.x,y=o.y+Math.sin(t*3+o.id)*3,r=(.4+Math.abs(Math.cos(t*3+o.id*.43))*.6)*10
 glow(g,x,y,27,'#ffe294a4','#ffe29400')
 poly(g,[x,y-12,x+r,y-2,x,y+11,x-r,y-2],'#ffde94','#fff3c7',1)
 poly(g,[x,y-12,x,y+11,x-r,y-2],'#fff0bb')
 line(g,[x-r-4,y-2,x+r+4,y-2],'#fff6d5a6',.85)
}
function current(g,o,t,p){
 glow(g,o.x,o.y,o.r*1.13,p.water+'40',p.water+'00')
 g.save();g.translate(o.x,o.y)
 for(let i=0;i<9;i++){
  const x=mod(i*31-t*83+95,195)-98,y=(i-4)*14
  g.beginPath();g.moveTo(x-22,y);g.bezierCurveTo(x-9,y-11,x+4,y+10,x+23,y-4)
  g.strokeStyle=p.water+(i%3===0?'c4':'76');g.lineWidth=i%3===0?1.64:.83;g.stroke()
 }
 g.setLineDash([2,8]);ring(g,0,0,o.r,o.r*.81,0,p.water+'a3',.92);g.restore()
}
function enemy(g,o,t){
 g.save();g.translate(o.x,o.y);g.scale(o.r/24,o.r/24)
 if(o.type==='mine'){
  glow(g,0,0,35,'#ff817c79','#ff817c00');g.rotate(t*.74+o.id)
  for(let i=0;i<8;i++){g.rotate(TAU/8);poly(g,[-4,-9,0,-22,4,-9],'#603651','#f4a0b9',.84)}
  poly(g,[0,-14,13,-8,13,8,0,14,-13,8,-13,-8],'#683b59','#ff99a9',1.2)
  disc(g,0,0,4.4,'#ffc3a5')
 }else{
  g.rotate(-Math.cos(o.age*2+o.id)*.13)
  const skiff=o.type==='skiff'
  poly(g,[23,-6,5,-14,-5,-10,-24,0,-6,11,9,11,24,5],'#442f51','#e6a1b5',1.16)
  poly(g,[16,0,19,-21,-4,-15,-21,-1,9,-6],skiff?'#e8a981':'#a782a3','#ffd7be',1.24)
  poly(g,[13,0,18,18,-7,13,-20,1],skiff?'#bb6e79':'#835575','#fcb6af',1.13)
  glow(g,-9,1,18,'#ff807e84','#ff887c00')
  poly(g,[-16,0,-7,-3,1,0,-7,3],'#ffd0a5');disc(g,23,1,2,'#ffab94')
 }
 g.restore()
}
function guardian(g,b,t,p,ch){
 if(b.hp<=0)return
 if(b.beam>0){
  if(b.beam<.24){
   line(g,[0,b.beamY,b.x+86,b.beamY],'#f36d9c89',42)
   line(g,[0,b.beamY,b.x+86,b.beamY],'#ff9db9',12)
   line(g,[0,b.beamY,b.x+86,b.beamY],'#fff1e8',3)
  }else{
   g.save();g.setLineDash([8,8]);g.globalAlpha=.56+Math.cos(t*21)*.29
   line(g,[0,b.beamY,b.x+86,b.beamY],'#ffa2a7',2);g.restore()
  }
 }
 g.save();g.translate(b.x,b.y)
 glow(g,0,0,111,b.flash?'#fff4c9be':p.water+'50',p.water+'00')
 const t0=t*(ch===2?.58:.27),arms=ch?6:4
 ring(g,0,0,68,49,t0,p.turf+'ad',1.7);ring(g,0,0,81,58,-t0,p.turf+'67',.95)
 for(let i=0;i<arms;i++){
  g.save();g.rotate(i*TAU/arms+t0)
  poly(g,[35,-10,56,-16,79,-8,86,0,79,8,59,14,35,8],b.flash?'#ffdfba':p.rock[1],p.turf,1.12)
  poly(g,[51,-1,66,-5,80,0,64,5],p.lit+'a0');disc(g,84,0,2,p.lit);g.restore()
 }
 const hex=(r,a)=>Array.from({length:6},(_,i)=>[Math.cos(i*TAU/6+a)*r,Math.sin(i*TAU/6+a)*r]).flat()
 poly(g,hex(45,t0*.45),p.rock[0],p.rock[2],2.6);glow(g,0,0,42,p.water+'8b',p.water+'00')
 poly(g,hex(26,-t0*.24),b.flash?p.lit:p.turf,p.lit,1.25)
 poly(g,[0,-18,13,0,0,19,-13,0],p.rock[1],p.lit,1.1);poly(g,[0,-10,10,0,0,10,-10,0],p.lit)
 g.restore()
}
export function paintFlight(g,w,h,s,t,ch=0,reduced=false){
 const p=palettes[ch]
 g.save();g.clearRect(0,0,w,h);sky(g,w,h,reduced?t*.28:t,ch,!s,reduced)
 if(!s){
  const x=w*(w>699?.638:.69),y=h*.48+Math.sin(t*1.1)*5
  for(let i=0;i<23;i++){
   const q=i/23;line(g,[x-33-5*i,y+q*Math.sin(t+i*.15)*15,x-38-5*i,y+q*Math.sin(t+(i+1)*.15)*15],'rgba(184,255,228,'+(1-q)*.64+')',1.39)
  }
  craft(g,x,y,w>690?1.94:1.51,t,-.12+Math.sin(t*.8)*.055);g.restore();return
 }
 if(!reduced&&s.shake>0)g.translate(Math.sin(s.shake*250)*s.shake*14,0)
 for(const o of s.objects){
  if(o.type==='draft')current(g,o,t,p)
  else if(o.type==='shard')shard(g,o,t)
  else if(o.type==='rock'||o.type==='pillar')rock(g,o,p)
  else enemy(g,o,t)
 }
 if(s.boss)guardian(g,s.boss,t,p,ch)
 for(const q of s.hostile){
  glow(g,q.x,q.y,14,'#ff8e9fa3','#ff8e9f00')
  line(g,[q.x,q.y,q.x-q.vx*.051,q.y-q.vy*.051],'#ffb2a3c0',1.45)
  disc(g,q.x,q.y,q.r,'#ff809c');disc(g,q.x,q.y,q.r*.43,'#ffe5cf')
 }
 for(const q of s.bolts){
  glow(g,q.x,q.y,15,'#b4ffddbe','#b4ffdd00')
  line(g,[q.x-22,q.y,q.x+7,q.y],'#6bf2ded1',3.2)
  line(g,[q.x-4,q.y,q.x+9,q.y],'#ecfff2',2.1)
 }
 if(!reduced){
  for(const o of s.trails){const z=Math.max(0,1-o.age/(o.boost?.48:.31));g.globalAlpha=z*.76;line(g,[o.x-12*z,o.y,o.x+4,o.y],o.boost?'#97fff0':'#edf3cf',z*(o.boost?3.7:1.7))}
  g.globalAlpha=1
 }
 for(const o of s.impacts){
  const z=Math.max(0,1-o.age/(o.kind==='clear'?1.15:.43)),rad=5+o.age*(o.kind==='clear'?240:86)
  const color=o.kind==='damage'?'#ff99a8':o.kind==='shard'?'#ffe1a5':'#b2ffee'
  g.globalAlpha=.8*z;ring(g,o.x,o.y,rad,rad,0,color,z*2)
  if(!reduced)for(let i=0;i<7;i++){const a=i*TAU/7+o.id;disc(g,o.x+Math.cos(a)*rad*(1+rnd(i+o.id)*.29),o.y+Math.sin(a)*rad,1+z*1.8,color)}
 }
 g.globalAlpha=1
 if(s.ship.hp){
  const q=s.ship
  if(q.invulnerable>0)g.globalAlpha=.57+.43*(.5+.5*Math.cos(q.invulnerable*41))
  if(q.draft)ring(g,q.x,q.y,37,30,0,'#c7ffefc2',1.35)
  craft(g,q.x,q.y,1.1,t,q.ry,q.dashing>0)
 }
 g.restore()
}
