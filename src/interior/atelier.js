import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { obstacles } from '../house-world';
import { drawLettering } from './atelier-lettering';
import { atelierTexture, oakTexture, shadowTexture, skyTexture, textile } from './atelier-textures';

const palette={
  cream:'#eee0c8',linen:'#fff0d8',plaster:'#e5d8bd',glaze:'#b1c6bd',
  walnut:'#674633',cedar:'#94613e',oak:'#c28c5c',endgrain:'#ad7750',
  jade:'#44736d',mint:'#86aaa0',teal:'#39666c',ink:'#22373c',brass:'#bd8c52',
  russet:'#a85641',clay:'#c98970',wool:'#496d78',quilt:'#b96454',ochre:'#d9ab59'
};

// Furniture, framing and trim never move. Bake all opaque pieces into four
// color batches; textured surfaces and light fixtures retain their own materials.
function workshopGeometry(group){
  const batches=new Map(),plain=new Map(),transform=new THREE.Object3D();
  const m=(color,details={})=>new THREE.MeshStandardMaterial({color,roughness:.84,...details});
  function bake(geometry,x,y,z,finish,{rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,cast=true,receive=true,parent,lit}={}){
    if(geometry.index){
      const src=geometry;geometry=src.toNonIndexed();src.dispose();
    }
    transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz);transform.scale.set(sx,sy,sz);transform.updateMatrix();
    if(parent)transform.matrix.premultiply(parent);
    geometry.applyMatrix4(transform.matrix);
    let material=finish;
    if(typeof finish==='string'){
      const key=lit?'metal':'matte';
      if(!plain.has(key))plain.set(key,m('#ffffff',{vertexColors:true,roughness:lit?.43:.83,metalness:lit?.34:0}));
      material=plain.get(key);
      const col=new THREE.Color(palette[finish]||finish),rgb=new Float32Array(geometry.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3){rgb[i]=col.r;rgb[i+1]=col.g;rgb[i+2]=col.b;}
      geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    }
    const key=material.uuid+'|'+cast+'|'+receive;
    if(!batches.has(key))batches.set(key,{material,cast,receive,items:[]});
    batches.get(key).items.push(geometry);
  }
  function finish(){
    for(const {material,cast,receive,items} of batches.values()){
      const mesh=new THREE.Mesh(items.length===1?items[0]:mergeGeometries(items),material);
      if(items.length>1)items.forEach(g=>g.dispose());
      mesh.castShadow=cast;mesh.receiveShadow=receive;group.add(mesh);
    }
  }
  const box=(w,h,d,x,y,z,c,o)=>{bake(new THREE.BoxGeometry(w,h,d),x,y,z,c,o);};
  const round=(w,h,d,r,x,y,z,c,o)=>{bake(new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d,r*2)*.49),x,y,z,c,o);};
  const cyl=(rt,rb,h,x,y,z,c,o,segments=14)=>{bake(new THREE.CylinderGeometry(rt,rb,h,segments),x,y,z,c,o);};
  const oval=(sx,sy,sz,x,y,z,c,o={})=>{bake(new THREE.SphereGeometry(1,14,9),x,y,z,c,{sx,sy,sz,...o});};
  const ring=(r,t,x,y,z,c,o)=>{bake(new THREE.TorusGeometry(r,t,6,20),x,y,z,c,o);};
  const plane=(w,h,x,y,z,c,o)=>{bake(new THREE.PlaneGeometry(w,h),x,y,z,c,{cast:false,...o});};
  function beam(a,b,w,c,o,d=w){
    const [x,y,z]=a,[xx,yy,zz]=b,along=new THREE.Vector3(xx-x,yy-y,zz-z);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),along.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);
    return box(w,along.length(),d,(x+xx)/2,(y+yy)/2,(z+zz)/2,c,{rx:e.x,ry:e.y,rz:e.z,...o});
  }
  return {bake,m,box,round,cyl,oval,ring,plane,beam,finish};
}

function archPath(path,w,h){
  const r=w/2,y=-h/2,shoulder=h/2-r;
  path.moveTo(-r,y);path.lineTo(r,y);path.lineTo(r,shoulder);path.absarc(0,shoulder,r,0,Math.PI);path.lineTo(-r,y);
  return path;
}

function placard(texture,text,sub,colors=['#2d5357','#f9e6bc']){
  return texture(512,128,(ctx,w,h)=>{
    const [bg,fg]=colors;ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=fg;ctx.globalAlpha=.62;ctx.lineWidth=2;ctx.strokeRect(9,8,w-18,h-16);ctx.strokeRect(16,15,w-32,h-30);ctx.globalAlpha=1;
    ctx.fillStyle=fg;drawLettering(ctx,text,w/2,sub?50:64,w-88,sub?42:52);
    if(sub)drawLettering(ctx,sub,w/2,94,w-92,16);
  });
}

