import * as T from 'three';
import {rockContour,upperContour,stairs,terraceTop} from './terrace-terrain.js';

const shale=['#7a827c','#677875','#546865','#7b7970','#8b8274','#566762','#4b5c60'];
const sand=['#c2aa81','#bca383','#aa9174','#c8b68f','#99866e'];
const turf=['#879957','#92a862','#9eac64','#8a9e58','#7e9655'];
const wall=['#a8a08b','#938d7b','#b8aa8e','#8b8677','#b9ad97'];
const stone='#b8ae97',trim='#315a56',sod='#688354',honey='#e6c398';
function terrainMesh(rings,top,side){
  const positions=[],colors=[];
  function face(a,b,c,color){
    positions.push(...a,...b,...c);
    const ink=new T.Color(color);
    for(let n=0;n<3;n++)colors.push(ink.r,ink.g,ink.b);
  }
  const rim=rings[0];
  const points=rim.map(([x,,z])=>new T.Vector2(x,z));
  const signed=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
  T.ShapeUtils.triangulateShape(points,[]).forEach(([a,b,c],i)=>{
    face(rim[a],...((signed(rim[a],rim[b],rim[c])>0)?[rim[c],rim[b]]:[rim[b],rim[c]]),top[i%top.length]);
  });
  for(let j=0;j<rings.length-1;j++){
    for(let i=0;i<rim.length;i++){
      const k=(i+1)%rim.length,a=rings[j][i],b=rings[j][k],c=rings[j+1][i],d=rings[j+1][k];
      const shades=side[j%side.length];
      face(a,b,c,shades[(i+2*j)%shades.length]); face(b,d,c,shades[(i+2*j+1)%shades.length]);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  const object=new T.Mesh(geometry,mat);object.castShadow=object.receiveShadow=true;
  return object;
}

export function makeTerrace(scene,x,z,kit){
  const {group,box,beam,ball,pebble,drum,random}=kit;
  // Silhouette first: broad edges break into tapered seams, then a long keel.
  // Meshes live outside the kit since it batches only its own primitives.
  const ground=new T.Group();ground.position.set(x,0,z);scene.add(ground);
  const lower=rockContour.map(([x,z])=>[x,0,z]);
  const stratum=(y,scale,ox=0,oz=0,jitter=0)=>rockContour.map(([x,z],i)=>[
    x*(scale+.07*Math.sin(i*1.7))+ox,y+jitter*Math.sin(i*2.51),z*(scale+.05*Math.cos(i*2.1))+oz
  ]);
  const rock=terrainMesh([lower,stratum(-.22,1.01,0,0,.09),stratum(-1.12,.91,.03,.03,.36),
    stratum(-2.33,.70,-.22,.14,.51),stratum(-3.48,.38,.12,-.11,.48),
    stratum(-4.06,.105,.31,-.23,.32)],turf,[['#678051','#73874e','#596e49'],sand,shale,['#6d726b','#4d5a58','#69786c'],shale]);
  ground.add(rock);
  const upper=terrainMesh([
    upperContour.map(([x,z])=>[x,terraceTop,z]),
    upperContour.map(([x,z],i)=>[x*1.01,.82+.10*Math.sin(i*1.77),z*1.04]),
    upperContour.map(([x,z],i)=>[x*1.10,.03,z*1.08+.045*Math.cos(i)])
  ],turf,[['#87905e','#727750','#8d9263'],shale]);
  ground.add(upper);

  const decor=new T.Group();decor.position.set(x,0,z);
  // A freestanding slate lookout on the bleached lower rock shelf.
  for(const [bx,bz,sz] of [[-3.29,-.42,.76],[-3.54,.31,.68],[-3.72,1.13,.43],[-2.97,-2.51,.71],[2.75,-1.54,1.07],[3.33,-1.18,.51],[3.42,.23,.49],[-2.41,-2.96,.48]]){
    const b=pebble(decor,shale[(Math.floor(Math.abs(bx)*10))%shale.length],bx,sz*.42,bz,sz,sz*1.19,sz*.72);
    b.rotation.set(.14,random()*6,.18);
    pebble(decor,sod,bx+.06,sz*1.32,bz,.28*sz,.084,.38*sz);
  }
  // Front retaining wall, cut into the hill on both sides of the stair.
  for(const [start,end] of [[-2.64,stairs.x-stairs.width/2],[stairs.x+stairs.width/2,1.9]]){
    const length=end-start;
    for(let row=0;row<5;row++){
      let cursor=start;
      for(let col=0;cursor<end-.02;col++){
        const size=Math.min(end-cursor,(col===0&&row%2?.26:.38)+random()*.115);
        const b=box(decor,wall[(col+2*row)%wall.length],cursor+size/2,.15+row*.29,1.44-.015*row,size-.025,.257,.22+(row===0?.22:0));
        b.rotation.y=(random()-.5)*.12;cursor+=size;
      }
    }
    box(decor,stone,(start+end)/2,1.505,1.46,length+.06,.105,.29);
    // Slim timber rail on top of masonry, kept away from the stair opening.
    const posts=Math.ceil(length/.65);
    for(let j=0;j<=posts;j++)box(decor,trim,start+length*j/posts,1.77,1.44,.076,.40,.076);
    box(decor,trim,(start+end)/2,1.955,1.44,length,.092,.09);
  }
  const run=stairs.front-stairs.back;
  for(let i=0;i<stairs.count;i++){
    const y=terraceTop*(i+1)/stairs.count,z=stairs.front-run*(i+.5)/stairs.count;
    box(decor,i%3===1?'#c6b99e':stone,stairs.x,y/2,z,stairs.width,y,run/stairs.count+.007);
    box(decor,'#d6c7ab',stairs.x,y-.023,z+run*.43/stairs.count,stairs.width+.05,.044,.065);
    if(i%3===1)for(const dir of [-1,1]){
      const sx=stairs.x+dir*(stairs.width/2+.045);
      box(decor,trim,sx,y+.27,z,.074,.53,.074);
      if(i===1||i===10)ball(decor,'!#ffdc96',sx,y+.55,z,.087);
    }
  }
  for(const dir of [-1,1]){
    const x=stairs.x+dir*(stairs.width/2+.045);
    beam(decor,trim,[x,.39,stairs.front-.16],[x,terraceTop+.52,stairs.back+.15],.063,.075);
  }
  const path=[[-3.55,1.94],[-3.14,2.23],[-2.73,2.59],[-2.34,2.88],[-1.9,3.13],[-1.45,3.4],[-.98,3.57],[-.45,3.72],[.16,3.64],[.66,3.49],[1.14,3.39],[1.63,3.26],[2.09,3]];
  path.forEach(([x,z],i)=>{
    const b=box(decor,[honey,'#d6be98','#cab28e'][i%3],x,.017,z,.55,.037,.38);b.rotation.y=.37+.27*Math.sin(i);
  });
  for(const [x,z] of [[-2.51,2.83],[1.28,2.87],[2.29,2.55],[-3.61,1.57]]){
    box(decor,trim,x,.30,z,.101,.60,.10);
    box(decor,'!#ffd88a',x,.66,z,.136,.145,.136);
    drum(decor,trim,x,.77,z,.116,.07,.63,6);
  }
  // Planting pockets and light stone chips tucked into the base, not scattered over the stair.
  for(let i=0;i<36;i++){
    const a=i*2.4,rr=3.41+random()*.65,x=Math.cos(a)*rr,z=Math.sin(a)*rr;
    if(Math.abs(x-stairs.x)<1&&z>2.8)continue;
    const hues=['#587a5c','#aec16c','#757f48','#a79064','#698452'];
    const hue=hues[i%5];
    for(let j=0;j<3;j++)pebble(decor,hue,x+(j-1)*.085,.045+j*.012,z+random()*.13,.099+random()*.07,.069,.10);
    if(i%7===0)for(let j=0;j<3;j++)ball(decor,i%2?'#eaa78a':'#f2cc98',x-.09+j*.094,.165,z,.069,.05,.069);
  }
  for(const [x,z,w] of [[-2.58,2.76,.8],[1.78,2.7,.91]]){
    for(const d of [-1,1])box(decor,stone,x+d*w*.37,.15,z,.135,.30,.30);
    box(decor,'#977051',x,.326,z,w,.105,.329);
  }
  // The mass below the terrace is visible between hanging rock fins and short roots.
  for(const [x,z,y,s] of [[-2.3,3.11,-1.26,.61],[-3.32,1.84,-.91,.64],[1.37,3.64,-.91,.51],[2.36,2.52,-1.3,.61],[.74,2.76,-2.44,.63],[-1.08,2.78,-2.27,.57]]){
    const b=pebble(decor,shale[Math.round(s*11)%shale.length],x,y,z,s,.74+s*.59,.39);b.rotation.z=.25;
    for(let k=0;k<3;k++)pebble(decor,['#759555','#60845c','#577654'][k],x+.09*Math.sin(k),y+.81-k*.24,z+.21,.134,.205,.115);
  }
  kit.build(decor);
  return {dispose(){ground.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});scene.remove(ground);}};
}
