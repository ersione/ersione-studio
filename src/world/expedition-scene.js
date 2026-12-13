import * as T from 'three';
import {workshop} from './workshop.js';
import {nodes,spans,spanHeight,transit,drift,sunAt} from './expedition-terrain.js';
const tau=Math.PI*2;
const hues=['#4a9e75','#709e66','#b2a16b','#47a789','#738aba','#6f9d72'];
const earth=['#728f96','#948c91','#9c8d78','#578a89','#786f98','#728c85'];

export function populateExpedition(scene){
  const kit=workshop(scene),{box,drum,beam,ball,pebble,group,ring,build,random}=kit;
  const roots=[], extras=[], dyn=[];
  function landscape(n){
    const root=group(scene,n.x,n.y,n.z);
    const r=n.r;let landMesh;
    if(n.i!==0){
      const points=n.outline,len=points.length;
      const coords=[], colors=[];
      const tri=(a,b,c,color)=>{coords.push(...a,...b,...c);const h=new T.Color(color);for(let i=0;i<3;i++)colors.push(h.r,h.g,h.b);};
      const layers=[[1,0],[1.03,-.38],[.96,-1.08],[.76,-2.65],[.52,-4.75],[.36,-6.7],[.08,-(n.i===4?9.1:8)]];
      const at=(j,l)=>{const [x,z]=points[j%len],[k,y]=layers[l];return [x*k+Math.sin(l*.9+n.i)*l*.105, y+(l?Math.sin(j*2.7+l*1.88)*.42:0),z*k+Math.cos(l+n.i)*l*.16];};
      for(let j=0;j<len;j++){
        const turf=new T.Color(hues[n.i]).multiplyScalar(.9+.13*random());
        tri([0,0,0],at(j+1,0),at(j,0),turf);
        for(let k=0;k<layers.length-1;k++){
          const base=new T.Color(k<2?hues[n.i]:earth[n.i]).multiplyScalar((k<2?.84:1.2-k*.095)*(.8+random()*.40));
          const a=at(j,k),b=at(j+1,k),c=at(j,k+1),d=at(j+1,k+1);
          tri(a,b,c,base);tri(c,b,d,base.clone().multiplyScalar(.83+random()*.30));
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
      const rock=new T.Mesh(geo,mat);rock.castShadow=rock.receiveShadow=true;extras.push(rock);landMesh=rock;
      for(let i=0;i<145;i++){
        const a=random()*tau,k=r*(.32+.39*random()),x=k*Math.cos(a),z=k*Math.sin(a)*.91;
        if(Math.abs(x)<1.13&&z>0)continue;
        if(i%9===1&&k>r*.57){
          const scale=.58+random()*.88;
          drum(root,'#755548',x,.51*scale,z,.1*scale,1.02*scale,.57,6);
          for(let j=0;j<5;j++){
            const t=j*2.39;
            pebble(root,(n.i===3?['#cc8fbe','#f9baad','#ea9ac2','#ffdbc0']:['#367b65','#56a978','#83b986','#c0cb81'])[j%4],x+Math.cos(t)*.48*scale,(1.14+.22*j)*scale,z+Math.sin(t)*.48*scale,(.55+.26*random())*scale,.49*scale,.59*scale);
          }
        }else if(i%7===0){
          pebble(root,'#87948b',x,.10,z,.29,.19,.22);
        }else{
          const c=['#e8ce7a','#ffcfbf','#a5d291','#f9f5cb','#82a790'][i%5];
          for(let j=0;j<3;j++){
            const q=.08+random()*.14;
            beam(root,'#438e65',[x+j*.075,.01,z],[x+j*.09,.13+q,z+.035],.022);
            ball(root,c,x+j*.09,.15+q,z+.035,.032,.04,.032);
          }
        }
      }
      if(n.i===1){
        for(const [cx,cz,body,roof] of [[-3.55,-.35,'#e6b799','#a15c67'],[3.45,-.62,'#e5c8a0','#477f8d'],[-2.8,-3.35,'#cfb6ac','#706593'],[2.57,-3.43,'#d7c1a4','#5b816f']]){
          const cottage=group(root,cx,0,cz);
          box(cottage,'#9d9482',0,.17,0,1.59,.34,1.61);
          box(cottage,body,0,.94,0,1.49,1.39,1.53);
          for(const side of [-1,1]){
            box(cottage,roof,side*.38,1.77,0,.88,.119,1.88).rotation.z=side*-.45;
            box(cottage,'#685d58',side*.44,1.01,.779,.305,.42,.10);
            box(cottage,'!#ffd5a2',side*.44,1.06,.837,.20,.28,.025);
          }
          box(cottage,'#6d5952',0,.59,.788,.34,.96,.10);
          for(let j=0;j<5;j++)box(root,'#c7b29a',cx+j*.04,.02,cz+.92+j*.22,1.05,.038,.20);
        }
      }
      // A paved pedestrian lane tapers into a plaza, leaving the landscape edge open.
      for(let j=0;j<28;j++){
        const z=1+j*.15, x=.22*Math.sin(j*.26);
        for(let i=-3;i<=3;i++)box(root,((i+j)%3===0)?'#bfb7a0':'#d2c7ac',x+i*.24,.013,z,.23,.035,.142);
      }
      for(const side of [-1,1]){
        const z=3.95, x=1.64*side;
        drum(root,'#3c5458',x,.53,z,.058,1.06,.88,6);
        ball(root,'!#ffd89b',x,1.1,z,.113,.16,.109);
        drum(root,'#3c5458',x,1.27,z,.158,.115,.25,6);
        box(root,'#82644d',side*2.65,.33,3.72,.86,.10,.27).rotation.y=side*.22;
        for(const dx of [-.31,.31])box(root,'#4f5d5b',side*2.65+dx,.15,3.72,.078,.30,.21);
      }
    }
    build(root);if(landMesh)root.add(landMesh);roots.push(root);
    return root;
  }
  nodes.forEach(landscape);
  const bridge=group(scene);
  for(const s of spans){
    const q=group(bridge,s.a[0],0,s.a[2]);
    const dx=s.b[0]-s.a[0],dz=s.b[2]-s.a[2],len=Math.hypot(dx,dz),n=s.kind==='steps'?16:34;
    q.rotation.y=Math.atan2(dx,dz);
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,y=spanHeight(s,u),z=u*len;
      box(q,s.kind==='steps'?(i%2?'#d1c2a8':'#aba492'):(i%3?'#af8565':'#c49e76'),0,y-.095,z,s.w,.19,len/n+.004);
      for(const x of [-s.w*.52,s.w*.52])if(i%3===0){
        drum(q,'#645848',x,y+.34,z,.068,.85,.91,7);
        ball(q,'!#ffd593',x,y+.795,z,.064);
        if(i){
          const v=(i-2.5)/n,hy=spanHeight(s,v);
          beam(q,'#95775d',[x,hy+.58,v*len],[x,y+.58,z],.058);
        }
      }
    }
  }
  build(bridge);
  const pads=transit.filter(q=>q.id==='wind'||q.id==='star');
  for(const q of pads)for(const coord of [q.a,q.b]){
    const [x,y,z]=coord, p=group(scene,x,y,z);
    const portal=q.kind==='portal', c=portal?'!#ba9aff':'!#77eedc';
    drum(p,'#3b5b6a',0,.06,0,portal?1.04:.76,.15,1,12);
    ring(p,c,0,.15,0,portal?.89:.67,.035).rotation.x=Math.PI/2;
    if(portal){
      for(const side of [-1,1]){
        box(p,'#77769b',side*.88,.85,0,.26,1.7,.35);
        pebble(p,c,side*.88,1.69,0,.16,.28,.17);
      }
      ring(p,c,0,1.1,0,.83,.062);
    }else for(let i=0;i<3;i++){
      const z=(i-1)*.2;
      beam(p,c,[-.19,.16,z+.115],[0,.16,z-.06],.045);
      beam(p,c,[.19,.16,z+.115],[0,.16,z-.06],.045);
    }
    build(p);
    const effect=group(scene,x,y,z);
    for(let i=0;i<9;i++){
      const a=i*tau/9;
      ball(effect,c,Math.cos(a)*.65,portal?.35+(i%3)*.46:.25,Math.sin(a)*.65,.051,.081,.052);
    }
    build(effect);
    dyn.push(t=>{
      const [ox,oy,oz]=y===7?drift(nodes[4],t):[0,0,0];
      p.position.set(x+ox,y+oy,z+oz);effect.position.set(x+ox,y+oy+.16*Math.sin(t*2),z+oz);effect.rotation.y=t*.83;
    });
  }
  const waterfall=new T.Group();
  const waterX=15.1,waterZ=nodes[3].z+Math.max(...nodes[3].outline.filter(([x])=>Math.abs(x)<2).map(([,z])=>z))+.07;
  waterfall.position.set(waterX,-1.35,waterZ);
  const stream=group(scene,waterX,-1.38,0);
  box(stream,'#63c7ca',0,.04,(waterZ+.8)/2,.84,.07,waterZ-.8);
  for(const side of [-1,1])for(let i=0;i<16;i++){
    const z=1+i*(waterZ-1)/16;
    pebble(stream,i%2?'#8b9f95':'#b3bba4',side*(.51+.08*Math.sin(i*3)),.06,z,.15,.10,.21);
  }
  build(stream);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.14;
    box(waterfall,i%2?'#68cdd3':'#8fe4da',x,-2.7,.22+i*.025,.16,5.54,.15);
  }
  build(waterfall);
  const droplets=group(scene,waterX,-1.2,waterZ);
  for(let i=0;i<92;i++){
    const z=.39+random()*.22;
    const o=new T.Object3D();
    o.position.set((random()-.5)*.89,1-random()*6.2,z);o.scale.set(.025+random()*.035,.095+random()*.16,.043);
    droplets.add(o);
  }
  const dropletGeo=new T.SphereGeometry(1,6,4), dropletMat=new T.MeshBasicMaterial({color:'#d7fcff',transparent:true,opacity:.77});
  const drops=new T.InstancedMesh(dropletGeo,dropletMat,droplets.children.length);
  drops.frustumCulled=false;scene.add(drops);extras.push(drops);
  const dummy=new T.Object3D();
  dyn.push(t=>{
    droplets.children.forEach((o,i)=>{dummy.position.set(o.position.x+waterX,-1.38-((t*(2.65+i%5*.41)-o.position.y+6.3)%5.7),waterZ+.16+o.position.z*.35);dummy.scale.copy(o.scale);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);});
    drops.instanceMatrix.needsUpdate=true;
  });
  // Separate banks at different depths keep the horizon legible as the player turns.
  for(let i=0;i<20;i++){
    const q=group(scene),x=(random()-.5)*127,z=(random()-.50)*111,y=-11.5-random()*17,s=1.9+random()*3.45;
    for(let j=0;j<8;j++)ball(q,['#f9fbff','#edf5fc','#dfebfa'][j%3],(j-3.5)*s*.65,Math.sin(j/7*Math.PI)*s*.26,random()*s,s*(.53+random()*.32),s*(.26+random()*.3),s*(.64+random()*.29));
    build(q);
    for(const m of q.children){m.castShadow=false;m.receiveShadow=false;}
    dyn.push(t=>q.position.set(x+Math.sin(t*.047+i)*10,y+.32*Math.sin(t*.24+i),z+Math.sin(t*.11+i)*1.5));
  }
  // Convoy on the station-airfield viaduct; decorative and independent of foot traffic.
  const rail=group(scene), a=[-20,-.12,9.5],b=[-8,-.12,15.75],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  rail.position.set(...a);rail.rotation.y=Math.atan2(dx,dz);
  for(const x of [-.35,.35])box(rail,'#516775',x,.11,len/2,.09,.093,len);
  for(let i=0;i<38;i++){
    const z=(i+.5)*len/38;
    box(rail,'#8a7061',0,.004,z,1.06,.135,.23);
    if(i%6===0){box(rail,'#5f7d88',0,-1.17,z,.17,2.3,.17);beam(rail,'#869794',[-.51,-.18,z],[0,-1.30,z+.40],.1);}
  }
  build(rail);
  const convoy=group(scene);
  for(let i=0;i<3;i++){
    const z=-i*.97;
    box(convoy,i?'#336c77':'#a85143',0,.36,z,.7,.58,.83);
    box(convoy,'#e5c596',0,.68,z,.78,.12,.93);
    for(const side of [-1,1])for(const d of [-.18,.15])box(convoy,'!#ffe2a8',side*.356,.43,z+d,.027,.20,.24);
  }
  ball(convoy,'!#ffe8b5',0,.36,.44,.13);
  build(convoy);
  dyn.push(t=>{
    const u=(.5-.5*Math.cos(t*.135));
    convoy.position.set(a[0]+dx*(.18+.73*u),a[1]+.22,a[2]+dz*(.18+.73*u));
    convoy.rotation.y=rail.rotation.y+(Math.sin(t*.135)<0?Math.PI:0);
  });
  const aircraft=group(scene);
  ball(aircraft,'#be594f',0,0,0,.36,.32,1.33);
  ball(aircraft,'#315b75',0,.25,.01,.24,.23,.44);
  box(aircraft,'#f1ddbd',0,.055,.05,3.65,.12,.67);
  box(aircraft,'#c56e51',0,.04,-1.08,1.36,.095,.43);
  ball(aircraft,'!#ffe689',0,0,1.22,.13);
  build(aircraft);
  dyn.push(t=>{const a=t*.14;aircraft.position.set(-13+24*Math.cos(a),7+3*Math.sin(a*2),-6+16*Math.sin(a));aircraft.rotation.set(-.10*Math.cos(a*2),Math.atan2(-24*Math.sin(a),16*Math.cos(a)),-.25);});
  // A gliding chain of tiny sky rocks sells scale beyond the interactive islands.
  const floaters=group(scene);
  for(let i=0;i<26;i++){
    const a=i*2.399, d=20+i%7*6, y=-3-i%6*2;
    pebble(floaters,earth[i%earth.length],Math.cos(a)*d,y,Math.sin(a)*d,.7+random()*1.4,1.4+random()*2,.74+random()*1.3);
  }
  build(floaters);dyn.push(t=>floaters.rotation.y=.014*t);
  const starGeo=new T.BufferGeometry(), points=[];
  for(let i=0;i<245;i++){
    const a=random()*tau,y=.05+random()*.92,d=Math.sqrt(1-y*y);
    points.push(150*d*Math.cos(a),150*y,150*d*Math.sin(a));
  }
  starGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const stars=new T.Points(starGeo,new T.PointsMaterial({color:'#e5edff',size:.33,transparent:true,depthWrite:false}));
  scene.add(stars);extras.push(stars);
  const sunMesh=new T.Mesh(new T.SphereGeometry(4.4,22,16),new T.MeshBasicMaterial({color:'#fff0ba'}));
  const moon=new T.Mesh(new T.SphereGeometry(3.0,24,16),new T.MeshBasicMaterial({color:'#d7eaff'}));
  scene.add(sunMesh,moon);extras.push(sunMesh,moon);
  return {roots,clock(hour){
    const s=sunAt(hour);stars.material.opacity=(1-s.day)*.96;
    sunMesh.position.set(s.x*116,s.y*116,-52);sunMesh.visible=s.elevation>-.08;
    moon.position.set(-s.x*105,-s.y*105,-67);moon.visible=s.elevation<.085;
    sunMesh.material.color.set('#fff3c9').lerp(new T.Color('#ffad6d'),s.dusk*.8);
  },tick(t){for(const f of dyn)f(t);for(const n of nodes){
    const d=drift(n,t);roots[n.i].position.set(n.x+d[0],n.y+d[1],n.z+d[2]);
  }},dispose(){
    for(const o of extras){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose();}
    kit.dispose();
  }};
}