export function buildAtelier(scene,textures){
  const group=new THREE.Group();group.name='Sky Atelier architecture';scene.add(group);
  const {bake,m,box,round,cyl,oval,ring,plane,beam,finish}=workshopGeometry(group);
  const tex=(...args)=>{const t=atelierTexture(...args);textures.push(t);return t;};
  const register=t=>{textures.push(t);return t;};
  const face=(map,options={})=>m('#ffffff',{map,...options});
  const surface={cast:false},horizontal={cast:false,rx:-Math.PI/2};
  const grille={cast:false,lit:true};
  const grain=face(register(oakTexture()));
  const carpet=face(register(textile('rug')));
  const mat=face(register(textile('pad')));
  const coverlet=face(register(textile('blanket')));
  const contact=new THREE.MeshBasicMaterial({map:register(shadowTexture()),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,color:0xffffff});
  const skies=Array.from({length:4},(_,i)=>{
    const day=register(skyTexture(false,i)),night=register(skyTexture(true,i));
    return {day,night,material:new THREE.MeshBasicMaterial({map:day,toneMapped:false})};
  });
  const linenGlow=m('#fff2c4',{emissive:'#ffd993',emissiveIntensity:.30,roughness:.4});
  const amberGlass=m('#ffc173',{emissive:'#ffad58',emissiveIntensity:.40,roughness:.34});
  const lighting=[];
  function light(x,y,z,dayPower,nightPower,distance){
    const lamp=new THREE.PointLight(0xffbf81,dayPower,distance,2);
    lamp.position.set(x,y,z);scene.add(lamp);lighting.push([lamp,dayPower,nightPower]);
  }
  function stamp(text,sub,w,h,x,y,z,color,options){
    const placardFace=face(placard(tex,text,sub,color));
    plane(w,h,x,y,z,placardFace,options);
  }
  function shadow(x,z,w,d,y=.078){plane(w,d,x,y,z,contact,{...horizontal,receive:false});}
  function wallWindow(x,y,z,w,h,view,parent){
    const shape=archPath(new THREE.Shape(),w,h);
    const outside=archPath(new THREE.Shape(),w+.18,h+.18);
    const chink=archPath(new THREE.Path(),w-.02,h-.02);outside.holes.push(chink);
    const frame=new THREE.ExtrudeGeometry(outside,{depth:.085,bevelEnabled:true,bevelSize:.016,bevelThickness:.01,bevelSegments:1,curveSegments:16,steps:1});
    bake(frame,x,y,z,'walnut',{parent});
    const inside=new THREE.ShapeGeometry(shape,24),p=inside.attributes.position,uv=inside.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);
    bake(inside,x,y,z+.045,skies[view].material,{parent,cast:false,receive:false});
    box(.041,h-.066,.035,x,y-.035,z+.109,'cedar',{parent,cast:false});
    box(w-.07,.044,.035,x,y-h*.18,z+.109,'cedar',{parent,cast:false});
    round(w+.25,.075,.36,.032,x,y-h/2-.047,z+.14,'oak',{parent});
    box(w+.13,.025,.04,x,y-h/2-.082,z+.31,'brass',{parent,...grille});
  }
  function star(x,y,z,r,color,options={}){
    const s=new THREE.Shape();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+Math.PI/2,d=i%2?.27*r:r;const fn=i?'lineTo':'moveTo';
      s[fn](Math.cos(a)*d,Math.sin(a)*d);
    }
    s.closePath();bake(new THREE.ShapeGeometry(s),x,y,z,color,{cast:false,...options});
  }
  function sash(x,z,w,h){
    for(const bx of [x-w/2,x+w/2]){
      round(.115,h,.24,.026,bx,h/2,z,'cedar');box(.14,.17,.25,bx,.11,z,'walnut',{cast:false});
      oval(.029,.029,.014,bx,h-.15,z+.13,'brass',grille);
    }
    round(w+.22,.13,.25,.033,x,h,z,'cedar');
    for(const s of [-1,1])beam([x+s*(w/2-.03),h-.33,z],[x+s*(w/2-.31),h-.031,z],.08,'cedar',undefined,.145);
    box(w-.11,.021,.18,x,.068,z,'brass',{cast:false,lit:true});
  }
  function plant(x,y,z,s,clay='clay'){
    cyl(.19*s,.146*s,.29*s,x,y+.145*s,z,clay);
    cyl(.208*s,.208*s,.05*s,x,y+.289*s,z,clay);
    cyl(.163*s,.164*s,.012*s,x,y+.315*s,z,'#624c38',surface);
    for(let i=0;i<7;i++){
      const a=i*2.399+.86,r=(.12+(i%3)*.064)*s,e=(.60+i*.089)*s;
      const end=[x+Math.cos(a)*r,y+e,z+Math.sin(a)*r];
      beam([x,y+s*.3,z],end,.017*s,'#567254',surface);
      oval(.24*s,.026*s,.104*s,...end,i%2?'#769883':'#4a7a61',{ry:-a,rz:i%3?-.48:.43,cast:false});
    }
  }
  function books(x,y,z,colors,d=.31){
    colors.forEach((color,i)=>{
      const h=.29+i%3*.07+.022*i,w=.095+i%2*.035;
      round(w,h,d,.012,x+i*.15,y+h/2,z,color);
      box(w-.024,h-.043,d-.037,x+i*.15,y+h/2,z+.024,'#e9d4ab',{cast:false});
      box(w+.008,h,.041,x+i*.15,y+h/2,z+d*.49,color,{cast:false});
      for(const k of [-1,1])box(w*.62,.013,.008,x+i*.15,y+h*.5+k*h*.34,z+d*.51,'brass',grille);
    });
  }
  function mug(x,y,z,clay,scale=1){
    cyl(.092*scale,.072*scale,.153*scale,x,y+.075*scale,z,clay);
    cyl(.072*scale,.072*scale,.006*scale,x,y+.152*scale,z,'#594030',surface);
    ring(.051*scale,.014*scale,x+.095*scale,y+.083*scale,z,clay);
  }
  function globe(x,y,z,s){
    cyl(.16*s,.18*s,.07*s,x,y+.035*s,z,'walnut');
    cyl(.045*s,.07*s,.22*s,x,y+.155*s,z,'brass',grille);
    oval(.205*s,.205*s,.205*s,x,y+.392*s,z,'#587887');
    ring(.236*s,.012*s,x,y+.391*s,z,'brass',{...grille,ry:.44,rz:.56});
    ring(.208*s,.008*s,x,y+.392*s,z,'brass',{...grille,rx:Math.PI/2});
    ring(.208*s,.007*s,x,y+.392*s,z,'brass',{...grille,ry:Math.PI/2,rz:.33});
    oval(.028*s,.028*s,.028*s,x,y+.62*s,z,'brass',grille);
  }
  function pendant(x,z,y,ceiling,scale){
    cyl(.024,.024,ceiling-y,x,(y+ceiling)/2,z,'walnut',surface);
    cyl(.045*scale,.098*scale,.13*scale,x,y-.055*scale,z,'brass',grille);
    cyl(.097*scale,.25*scale,.23*scale,x,y-.22*scale,z,'brass',grille,18);
    cyl(.244*scale,.247*scale,.045*scale,x,y-.346*scale,z,linenGlow,surface);
    oval(.084*scale,.058*scale,.084*scale,x,y-.37*scale,z,amberGlass,surface);
  }
  // A thick, stepped display base, teak flooring, and inset ceramic kitchen tile.
  round(14.16,.29,10.16,.12,0,-.30,0,'walnut');
  round(14.23,.13,10.24,.062,0,-.175,0,'endgrain');
  round(14.13,.08,10.13,.037,0,-.075,0,'brass',{lit:true});
  round(14.11,.12,10.12,.056,0,-.035,0,'cedar');
  plane(13.88,9.88,0,.027,0,grain,horizontal);
  for(const z of [-4.9,4.9])box(13.87,.028,.078,0,.042,z,'oak',surface);
  for(const x of [-6.91,6.91])box(.078,.028,9.83,x,.042,0,'oak',surface);
  box(7.91,.025,4.86,2.98,.04,-2.51,'#55726d',surface);
  const tiles=['#b3c5b4','#d9d5b9','#c6cfbb','#94ada4','#c4c6af'];
  for(let row=0;row<9;row++)for(let col=0;col<14;col++){
    const x=-.68+col*.558,z=-4.67+row*.544;
    box(.538,.014,.524,x,.059,z,tiles[(row*7+col*3+(col%3))%tiles.length],surface);
    if((row+col)%2===0)star(x,.067,z,.079,'#9aab96',horizontal);
  }
  box(.046,.018,4.79,-.982,.062,-2.47,'brass',grille);box(7.90,.018,.046,2.98,.062,-.088,'brass',grille);
  for(const x of [-6.46,6.46])for(const z of [-4.55,4.55])round(.47,.16,.47,.055,x,-.47,z,'walnut');
  stamp('E R S I O N E','SKY ATELIER',3.17,.107,0,-.182,5.125,['#674633','#f2cd97']);
  for(const x of [-6.69,6.69])for(const z of [-4.69,4.69])cyl(.059,.059,.01,x,.057,z,'brass',grille,10);

  // Angled frames reinforce the open cutaway, with a glazed saddle between timber bays.
  box(14,3.65,.18,0,1.825,-5,'plaster');
  box(7.89,3.28,.037,2.96,1.70,-4.89,'glaze',surface);
  box(5.95,1.12,.038,-3.97,.62,-4.883,'#b3b39e',surface);
  for(let i=0;i<15;i++)box(.027,1.05,.012,-6.82+i*.405,.61,-4.858,'#968f74',surface);
  box(14,.13,.19,0,.111,-4.84,'cedar');
  box(13.94,.08,.18,0,1.17,-4.855,'oak',surface);
  box(14.16,.16,.39,0,3.628,-4.98,'walnut');
  box(14.22,.075,.50,0,3.745,-5.01,'cedar');
  box(13.93,.034,.041,0,3.584,-4.767,'oak',surface);
  for(const x of [-6.86,-4.1,-.98,2.95,6.85]){
    round(.17,3.56,.26,.016,x,1.79,-4.84,'cedar');
    box(.24,.19,.27,x,3.43,-4.822,'walnut');
    box(.24,.21,.27,x,.16,-4.822,'walnut');
    for(const s of (x<-6?[-1]:x>6?[1]:[-1,1])){
      beam([x-s*.46,3.55,-4.8],[x,3.12,-4.8],.095,'oak',undefined,.20);
    }
  }
  // Front of the left wall drops low enough to keep furnishings and movement visible.
  const side=new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(-6.895,0,0);
  const sideShape=new THREE.Shape().moveTo(-5,0).lineTo(5,0).lineTo(5,3.64).lineTo(.85,3.64).lineTo(-.56,1.64).lineTo(-3.22,1.64).lineTo(-4.7,.89).lineTo(-5,.89).closePath();
  bake(new THREE.ExtrudeGeometry(sideShape,{depth:.115,bevelEnabled:false}),0,0,-.12,'#c3c3ab',{parent:side});
  const sideTrim=(a,b)=>beam([...a,.025],[...b,.025],.135,'cedar',{parent:side},.195);
  sideTrim([4.99,3.65],[.85,3.65]);sideTrim([.85,3.65],[-.56,1.65]);sideTrim([-.56,1.65],[-3.22,1.65]);sideTrim([-3.22,1.65],[-4.7,.89]);sideTrim([-4.7,.89],[-5,.89]);
  box(9.89,.115,.077,0,.105,.03,'oak',{parent:side,cast:false});
  box(9.83,.054,.07,0,.82,.033,'cedar',{parent:side,cast:false});
  for(const [x,h] of [[4.9,3.61],[.88,3.65],[-.59,1.64],[-4.89,.86]])box(.13,h,.16,x,h/2,.016,'cedar',{parent:side});
  wallWindow(2.63,2.15,.031,1.72,1.85,0,side);
  wallWindow(-5.48,2.25,-4.80,1.66,1.82,1);
  wallWindow(1.71,2.21,-4.80,1.90,1.86,2);
  wallWindow(4.34,2.22,-4.80,1.93,1.87,3);
  stamp('THE ATELIER','01 / STUDIO',2.25,.45,-2.52,2.84,-4.851);
  stamp('SLOW KITCHEN','02 / TEA & THINGS',2.01,.39,1.43,3.35,-4.777);
  for(const x of [-3.76,-1.29,5.76])star(x,3.27,-4.772,.108,'brass',grille);
  obstacles.filter(o=>o.kind==='wall').forEach(o=>{
    box(o.w,o.h,o.d,o.x,o.h/2,o.z,'plaster');
    box(o.w+.045,.076,o.d+.05,o.x,o.h+.035,o.z,'cedar');
    const long=o.w>o.d,far=(long?o.z+o.d/2:o.x+o.w/2)+.008,span=(long?o.w:o.d)-.03;
    box(long?span:.037,.099,long?.037:span,long?o.x:far,.095,long?far:o.z,'cedar',surface);
    box(long?span:.026,.055,long?.026:span,long?o.x:far,.70,long?far:o.z,'oak',surface);
    for(const offset of [-(span/2-.064),span/2-.064]){
      box(long?.11:.055,o.h,long?.055:.11,long?o.x+offset:far,o.h/2,long?far:o.z+offset,'cedar',surface);
    }
  });
  sash(-2.65,0,2.05,2.3);sash(3,0,1.95,2.3);

  // Drafting desk, instruments, handmade blueprint and framed portrait.
  shadow(-3.65,-3.79,4.2,1.76);shadow(-6,-1.43,1.56,1.6);
  round(3.4,.16,1.25,.043,-3.6,1.12,-3.85,'oak');
  round(3.35,.057,1.20,.027,-3.6,1.19,-3.85,'cedar');
  box(3.29,.038,.025,-3.6,1.071,-3.222,'brass',grille);
  for(const x of [-5.02,-2.19]){
    for(const z of [-4.3,-3.4])beam([x+Math.sign(x+3.6)*.08,.10,z],[x,1.06,z+.01],.09,'ink');
    box(.074,.07,.87,x,.47,-3.85,'ink');
    oval(.021,.021,.013,x,1.05,-3.204,'brass',grille);
  }
  round(1.2,.14,.75,.035,-2.55,.96,-3.68,'cedar');
  for(const x of [-2.89,-2.38])round(.22,.03,.056,.014,x,.96,-3.289,'brass',{lit:true});
  plane(1.34,.44,-3.62,1.221,-3.41,mat,horizontal);
  round(.94,.038,.289,.015,-3.63,1.242,-3.42,'ink');
  for(let i=0;i<12;i++)for(let k=0;k<3;k++)box(.061,.012,.062,-4.04+i*.074,1.267,-3.513+k*.071,k===0?'#c8baa0':'#e5d5b5',surface);
  round(.12,.048,.174,.02,-2.98,1.25,-3.39,'linen');mug(-2.37,1.229,-3.57,'jade',.86);
  const schematics=face(tex(420,268,(ctx,w,h)=>{
    ctx.fillStyle='#315c66';ctx.fillRect(0,0,w,h);
    ctx.lineWidth=1;ctx.strokeStyle='#87c8cf47';
    for(let x=16;x<w;x+=16) {ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=16;y<h;y+=16) {ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    ctx.strokeStyle='#e8dbad';ctx.lineWidth=2;ctx.strokeRect(14,14,w-28,h-28);
    ctx.beginPath();ctx.moveTo(44,170);ctx.lineTo(99,185);ctx.lineTo(179,163);ctx.lineTo(221,111);ctx.lineTo(175,78);ctx.lineTo(117,85);ctx.closePath();ctx.stroke();
    for(const [x,y,r] of [[135,131,34],[135,131,45],[272,125,36],[272,125,14]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}
    ctx.strokeRect(306,91,64,77);
    ctx.fillStyle='#e9d7a7';drawLettering(ctx,'SKY STUDIO / PLAN 01',38,49,345,16,'left');
    drawLettering(ctx,'ELEVATION  /  HAND SKETCH',172,211,212,8,'left');
  }));
  round(1.5,.97,.061,.028,-3.08,2.32,-4.831,'walnut');plane(1.39,.855,-3.08,2.32,-4.798,schematics);
  cyl(.16,.174,.044,-4.98,1.235,-4.01,'jade');
  for(const [a,b] of [[[-4.98,1.254,-4.01],[-4.98,1.65,-4.08]],[[-4.98,1.65,-4.08],[-4.80,2.06,-4.15]],[[-4.80,2.06,-4.15],[-4.55,2.06,-4.12]]])beam(a,b,.033,'brass',grille);
  oval(.055,.055,.049,-4.98,1.65,-4.08,'brass',grille);
  cyl(.085,.24,.205,-4.54,1.974,-4.11,'jade',{rz:.18},16);
  cyl(.238,.238,.026,-4.521,1.867,-4.11,linenGlow,{rz:.18,cast:false},16);
  light(-4.48,1.77,-3.91,1.65,7.8,3.4);
  round(1.13,.108,.97,.041,-6,.63,-1.4,'oak');
  round(.88,.53,.74,.046,-6,.29,-1.4,'jade');
  round(.79,.37,.052,.024,-6,.33,-1.01,'mint',{cast:false});
  round(.19,.053,.056,.026,-6,.37,-.964,'brass',{lit:true});
  round(1.24,.087,.39,.022,-1.84,1.045,-4.57,'cedar');
  books(-2.23,1.09,-4.57,['jade','clay','ochre','teal','quilt']);
  plant(-6.30,.045,-4.44,.87);plant(-5.99,1.36,-4.56,.33,'jade');
  round(.83,.89,.081,.035,-1.75,2.225,-4.837,'cedar');box(.74,.797,.012,-1.75,2.225,-4.79,'linen',surface);
  stamp('A T E L I E R','',1.68,.206,-2.9,.076,-.53,['#805738','#f5dbab'],horizontal);

  // Living area: woven rug, plush bolsters, folding throw and coffee table.
  round(4.62,.029,3.53,.014,-3.62,.063,2.63,'#46646e',surface);plane(4.58,3.48,-3.62,.079,2.63,carpet,horizontal);
  for(const s of [-1,1])for(let i=0;i<30;i++)box(.018,.009,.12,-5.82+i*.152,.074,2.63+s*1.794,'#cfb38d',surface);
  shadow(-4.35,3.77,4.06,1.65,.084);shadow(-4.05,1.83,2.36,1.32,.085);
  for(const x of [-5.92,-2.67])for(const z of [3.24,4.18])beam([x,.07,z],[x+Math.sign(-4.3-x)*.04,.36,z],.092,'walnut');
  round(3.6,.24,1.24,.118,-4.3,.39,3.7,'walnut');
  round(3.56,.28,1.25,.137,-4.3,.55,3.69,'wool');
  round(3.55,.77,.31,.148,-4.3,1.0,4.16,'teal',{rx:.115});
  for(const x of [-5.93,-2.67]){
    round(.33,.56,1.14,.156,x,.76,3.67,'wool');round(.062,.055,.92,.026,x,.992,3.64,'#7b9a98',surface);
  }
  for(const x of [-5.25,-4.3,-3.35]){
    round(.913,.165,.83,.08,x,.72,3.58,'#73918d');round(.89,.59,.23,.105,x,1.05,4.02,'#618184',{rx:.18});
    box(.69,.013,.009,x,.718,3.159,'#a0ada0',surface);
  }
  for(const [x,y,c,tilt] of [[-5.40,1.02,'quilt',.23],[-4.69,.98,'ochre',-.29],[-3.08,1.04,'linen',-.31]]){
    round(.57,.49,.24,.117,x,y,3.83,c,{rz:tilt,rx:.20});
    round(.47,.40,.031,.015,x,y,3.96,c,{rz:tilt,rx:.20,cast:false});star(x,y,3.984,.074,c==='linen'?'cedar':'linen');
  }
  round(.57,.064,.53,.031,-2.87,.82,3.35,'quilt');plane(.554,.51,-2.87,.854,3.35,coverlet,horizontal);
  round(.56,.28,.048,.023,-2.87,.709,3.09,'quilt');
  for(let i=0;i<8;i++)box(.014,.07,.012,-3.11+i*.066,.54,3.076,'linen',surface);
  for(const x of [-4.73,-3.46])for(const z of [1.53,2.13])beam([x,.085,z],[x+Math.sign(-4.1-x)*.03,.55,z],.061,'walnut');
  round(1.66,.108,.89,.049,-4.1,.615,1.85,'oak');round(1.49,.032,.74,.015,-4.1,.679,1.85,'cedar',surface);
  round(.47,.061,.31,.018,-4.32,.731,1.86,'quilt',{ry:.11});box(.43,.021,.268,-4.32,.727,1.86,'linen',{ry:.11,cast:false});
  round(.45,.026,.31,.013,-4.32,.759,1.86,'quilt',{ry:.11,cast:false});star(-4.32,.777,1.86,.089,'linen',horizontal);mug(-3.79,.698,1.83,'linen');
  plant(-6.31,.045,3.78,1.09,'jade');
  stamp('L O U N G E','',1.69,.23,-3.87,.059,4.675,['#754d35','#f3d8ad'],horizontal);
  round(2.16,.028,1.31,.012,1.85,.06,3.5,'ink',surface);plane(2.13,1.29,1.85,.077,3.5,mat,horizontal);
  cyl(.26,.28,.052,.53,.084,3.71,'walnut');cyl(.031,.042,1.48,.53,.83,3.71,'walnut',surface);
  cyl(.167,.32,.398,.53,1.59,3.71,linenGlow);
  cyl(.321,.324,.028,.53,1.385,3.71,'brass',grille);cyl(.163,.171,.027,.53,1.793,3.71,'brass',grille);
  light(.54,1.40,3.72,1,6.1,3.1);
  round(.9,.075,.53,.023,-6.38,1.07,1.65,'cedar');
  books(-6.61,1.11,1.65,['russet','linen','teal','ochre'],.26);
  for(const x of [-6.62,-6.13])beam([x,.97,1.86],[x,.57,1.48],.047,'walnut');
  globe(-6.37,1.11,1.43,.55);

  // Glazed cabinets and backsplash, an enamel fridge and fluted island.
  shadow(2.58,-4.11,7.6,1.45);shadow(2.4,-2.02,3.25,1.55);
  round(6.36,1.065,1.1,.053,2.80,.57,-4.35,'jade');box(6.25,.107,.99,2.8,.11,-4.36,'ink');
  round(6.46,.118,1.15,.054,2.8,1.16,-4.35,'linen');box(6.34,.025,.034,2.8,1.108,-3.778,'brass',grille);
  for(const [i,x] of [-.10,.655,1.413,2.168,2.923,3.689,4.45,5.435].entries()){
    const w=i===7?1.21:.713;
    round(w,.708,.050,.017,x,.59,-3.786,i%2?'#67918a':'mint',surface);
    box(w-.082,.025,.016,x,.291,-3.751,'jade',surface);
    round(Math.min(.299,w*.38),.041,.071,.019,x,.854,-3.733,'brass',{lit:true});
  }
  for(let row=0;row<3;row++)for(let col=0;col<22;col++){
    box(.269,.121,.025,-.69+col*.287+(row%2?.14:0),1.28+row*.139,-4.842,['#a2b5a6','#ccd3c1','#dde0c7','#92aea2'][(row*13+col*7)%4],surface);
  }
  round(1.03,.044,.67,.021,1.30,1.239,-4.35,'ink');
  for(const x of [1.034,1.564])for(const z of [-4.55,-4.20]){
    cyl(.135,.135,.016,x,1.267,z,'#495256',surface);ring(.102,.008,x,1.280,z,'#787d7a',{...surface,rx:-Math.PI/2});
  }
  cyl(.16,.143,.22,1.057,1.39,-4.54,'russet');
  cyl(.167,.167,.048,1.057,1.516,-4.54,'clay');oval(.038,.039,.038,1.057,1.56,-4.54,'brass',grille);
  box(.185,.046,.041,.829,1.425,-4.54,'walnut',surface);box(.185,.047,.041,1.29,1.425,-4.54,'walnut',surface);
  round(.89,.045,.67,.022,3.7,1.233,-4.35,'#657c7c');
  round(.73,.016,.49,.007,3.7,1.256,-4.35,'#8fa7a2',surface);
  oval(.039,.006,.039,3.59,1.266,-4.30,'ink',surface);
  cyl(.038,.04,.294,3.7,1.385,-4.65,'brass',grille);
  const faucet=new THREE.CatmullRomCurve3([[3.7,1.45,-4.65],[3.7,1.626,-4.65],[3.7,1.672,-4.54],[3.7,1.569,-4.43]].map(p=>new THREE.Vector3(...p)));
  bake(new THREE.TubeGeometry(faucet,14,.019,8,false),0,0,0,'brass',grille);
  box(.155,.028,.036,3.83,1.36,-4.65,'brass',grille);
  round(1.02,.079,.37,.033,.13,2.16,-4.634,'cedar');round(1.02,.079,.37,.033,.13,2.61,-4.634,'cedar');
  for(const [x,y,h,c] of [[-.18,2.20,.14,'jade'],[.11,2.20,.23,'clay'],[.39,2.20,.15,'ochre'],[.04,2.65,.179,'linen'],[.29,2.65,.183,'jade']]){
    cyl(.089,.104,h,x,y+h/2,-4.58,c);cyl(.093,.093,.035,x,y+h+.02,-4.58,'walnut',surface);
    box(.081,.052,.010,x,y+h*.56,-4.48,'linen',surface);
  }
  plant(2.75,1.236,-4.62,.36,'ochre');mug(4.68,1.229,-4.39,'ochre');
  for(const x of [-.36,5.50]){
    beam([x,3.51,-4.89],[x,3.51,-3.69],.102,'walnut');beam([x,3.11,-4.88],[x,3.46,-4.07],.057,'cedar');
  }
  beam([-.36,3.51,-3.72],[5.5,3.51,-3.72],.127,'walnut');
  pendant(1.71,-3.72,3.03,3.48,.83);pendant(4.2,-3.72,3.03,3.48,.83);
  light(2.63,2.46,-3.49,2.4,11.5,6.6);
  shadow(5.98,-4.10,1.74,1.86);
  round(1.13,2.35,1.34,.143,6,1.235,-4.13,'#a9bca9');
  round(1.10,1.52,.114,.055,6,1.548,-3.425,'#c5cfb1');round(1.10,.66,.114,.055,6,.443,-3.425,'#c5cfb1');
  for(const [y,h] of [[1.51,.61],[.51,.26]])round(.052,h,.091,.025,5.65,y,-3.332,'brass',{lit:true});
  round(.69,.267,.023,.010,6.073,1.88,-3.357,'linen',{rz:.11,cast:false});
  for(const [i,z] of [[0,0],[1,.038],[2,.075]])box(.46-i*.081,.013,.015,6.067,1.85+z,-3.341,'#78928b',{rz:.11,cast:false});
  oval(.039,.039,.014,6.07,2.01,-3.336,'clay',surface);star(6.23,1.331,-3.355,.09,'ochre');
  for(const z of [-4.55,-3.67])box(.086,.04,.095,5.66,.057,z,'walnut',surface);

  round(2.76,.983,1.166,.086,2.4,.54,-2,'cedar');box(2.61,.121,1.03,2.4,.119,-2,'walnut');
  for(let i=0;i<24;i++)round(.054,.79,.071,.018,1.135+i*.11,.558,-1.417,i%3?'oak':'endgrain',surface);
  round(2.91,.127,1.27,.062,2.4,1.085,-2,'linen');round(.8,.029,.536,.012,2.15,1.165,-2.03,'cedar',{ry:.14});
  cyl(.295,.15,.096,2.39,1.211,-2,'jade');cyl(.293,.282,.03,2.39,1.26,-2,'mint');
  [[2.22,-2.03,'quilt'],[2.42,-1.86,'ochre'],[2.52,-2.075,'#a3ab67']].forEach(([x,z,c],i)=>{
    oval(.117,.107,.115,x,1.336+i*.017,z,c);beam([x,1.433+i*.017,z],[x+.025,1.484+i*.017,z],.018,'walnut',surface);
    oval(.063,.01,.035,x+.056,1.437+i*.017,z,'jade',{rz:.26,...surface});
  });
  for(const x of [1.65,3.2]){
    shadow(x,-.96,.92,.79);
    for(const dx of [-.14,.14])for(const dz of [-.138,.138])beam([x+dx*1.21,.073,-.98+dz*1.21],[x+dx,.609,-.98+dz],.04,'walnut',surface);
    cyl(.254,.221,.104,x,.629,-.98,'cedar');cyl(.225,.225,.027,x,.694,-.98,'jade');
    ring(.175,.014,x,.27,-.98,'brass',{...grille,rx:Math.PI/2});
  }

  // Compass inlaid into the common passage, flat so it never blocks movement.
  const compassX=.07,compassZ=1.52;
  ring(.44,.012,compassX,.057,compassZ,'brass',{...grille,rx:-Math.PI/2});
  ring(.371,.007,compassX,.056,compassZ,'cedar',{...surface,rx:-Math.PI/2});
  star(compassX,.071,compassZ,.36,'brass',horizontal);
  star(compassX,.072,compassZ,.24,'walnut',{...horizontal,ry:Math.PI/4});
  for(const [dx,dz] of [[.49,0],[-.49,0],[0,.49],[0,-.49]])cyl(.024,.024,.01,compassX+dx,.057,compassZ+dz,'brass',grille);

  // The quiet corner is a little stargazer's berth, down to a brass clock.
  round(2.46,.027,3.25,.012,5.52,.063,3.22,'ink',surface);plane(2.43,3.22,5.52,.08,3.22,mat,horizontal);
  shadow(5.68,3.65,2.15,2.73,.084);
  for(const x of [4.98,6.42])for(const z of [2.58,4.63])box(.094,.17,.101,x,.16,z,'walnut');
  round(1.67,.292,2.3,.076,5.7,.312,3.65,'cedar');box(1.53,.028,.04,5.7,.254,2.485,'brass',grille);
  round(1.58,.242,2.20,.117,5.7,.542,3.65,'linen');
  round(1.65,.59,.13,.058,5.7,.587,4.78,'walnut');round(1.42,.38,.06,.027,5.7,.687,4.688,'jade');
  round(1.608,.099,1.46,.045,5.7,.709,3.40,'quilt');plane(1.54,1.39,5.7,.762,3.39,coverlet,horizontal);
  round(1.54,.06,.27,.026,5.7,.777,4.037,'clay');
  for(const x of [5.34,6.049])round(.626,.153,.454,.073,x,.747,4.386,'linen',{ry:(x>5.7?-.08:.13)});
  round(.59,.66,.55,.038,4.548,.405,4.345,'cedar');round(.57,.076,.55,.035,4.548,.767,4.345,'oak');
  box(.467,.229,.042,4.548,.60,4.628,'endgrain',surface);round(.14,.055,.041,.02,4.548,.61,4.656,'brass',grille);
  cyl(.1,.13,.051,4.55,.829,4.34,'walnut');cyl(.026,.046,.238,4.55,.967,4.34,'brass',grille);
  cyl(.108,.233,.274,4.55,1.155,4.34,linenGlow);cyl(.227,.229,.027,4.55,1.024,4.34,'brass',grille);
  light(4.57,1.17,4.36,.85,6.6,3.05);
  cyl(.123,.123,.073,4.578,.967,4.49,'brass',{...grille,rx:Math.PI/2,rz:.09});
  cyl(.105,.105,.014,4.578,.966,4.533,'cream',{...surface,rx:Math.PI/2});
  beam([4.578,.966,4.543],[4.55,1.032,4.543],.013,'ink',surface);beam([4.578,.966,4.543],[4.627,.966,4.543],.013,'ink',surface);
  plant(6.39,.052,.53,.82,'clay');round(.65,.11,.57,.04,6.1,.29,1.06,'walnut');
  globe(6.11,.351,1.06,.84);
  stamp('S T A R  B E R T H','',1.75,.215,5.61,.088,2.026,['#2d5357','#f9e6bc'],horizontal);
  finish();
  return {setNight(value){
    for(const view of skies)view.material.map=value?view.night:view.day;
    linenGlow.emissiveIntensity=value?1.16:.26;
    amberGlass.emissiveIntensity=value?1.6:.44;
    lighting.forEach(([lamp,dayPower,nightPower])=>{lamp.intensity=value?nightPower:dayPower;});
  }};
}
