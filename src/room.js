import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { rooms,roomAt,movePlayer } from './house-world';
import {createFlatHouse} from './flat-house';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildAtelier } from './interior/atelier';
import { atelierTexture } from './interior/atelier-textures';
import { drawLettering } from './interior/atelier-lettering';

export const HOME_CAMERA=[13,14,17];
export const HOME_TARGET=[0,.4,0];
export function createRoom(host,projects,onSelect,onHover,onError,onStatus=()=>{}) {
  let renderer,dirty=true,disposed=false,paused=false;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{onError();return createFlatHouse(host,projects,onSelect,onHover,onStatus);}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;
  renderer.setClearColor(0xeee9e0,0);host.appendChild(renderer.domElement);
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','집 안 둘러보기. WASD 또는 방향키로 이동, E로 가까운 사물 열기. 드래그 회전, 스크롤 확대.');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,100);
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.enablePan=false;
  // Wheel and pinch update OrbitControls outside the animation frame.
  // Its change event must invalidate the canvas even if the next update is idle.
  const invalidate=()=>{dirty=true;};controls.addEventListener('change',invalidate);
  controls.minDistance=6;controls.maxDistance=38;controls.minPolarAngle=.35;controls.maxPolarAngle=1.25;
  controls.minAzimuthAngle=-.1;controls.maxAzimuthAngle=1.5;
  let cameraTween=null,homeView=true;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function view(target,offset,instant=false){
    const t=new THREE.Vector3(...target),p=t.clone().add(new THREE.Vector3(...offset));
    if(instant||reducedMotion){controls.target.copy(t);camera.position.copy(p);cameraTween=null;controls.update();dirty=true;}
    else cameraTween={from:camera.position.clone(),to:p,fromTarget:controls.target.clone(),toTarget:t,start:performance.now()};
  }
  const reset=()=>{const fit=Math.max(1,1.3/camera.aspect);controls.maxDistance=Math.max(38,Math.hypot(...HOME_CAMERA)*fit+2);view(HOME_TARGET,[HOME_CAMERA[0]*fit,(HOME_CAMERA[1]-.4)*fit,HOME_CAMERA[2]*fit],true);homeView=true;};reset();
  const hemi=new THREE.HemisphereLight(0xfff3d7,0xadadab,2.0);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffedd2,2.6);sun.position.set(4.7,11,9.4);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,far:35});sun.shadow.normalBias=.023;sun.shadow.bias=-.00015;scene.add(sun);
  const bounce=new THREE.DirectionalLight(0xb5dde8,.38);bounce.position.set(-5,3,-4);scene.add(bounce);
  const materials=new Map(),textures=[];
  function mat(color,extra={}){const key=color+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.85,...extra}));return materials.get(key);}
  const wood=mat('#a77955'),dark=mat('#253e40'),cream=mat('#e7cfac'),white=mat('#f6eece'),brass=mat('#bc945c',{roughness:.48,metalness:.30});
  function box(w,h,d,x,y,z,m,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function softBox(w,h,d,r,x,y,z,m,parent=scene){const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,h/2-.0001,w/2-.0001,d/2-.0001)),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function sphere(r,x,y,z,m,parent=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
  function cylinder(r1,r2,h,x,y,z,m,parent=scene){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function sign(text,x,y,z,w=1.5,h=.3,parent=scene,bg='#f6f3e9',fg='#344e45'){
    const c=document.createElement('canvas');c.height=192;c.width=Math.round(c.height*w/h);const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg;
    drawLettering(ctx,text,c.width/2,c.height/2,c.width-62,92);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;textures.push(t);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(x,y,z);parent.add(o);return o;
  }
  const atelier=buildAtelier(scene,textures);
  const avatarTexture=new THREE.TextureLoader().load(import.meta.env.BASE_URL+'avatar.png',()=>{if(!disposed)dirty=true;});
  avatarTexture.colorSpace=THREE.SRGBColorSpace;textures.push(avatarTexture);
  const portrait=new THREE.Mesh(new THREE.PlaneGeometry(.69,.70),new THREE.MeshBasicMaterial({map:avatarTexture}));
  portrait.position.set(-1.75,2.245,-4.778);scene.add(portrait);
  function display(paint,w,h,x,y,z,parent){
    const texture=atelierTexture(512,288,paint);textures.push(texture);
    const surface=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
    surface.position.set(x,y,z);parent.add(surface);
  }
  // Project objects remain data-driven.
  const targets=[],interactionPoints=[],projectSigns=[];
  projects.forEach((p,i)=>{
    const g=new THREE.Group();g.position.set(...(p.position||[-3+i,1.3,-3.8]));g.userData.project=p.id;scene.add(g);
    if(p.kind==='monitor'){
      softBox(1.64,.99,.16,.069,0,.4,0,dark,g);softBox(1.53,.873,.043,.020,0,.412,.079,brass,g);
      softBox(.13,.35,.12,.037,0,-.2,0,dark,g);softBox(.61,.055,.36,.024,0,-.264,.016,dark,g);
      display((ctx,w,h)=>{
        ctx.fillStyle='#192d43';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#a6dbe6';drawLettering(ctx,'COMPANY LENS',35,43,441,27,'left');
        ctx.fillStyle='#6cabb4';drawLettering(ctx,'EMPLOYMENT / TREND EXPLORER',36,76,440,11,'left');
        ctx.lineWidth=1.5;ctx.strokeStyle='#527289';
        for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(35,112+i*40);ctx.lineTo(475,112+i*40);ctx.stroke();}
        for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#507ec7':'#60b2bb';const v=[48,67,58,83,104,92,126,123][i];ctx.fillRect(54+i*51,233-v,31,v);}
        ctx.strokeStyle='#e7be76';ctx.lineWidth=4;ctx.beginPath();
        [62,80,69,99,113,100,133,146].forEach((v,i)=>i?ctx.lineTo(69+i*51,232-v):ctx.moveTo(69,232-v));ctx.stroke();
        ctx.fillStyle='#b8d1cc';drawLettering(ctx,'JAN',55,258,90,9,'left');drawLettering(ctx,'AUG',415,258,62,9,'left');
      },1.444,.795,0,.412,.104,g);
      sphere(.019,.66,-.041,.088,mat('#9edcbc',{emissive:'#9edcbc',emissiveIntensity:.46}),g);
    }else if(p.kind==='pokeball'||p.kind==='dex'){
      // Red/white hemispheres, a black equator and a round front button.
      for(const [start,color] of [[0,'#d9574b'],[Math.PI/2,'#faf5e9']]){
        const shell=new THREE.Mesh(new THREE.SphereGeometry(.48,32,20,0,Math.PI*2,start,Math.PI/2),mat(color,{roughness:.35}));
        shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
      }
      cylinder(.485,.485,.055,0,0,0,dark,g);
      const rim=cylinder(.14,.14,.055,0,0,.47,dark,g);rim.rotation.x=Math.PI/2;
      const button=cylinder(.102,.102,.045,0,0,.51,white,g);button.rotation.x=Math.PI/2;
      const center=cylinder(.066,.066,.012,0,0,.54,mat('#e5e9df'),g);center.rotation.x=Math.PI/2;
      cylinder(.18,.22,.17,0,-.55,0,dark,g);cylinder(.32,.32,.07,0,-.64,0,brass,g);
      sign('POGO ATLAS',0,-.83,.42,1,.17,g,'#f6f3e9','#397a70');
    }else{
      softBox(1.16,.98,.135,.049,0,0,0,wood,g);
      softBox(1.056,.863,.03,.014,0,0,.074,cream,g);
      ['#2b609f','#157575','#da603c','#8054a5','#b84b7b','#7e8791'].forEach((col,n)=>{
        softBox(.245,.238,.058,.029,-.31+n%3*.31,.17-Math.floor(n/3)*.32,.112,mat(col),g);
        box(.096,.017,.009,-.38+n%3*.31,.235-Math.floor(n/3)*.32,.145,white,g);
      });
      for(const x of [-.41,.41])softBox(.12,.46,.26,.05,x,-.33,-.111,dark,g);
    }
    projectSigns.push(sign(p.roomLabel||p.name,0,1.05,.13,p.id==='design'?1.65:1.5,.28,g,'#263e43','#fffaf0'));targets.push(g);
    interactionPoints.push({id:p.id,x:g.position.x,z:g.position.z});
  });
  const game=new THREE.Group();game.position.set(1.85,.75,3.5);game.userData.project='game';scene.add(game);
  // A living-room TV, console tower and controller on a low cabinet.
  softBox(1.8,.46,.9,.084,0,-.48,0,wood,game);softBox(1.64,.26,.058,.027,0,-.47,.444,cream,game);
  for(const x of [-.37,.37])softBox(.17,.032,.064,.015,x,-.44,.496,brass,game);
  for(const x of [-.72,.72])box(.09,.16,.65,x,-.69,0,dark,game);
  softBox(1.75,.98,.16,.076,0,.38,-.126,dark,game);
  softBox(1.64,.867,.05,.024,0,.394,-.043,brass,game);
  display((ctx,w,h)=>{
    ctx.fillStyle='#1a3c4b';ctx.fillRect(0,0,w,h);
    for(let y=1;y<h;y+=6){ctx.fillStyle='#85aeb126';ctx.fillRect(0,y,w,1);}
    ctx.strokeStyle='#85bbb380';ctx.lineWidth=2;ctx.strokeRect(18,16,w-36,h-32);
    ctx.fillStyle='#accaaa';drawLettering(ctx,'E / POCKET',w/2,67,360,19);
    ctx.fillStyle='#f2d186';drawLettering(ctx,'PLAY',w/2,143,316,62);
    ctx.fillStyle='#c1e1ce';drawLettering(ctx,'▶  12 GAMES READY',w/2,214,352,15);
    for(const [x,y] of [[107,117],[130,187],[400,108],[379,190]]){ctx.fillRect(x,y-8,2,16);ctx.fillRect(x-7,y-1,16,2);}
  },1.548,.797,0,.393,-.015,game);
  box(.12,.17,.12,0,-.18,-.12,dark,game);box(.55,.035,.3,0,-.26,-.1,dark,game);
  box(.21,.46,.34,.64,-.03,.2,white,game);box(.055,.42,.35,.64,-.03,.21,dark,game);box(.01,.25,.015,.676,.01,.391,mat('#8fd6da',{emissive:'#8fd6da',emissiveIntensity:.7}),game);
  const controller=new THREE.Group();controller.position.set(-.48,-.22,.25);game.add(controller);
  const grip=sphere(.105,-.12,0,0,white,controller);grip.scale.set(.8,.42,1);const grip2=sphere(.105,.12,0,0,white,controller);grip2.scale.set(.8,.42,1);box(.24,.06,.13,0,.01,-.015,white,controller);
  for(const x of [-.065,.065])sphere(.025,x,.05,.025,dark,controller);box(.065,.012,.02,-.12,.048,-.035,dark,controller);box(.02,.012,.065,-.12,.048,-.035,dark,controller);sphere(.018,.125,.05,-.035,mat('#c38368'),controller);
  targets.push(game);interactionPoints.push({id:'game',x:1.85,z:3.5});
  // Round, clean-shaven little character with rosy cheeks and a black cap.
  const player=new THREE.Group();player.visible=!new URLSearchParams(window.location.search).has('capture');scene.add(player);player.position.set(.5,0,1.7);
  const skin=mat('#f1be9e'),navy=mat('#293f54'),black=mat('#252b30'),blush=mat('#ed9b91');
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.32,28),new THREE.MeshBasicMaterial({color:'#394b36',transparent:true,opacity:.18,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.09;player.add(shadow);
  const body=new THREE.Group();player.add(body);cylinder(.25,.29,.52,0,.81,0,navy,body);
  const head=sphere(.31,0,1.3,0,skin,body);head.scale.set(1,.94,.92);
  for(const x of [-.105,.105]){
    const eye=sphere(.028,x,1.33,.264,black,body);eye.scale.y=1.18;
    sphere(.009,x-.006,1.343,.288,white,body);
    const cheek=sphere(.052,x*1.65,1.235,.238,blush,body);cheek.scale.set(1,.5,.22);
    sphere(.055,Math.sign(x)*.3,1.29,0,skin,body);
  }
  sphere(.028,0,1.265,.287,skin,body);
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.044,.009,8,16,Math.PI),black);smile.rotation.z=Math.PI;smile.position.set(0,1.23,.272);body.add(smile);
  const cap=sphere(.32,0,1.47,-.005,black,body);cap.scale.set(1,.5,.94);const brim=box(.44,.035,.19,0,1.46,.225,black,body);brim.rotation.x=.08;
  const limbs=[];
  for(const x of [-.15,.15]){const leg=new THREE.Group();leg.position.set(x,.56,0);body.add(leg);box(.16,.39,.17,0,-.2,0,mat('#667579'),leg);box(.18,.1,.28,0,-.43,.045,black,leg);limbs.push(leg);}
  for(const x of [-.32,.32]){const arm=new THREE.Group();arm.position.set(x,1.04,0);body.add(arm);cylinder(.085,.08,.17,0,-.08,0,navy,arm);cylinder(.065,.06,.27,0,-.29,0,skin,arm);limbs.push(arm);}
  const nameplate=sign('LOUIS KIM',0,1.83,0,.8,.17,player,'#f6f3e9','#344e45');
  let position={x:.5,z:1.7},keys=new Set(),pad={x:0,z:0},nearby=null,lastStatus='',lastTime=performance.now(),walk=0;
  const status=()=>{const point=interactionPoints.map(p=>({...p,d:Math.hypot(p.x-position.x,p.z-position.z)})).sort((a,b)=>a.d-b.d)[0];nearby=point&&point.d<2?point.id:null;
    const payload={room:roomAt(position.x,position.z),x:Number(position.x.toFixed(2)),z:Number(position.z.toFixed(2)),nearby};const key=JSON.stringify(payload);if(key!==lastStatus){lastStatus=key;onStatus(payload);}};
  const stop=()=>{keys.clear();pad={x:0,z:0};};
  const interact=()=>{if(!paused&&nearby)onSelect(nearby);};
  function keydown(e){if(paused||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;
    const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);}if(k==='e'&&!e.repeat)interact();}
  function keyup(e){keys.delete(e.key.toLowerCase());}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',stop);
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
  function hit(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(targets,true);if(!hits.length)return null;let o=hits[0].object;while(o&&!o.userData.project)o=o.parent;return o?.userData.project;}
  const move=e=>{const id=hit(e);canvas.style.cursor=id?'pointer':'grab';onHover(id);};const start=e=>{down=[e.clientX,e.clientY];};
  const end=e=>{if(!paused&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){const id=hit(e);if(id)onSelect(id);}down=null;};
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',start);canvas.addEventListener('click',end);
  const cancelTween=()=>{cameraTween=null;homeView=false;};controls.addEventListener('start',cancelTween);
  const resize=()=>{dirty=true;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();if(homeView)reset();};const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let frame,visible=true,lastReport=0;
  function draw(now){frame=requestAnimationFrame(draw);const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;if(!visible)return;
    if(cameraTween){const t=Math.min((now-cameraTween.start)/650,1),e=1-Math.pow(1-t,3);camera.position.lerpVectors(cameraTween.from,cameraTween.to,e);controls.target.lerpVectors(cameraTween.fromTarget,cameraTween.toTarget,e);dirty=true;if(t===1)cameraTween=null;}
    let sx=pad.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),sz=pad.z+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
    if(!paused&&(sx||sz)){
      const forward=controls.target.clone().sub(camera.position);forward.y=0;forward.normalize();const right=new THREE.Vector3(-forward.z,0,forward.x);const direction=right.multiplyScalar(sx).add(forward.multiplyScalar(-sz)).normalize();
      const next=movePlayer(position,direction.x*dt*2.5,direction.z*dt*2.5);const moved=Math.hypot(next.x-position.x,next.z-position.z)>.0001;if(moved&&!homeView&&!cameraTween){const delta=new THREE.Vector3(next.x-position.x,0,next.z-position.z);camera.position.add(delta);controls.target.add(delta);}
      position=next;player.position.set(position.x,0,position.z);
      if(moved){walk+=dt*10;player.rotation.y=Math.atan2(direction.x,direction.z);limbs.forEach((limb,i)=>limb.rotation.x=Math.sin(walk)*(i%2?-.4:.4));body.position.y=reducedMotion?0:Math.abs(Math.sin(walk))*.025;renderer.shadowMap.needsUpdate=true;dirty=true;}
    }else if(limbs.some(l=>l.rotation.x!==0)){limbs.forEach(l=>l.rotation.x=0);body.position.y=0;renderer.shadowMap.needsUpdate=true;dirty=true;}
    // Keep the name tag legible as the character turns.
    nameplate.quaternion.copy(player.quaternion.clone().invert().multiply(camera.quaternion));
    for(const label of projectSigns)label.quaternion.copy(camera.quaternion);
    if(now-lastReport>100){status();lastReport=now;}
    const changed=controls.update();if(changed||dirty){renderer.render(scene,camera);dirty=false;}
  }
  status();frame=requestAnimationFrame(draw);
  const visibility=()=>{visible=!document.hidden;stop();lastTime=performance.now();dirty=true;};document.addEventListener('visibilitychange',visibility);
  return {reset,interact,
    setDirection(x,z){pad={x,z};},
    setPaused(value){paused=value;if(value)stop();},
    setRoom(id){homeView=false;const r=rooms.find(r=>r.id===id);if(!r)return;stop();position={x:r.spawn[0],z:r.spawn[1]};player.position.set(position.x,0,position.z);player.rotation.y=.35;renderer.shadowMap.needsUpdate=true;view(r.target,[7,8,10]);status();dirty=true;},
    setNight(value){canvas.dataset.lighting=value?'night':'day';hemi.intensity=value?.98:2;hemi.color.set(value?'#abbded':'#fff3d7');sun.intensity=value?.92:2.6;sun.color.set(value?'#9bb9fa':'#ffedd2');bounce.intensity=value?.22:.38;atelier.setNight(value);dirty=true;},
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.removeEventListener('change',invalidate);controls.dispose();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('click',end);scene.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();canvas.remove();}
  };
}
