import * as T from 'three';
import {paintCourier} from '../courier.js';
import {makeDiorama} from './diorama.js';
import {populateExpedition} from './expedition-scene.js';
import {nodes,entry,courtyard,spawn,spans,drift,region,surface,walkExpedition,nearbyTrip,nearbyGate,transitPos,localHour,sunAt} from './expedition-terrain.js';

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi)), approach=(a,b,k)=>a+(b-a)*k;
const arrows=['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'];
const viewCenter=new T.Vector3(0,-.25,3);
export function createMap(host,pins,cursor,{start,doorReturn,onVisit,onStatus,onFallback,onClock}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capture=new URLSearchParams(location.search).get('capture')==='sky';
  const canvas=document.createElement('canvas');host.appendChild(canvas);
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','구름섬. WASD로 걷고, 드래그로 시점을 돌리고, E로 장소나 차원문에 들어갑니다.');
  const scene=new T.Scene();scene.fog=new T.FogExp2('#c7e8ee',.0053);
  const walkCamera=new T.PerspectiveCamera(57,1,.15,245), atlas=new T.OrthographicCamera(-1,1,1,-1,.15,250);
  const hemi=new T.HemisphereLight('#fff3da','#a2b9da',1.56), light=new T.DirectionalLight('#fff3dd',2.15);
  scene.add(hemi,light,light.target);light.castShadow=true;light.shadow.mapSize.set(2048,2048);
  Object.assign(light.shadow.camera,{left:-37,right:37,top:33,bottom:-33,near:.1,far:135});light.shadow.normalBias=.064;light.shadow.bias=-.0003;
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:capture});
  let renderer,terrain,model,ctx,plates={};
  if(gl){
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:capture});
    renderer.setPixelRatio(Math.min(devicePixelRatio,host.clientWidth<700?1.20:1.55));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
    renderer.toneMapping=T.NeutralToneMapping;
    terrain=populateExpedition(scene);model=makeDiorama(scene,capture,{expedition:true});
    model.player.traverse(n=>n.castShadow=false);
  }else{
    ctx=canvas.getContext('2d');onFallback();
    for(const key of ['day','dusk','night']){
      const img=new Image();img.onload=()=>dirty=true;img.src=import.meta.env.BASE_URL+'sky-expedition-'+key+'.webp';plates[key]=img;
    }
  }
  let position=doorReturn||start!=='house'?entry(start):{...spawn};
  let mode=doorReturn?'walk':'view',detail=null, zf=1,yaw=doorReturn?0:-.24,pitch=.27,atlasYaw=.20;
  let t=0,hour=11,clockMode='day',clockShift=0,lightHour=-100,clockStamp='',forceSky=false,transfer=null,blockGate=null,notice='';
  let last=performance.now(), frame=0, lastDraw=0, visible=true, paused=false, dirty=true,w=1,h=1,fit=1,step=0,facing=1,lastState='';
  const target=new T.Vector3(),eye=new T.Vector3(),mark=new T.Vector3(),desired=new T.Vector3(),lookAt=new T.Vector3(),ray=new T.Raycaster();
  const keys=new Set(), signal=new AbortController();
  let pad=[0,0],pointer=null;
  const on=(el,n,fn,opts)=>el.addEventListener(n,fn,{...opts,signal:signal.signal});
  function resize(){
    w=host.clientWidth||1;h=host.clientHeight||1;fit=Math.min(w/(w<640?72:69),h/43);
    if(renderer)renderer.setSize(w,h);
    else{canvas.width=Math.round(w*2);canvas.height=Math.round(h*2);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(2,0,0,2,0,0);}
    walkCamera.aspect=w/h;walkCamera.updateProjectionMatrix();dirty=true;
  }
  function lighting(){
    const s=sunAt(hour);
    const phase=s.day<.34?'night':s.dusk>.29?'dusk':'day';
    host.dataset.skyPhase=phase;canvas.dataset.lighting=phase;
    const q=new T.Color('#102343').lerp(new T.Color('#a9dbe9'),s.day).lerp(new T.Color('#f2a886'),s.dusk*.45);
    scene.fog.color.copy(q);
    hemi.intensity=.62+s.day*1.15;
    hemi.color.set('#9bb8ff').lerp(new T.Color('#faf4e0'),s.day);
    light.intensity=.49+s.day*1.61;
    light.color.set('#99acfa').lerp(new T.Color('#fff2cd'),s.day).lerp(new T.Color('#ff9a62'),s.dusk*.79);
    light.position.set(s.x*(s.elevation<0?-63:63),Math.max(13,Math.abs(s.y)*66),s.z*(s.elevation<0?-65:65));
    model?.setNight(s.day<.42);terrain?.clock(hour);
    if(renderer)renderer.shadowMap.needsUpdate=true;
    lightHour=hour;dirty=true;
  }
  function view(dt){
    const shot=detail&&nodes.find(n=>n.id===detail);
    const follow=mode==='walk'&&renderer&&!capture;
    if(follow){
      const distance=8.1/zf,dx=Math.sin(yaw),dz=Math.cos(yaw);
      // Avoid putting the camera under the deck or inside a raised shelf.
      eye.set(position.x+dx*distance,position.y+1.55+distance*pitch,position.z+dz*distance);
      const local=surface(eye.x,eye.z,reduced?0:t);
      if(local!==null)eye.y=Math.max(eye.y,local+1.5);
      lookAt.set(position.x-dx*5.55,position.y+1.05,position.z-dz*5.55);
      const k=forceSky||reduced?1:Math.min(1,dt*12);
      walkCamera.position.lerp(eye,k);target.lerp(lookAt,k);walkCamera.lookAt(target);walkCamera.updateMatrixWorld();
      host.toggleAttribute('data-closeup',true);return walkCamera;
    }
    const shotZoom=shot&&!capture?(ctx?1.40:2.7):1;
    const a=renderer?atlasYaw:.20;
    const zoom=shotZoom*zf,ratio=fit*zoom;
    desired.copy(shot?new T.Vector3(shot.x,shot.y+1,shot.z):viewCenter);
    if(!renderer&&mode==='walk')desired.set(position.x,position.y+.67,position.z);
    target.lerp(desired,forceSky||reduced||capture?1:Math.min(1,dt*9));
    atlas.position.set(66*Math.sin(a),43,66*Math.cos(a)).add(target);
    atlas.lookAt(target);atlas.left=-w/ratio/2;atlas.right=-atlas.left;
    atlas.top=h/ratio/2;atlas.bottom=-atlas.top;
    atlas.updateProjectionMatrix();atlas.updateMatrixWorld();
    host.toggleAttribute('data-closeup',Boolean(shot)||mode==='walk');
    return atlas;
  }
  function project(el,x,y,z,c){
    if(!el)return;
    mark.set(x,y,z).project(c);
    el.style.left=(mark.x+1)*50+'%';el.style.top=(1-mark.y)*50+'%';
    el.hidden=Math.abs(mark.x)>.98||Math.abs(mark.y)>.98||mark.z>1;
  }
  function draw(c){
    const walking=mode==='walk';
    for(const n of nodes){
      const d=drift(n,reduced?0:t);
      project(pins.get(n.id),n.x+d[0],n.y+d[1]+(n.i===0?.65:.10),n.z+d[2]+n.r*.36,c);
    }
    project(cursor,position.x,position.y+2.1,position.z,c);
    if(renderer)renderer.render(scene,c);
    else{
      ctx.clearRect(0,0,w,h);
      const p=plates[host.dataset.skyPhase]||plates.day, f=(fit/(Math.min(1460/69,940/43)))*(zf*(detail?1.4:1));
      mark.copy(viewCenter).project(c);
      if(p.complete&&p.naturalWidth)ctx.drawImage(p,(mark.x+1)*w/2-730*f,(1-mark.y)*h/2-470*f,1460*f,940*f);
      mark.set(position.x,position.y,position.z).project(c);
      paintCourier(ctx,(mark.x+1)*w/2,(1-mark.y)*h/2,walking?31:24,Math.sin(step),facing);
    }
  }
  function clock(m,value){
    clockMode=m;clockShift=t;
    if(m==='manual')hour=value;
    if(m==='cycle')hour=Number.isFinite(value)?value:hour;
    if(m==='day')hour=11;
    if(m==='night')hour=23;
    if(m==='local')hour=localHour();
    lighting();
  }
  function updateClock(){
    if(clockMode==='cycle')hour=(hour+(t-clockShift)*.20)%24;
    if(clockMode==='local')hour=localHour();
    clockShift=t;
    if(Math.abs(hour-lightHour)>.08)lighting();
    const total=Math.floor(hour*60+1e-4), stamp=[clockMode,total].join(':');
    if(stamp!==clockStamp){clockStamp=stamp;onClock?.(hour);}
  }
  function stop(){keys.clear();pad=[0,0];pointer=null;}
  function setMode(m){if(mode!==m){mode=m;forceSky=true;zf=1;detail=null;dirty=true;}}
  function look(id){setMode('view');detail=id;forceSky=true;zf=1;dirty=true;}
  function startWalk(id){
    position=id==='steps'?{...courtyard}:id?entry(id):{...spawn};
    if(!id)yaw=-.24;
    else if(id==='steps')yaw=0;
    else if(id==='house'||id==='railway'||id==='garden')yaw=.04;
    else yaw=.25;
    const n=id&&nodes.find(n=>n.id===id),d=n?drift(n,reduced?0:t):[0,0,0];
    position.x+=d[0];position.y+=d[1];position.z+=d[2];
    if(model)model.player.rotation.y=yaw+Math.PI;
    stop();blockGate=null;transfer=null;setMode('walk');forceSky=true;
  }
  function visit(id){if(paused||!nodes.some(s=>s.id===id))return;stop();onVisit(id);}
  function trigger(trip){
    if(transfer)return;
    transfer={trip,from:{...position},at:t};notice=trip.name;dirty=true;
    host.dataset.travel=trip.kind;
  }
  function interact(){
    if(paused||transfer)return;
    if(mode==='view'&&detail){visit(detail);return;}
    const portal=nearbyTrip(position,reduced?0:t),here=nearbyGate(position,reduced?0:t);
    if(portal)trigger(portal);
    else if(here)visit(here.id);
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(paused||!visible||document.hidden){last=now;return;}
    const dt=Math.min(.055,(now-last)*.001);last=now;
    const old=reduced?0:t;t+=dt;
    const worldTime=reduced?0:t;
    updateClock();
    let moving=false,heading=null;
    if(transfer){
      const {trip,from,at}=transfer,u=clamp((t-at)/(reduced?.14:trip.duration),0,1),[x,y,z]=transitPos(trip,'b',worldTime);
      if(trip.kind==='portal')position=u<.50?{...from}:{x,y,z};
      else position={x:approach(from.x,x,u),y:approach(from.y,y,u)+Math.sin(u*Math.PI)*3.7,z:approach(from.z,z,u)};
      if(trip.kind==='portal'&&u>=.5&&u-dt/(reduced?.14:trip.duration)<.5)forceSky=true;
      if(u===1){transfer=null;notice='';delete host.dataset.travel;blockGate=nearbyTrip(position,worldTime)?.id;}
      dirty=true;
    }else{
      const n=region(position.x,position.z,old);
      if(n?.i===4&&!reduced){
        const a=drift(n,old),b=drift(n,worldTime);
        position={x:position.x+b[0]-a[0],y:position.y+b[1]-a[1],z:position.z+b[2]-a[2]};
      }
      const x=pad[0]+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      const z=pad[1]+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
      if(x||z){
        if(mode!=='walk'){setMode('walk');host.dispatchEvent(new Event('sky-walking'));}
        const speed=dt*5.8/(Math.hypot(x,z)||1), angle=renderer?yaw:0;
        const dx=(x*Math.cos(angle)+z*Math.sin(angle))*speed,dz=(z*Math.cos(angle)-x*Math.sin(angle))*speed;
        const next=walkExpedition(position,dx,dz,worldTime);
        const ux=next.x-position.x,uz=next.z-position.z;
        moving=Boolean(ux||uz);heading=moving?Math.atan2(ux,uz):null;
        if(ux)facing=Math.sign(ux);
        if(moving)step+=dt*12;
        position=next;dirty=true;
        const trip=nearbyTrip(position,worldTime);
        if(!trip)blockGate=null;
        if(trip?.kind==='jump'&&trip.id!==blockGate&&moving)trigger(trip);
      }
    }
    if(!moving)step=0;
    const n=region(position.x,position.z,worldTime),g=nearbyGate(position,worldTime),q=nearbyTrip(position,worldTime);
    const data={x:+position.x.toFixed(2),y:+position.y.toFixed(2),z:+position.z.toFixed(2),stop:n?.id||null,gate:g?.id||null,trip:q?.name||'',notice};
    const stamp=JSON.stringify(data);if(stamp!==lastState){lastState=stamp;onStatus(data);}
    if(!dirty&&(!renderer||now-lastDraw<36||reduced))return;
    if(model){
      terrain.tick(reduced||capture?0:t);model.tick(reduced||capture?0:t);
      model.player.position.set(position.x,position.y,position.z);
      model.pose(t,Math.max(.016,dt),moving,heading,reduced||capture);
    }
    const c=view(Math.max(dt,.015));draw(c);dirty=false;forceSky=false;lastDraw=now;
  }
  on(window,'keydown',e=>{
    if(paused||!visible||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    const k=e.key.toLowerCase();
    if(arrows.includes(k)){e.preventDefault();keys.add(k);}
    if(k==='e'&&!e.repeat)interact();
  });
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  on(window,'blur',stop);on(document,'visibilitychange',stop);
  on(canvas,'pointerdown',e=>{if(!paused){canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,turn:0};}});
  on(canvas,'pointermove',e=>{
    if(!pointer||!renderer)return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(mode==='walk'){yaw-=dx*.006;pitch=clamp(pitch+dy*.007,.11,.82);}
    else atlasYaw-=dx*.004;
    pointer={x:e.clientX,y:e.clientY,turn:pointer.turn+Math.abs(dx)+Math.abs(dy)};dirty=true;
  });
  on(canvas,'pointerup',e=>{
    if(mode==='view'&&pointer&&pointer.turn<5){
      const r=canvas.getBoundingClientRect();
      ray.setFromCamera({x:(e.clientX-r.left)/w*2-1,y:1-(e.clientY-r.top)/h*2},atlas);
      const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
      const found=p&&region(p.x,p.z,t);if(found)look(found.id);
    }
    pointer=null;
  });
  on(canvas,'pointercancel',stop);
  const setZoom=f=>{zf=clamp(zf*f,.62,2.2);dirty=true;};
  on(canvas,'wheel',e=>{if(!paused&&!e.ctrlKey&&!e.metaKey){e.preventDefault();setZoom(Math.exp(clamp(-e.deltaY*.006,-.44,.44)));}},{passive:false});
  const ro=new ResizeObserver(resize);ro.observe(host);
  const io=new IntersectionObserver(([row])=>{visible=row.isIntersecting;if(!visible)stop();});io.observe(host);
  resize();lighting();forceSky=true;tick(last);
  return {look,visit,startWalk,interact,setZoom,setMode,setClock:clock,reset(){look(null);atlasYaw=.20;},setDirection(x,z){pad=[x,z];},setPaused(value){paused=value;if(paused)stop();else dirty=true;},dispose(){cancelAnimationFrame(frame);signal.abort();ro.disconnect();io.disconnect();model?.dispose();terrain?.dispose();light.shadow.dispose();renderer?.dispose();canvas.remove();}};
}
