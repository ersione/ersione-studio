import * as T from 'three';
import {paintCourier} from '../courier.js';
import {makeDiorama} from './diorama.js';
import {populateExpedition} from './expedition-scene.js';
import {nodes,entry,courtyard,spawn,spans,drift,region,surface,transit,walkExpedition,nearbyTrip,nearbyGate,transitPos,localHour} from './expedition-terrain.js';

import {advanceSkyClock,celestial} from './sky-clock.js';
import {placeIslandPins} from './pin-layout.js';
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi)), approach=(a,b,k)=>a+(b-a)*k;
const arrows=['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'];
const viewCenter=new T.Vector3(-.80,-.4,3);
export function createMap(host,pins,cursor,{start,doorReturn,onVisit,onStatus,onFallback,onClock,onDialogue}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capture=new URLSearchParams(location.search).get('capture')==='sky';
  const canvas=document.createElement('canvas');host.appendChild(canvas);
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','구름섬. WASD로 걷고, 드래그로 시점을 돌리고, E로 장소나 차원문에 들어갑니다.');
  const scene=new T.Scene();scene.fog=new T.FogExp2('#c7e8ee',.0053);
  const walkCamera=new T.PerspectiveCamera(57,1,.15,245), atlas=new T.OrthographicCamera(-1,1,1,-1,.15,250);
  const hemi=new T.HemisphereLight('#fff3da','#a2b9da',1.56), light=new T.DirectionalLight('#fff3dd',2.15);
  const moonlight=new T.DirectionalLight('#a8beff',0);
  for(const lamp of [light,moonlight]){
    scene.add(lamp,lamp.target);lamp.castShadow=true;lamp.shadow.mapSize.set(1536,1536);
    Object.assign(lamp.shadow.camera,{left:-39,right:39,top:36,bottom:-36,near:.1,far:170});lamp.shadow.normalBias=.060;lamp.shadow.bias=-.00025;
  }
  scene.add(hemi);
  const tone=(night,day,twilight,s)=>'#'+new T.Color(night).lerp(new T.Color(day),s.day).lerp(new T.Color(twilight),s.twilight*.59).getHexString();
  const markers=new Map();
  for(const entry of transit){
    const tag=document.createElement('span');tag.className='transit-tag';tag.dataset.kind=entry.kind;
    tag.textContent=(entry.kind==='portal'?'◇ ':'↑ ')+entry.name;tag.hidden=true;
    host.appendChild(tag);markers.set(entry.id,tag);
  }
  const prompt=document.createElement('button');prompt.type='button';prompt.className='interaction-prompt';
  prompt.innerHTML='<kbd>E</kbd><span></span>';prompt.hidden=true;host.appendChild(prompt);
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
  let t=0,hour=14.25,clockMode='cycle',clockPlaying=true,clockShift=0,lightHour=-100,clockStamp='',forceSky=false,transfer=null,blockGate=null,notice='',dialogue=null,flashUntil=0,arrivalFx=null;
  let last=performance.now(), frame=0, lastDraw=0, visible=true, paused=false, dirty=true,w=1,h=1,fit=1,step=0,facing=1,lastState='';
  const target=new T.Vector3(),eye=new T.Vector3(),mark=new T.Vector3(),desired=new T.Vector3(),lookAt=new T.Vector3(),ray=new T.Raycaster();
  const keys=new Set(), signal=new AbortController();
  let pad=[0,0],pointer=null,lastLayout='';
  const on=(el,n,fn,opts)=>el.addEventListener(n,fn,{...opts,signal:signal.signal});
  function resize(){
    w=host.clientWidth||1;h=host.clientHeight||1;fit=Math.min(w/(w<640?86:79),h/53);
    if(renderer)renderer.setSize(w,h);
    else{canvas.width=Math.round(w*2);canvas.height=Math.round(h*2);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(2,0,0,2,0,0);}
    walkCamera.aspect=w/h;walkCamera.updateProjectionMatrix();dirty=true;
  }
  function lighting(){
    const s=celestial(hour),phase=s.day<.22?'night':s.twilight>.48?'dusk':'day';
    host.dataset.skyPhase=phase;canvas.dataset.lighting=phase;
    host.style.setProperty('--sky-top',tone('#060d22','#61a9ce','#5f548f',s));
    host.style.setProperty('--sky-mid',tone('#192e55','#a5d6e7','#dc8292',s));
    host.style.setProperty('--sky-horizon',tone('#455f84','#e8f2ed','#ffd0a2',s));
    scene.fog.color.set(tone('#314b78','#b0e4eb','#ef9f9b',s));
    hemi.intensity=.43+s.day*1.26;
    hemi.color.set('#b5c8ff').lerp(new T.Color('#faf4e0'),s.day);
    light.intensity=s.sunLight;
    light.color.set('#fff4dc').lerp(new T.Color('#ff974f'),s.twilight*.75);
    moonlight.intensity=s.moonLight*1.17;
    light.position.fromArray(s.sun);moonlight.position.fromArray(s.moon);
    light.visible=s.sunLight>.002;moonlight.visible=s.moonLight>.002;
    model?.setNight(s.day<.38);terrain?.clock(hour);
    if(renderer)renderer.shadowMap.needsUpdate=true;
    lightHour=hour;dirty=true;
  }
  function view(dt){
    const shot=detail&&nodes.find(n=>n.id===detail);
    const follow=mode==='walk'&&renderer&&!capture;
    if(follow){
      const distance=8.1/zf,dx=Math.sin(yaw),dz=Math.cos(yaw);
      // Avoid putting the camera under the deck or inside a raised shelf.
      eye.set(position.x+dx*distance,position.y+1.55+distance*.27,position.z+dz*distance);
      const local=surface(eye.x,eye.z,reduced?0:t);
      if(local!==null)eye.y=Math.max(eye.y,local+1.5);
      lookAt.set(position.x-dx*5.55,position.y+1.05+(.27-pitch)*10.2,position.z-dz*5.55);
      const k=forceSky||reduced?1:Math.min(1,dt*12);
      walkCamera.position.lerp(eye,k);target.lerp(lookAt,k);walkCamera.lookAt(target);walkCamera.updateMatrixWorld();
      host.toggleAttribute('data-closeup',true);return walkCamera;
    }
    const shotZoom=shot&&!capture?(ctx?1.40:2.7):1;
    const a=renderer?atlasYaw:.20;
    const zoom=shotZoom*zf,ratio=fit*zoom;
    desired.copy(shot?new T.Vector3(shot.x,shot.y+1,shot.z):viewCenter);
    if(!renderer&&mode==='walk')desired.set(position.x,position.y+.67,position.z);
    target.lerp(desired,forceSky||reduced||capture||(!shot&&mode==='view')?1:Math.min(1,dt*9));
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
    const chartLabels=!walking&&!detail;
    const layoutKey=[chartLabels,w,h,zf,atlasYaw].join(':');
    if(layoutKey!==lastLayout){
      lastLayout=layoutKey;
      if(!chartLabels){for(const pin of pins.values())pin.hidden=true;}
      else{
        const rows=[];
        for(const n of nodes){
          const el=pins.get(n.id);if(!el)continue;
          // The chart names locations; scenery drifts underneath a stable control.
          el.hidden=false;
          mark.set(n.x,n.y+(n.i===0?.65:.10),n.z+n.r*.36).project(c);
          rows.push({id:n.id,x:(mark.x+1)*w/2,y:(1-mark.y)*h/2,width:el.offsetWidth,height:el.offsetHeight});
        }
        const area=host.getBoundingClientRect();
        const overlay=host.closest('.archipelago');
        const obstacles=Array.from(overlay?.querySelectorAll('.launch-card,.view-toggle,.sky-tools,.world-heading>div,.stamp-pill')??[]).flatMap(el=>{
          const box=el.getBoundingClientRect();
          return box.width&&box.height?[{left:box.left-area.left,right:box.right-area.left,top:box.top-area.top,bottom:box.bottom-area.top}]:[];
        });
        for(const {id,x,y} of placeIslandPins(rows,w,h,obstacles)){
          const el=pins.get(id);
          el.style.left=x+'px';el.style.top=y+'px';
        }
      }
    }
    project(cursor,position.x,position.y+2.1,position.z,c);
    const worldTime=reduced?0:t;
    const close=nearbyTrip(position,worldTime),gate=nearbyGate(position,worldTime);
    for(const item of transit){
      const el=markers.get(item.id),[x,y,z]=transitPos(item,'a',worldTime);
      project(el,x,y+3+(item.kind==='portal'?.65:0),z,c);
      el.hidden=el.hidden||!walking||Math.hypot(x-position.x,z-position.z)>16||close?.id===item.id||Boolean(transfer||dialogue);
    }
    if(walking&&!transfer&&!dialogue&&(close||gate)){
      const [x,y,z]=close?transitPos(close,'a',worldTime):[gate.g[0]+drift(gate,worldTime)[0],gate.g[1]+drift(gate,worldTime)[1],gate.g[2]+drift(gate,worldTime)[2]];
      project(prompt,x,y+(close?.kind==='portal'?3.1:2.8),z,c);
      if(prompt.hidden){prompt.hidden=false;prompt.style.left='50%';prompt.style.top='66%';}
      prompt.querySelector('span').textContent=close?(close.kind==='portal'?close.name+' 열기':close.name+' 타기'):gate.name+' · 대화';
    }else prompt.hidden=true;
    if(renderer){terrain.orient(c,reduced?0:t);renderer.render(scene,c);if(capture)canvas.dataset.renderedHour=hour.toFixed(2);}
    else{
      ctx.clearRect(0,0,w,h);
      const f=(fit/(Math.min(1460/79,940/53)))*(zf*(detail?1.4:1));
      mark.copy(viewCenter).project(c);
      const cel=celestial(hour),mix=cel.twilight*.84;
      for(const [plate,opacity] of [[plates.night,1],[plates.day,cel.day],[plates.dusk,mix]]){
        ctx.globalAlpha=opacity;
        if(plate?.complete&&plate.naturalWidth)ctx.drawImage(plate,(mark.x+1)*w/2-730*f,(1-mark.y)*h/2-470*f,1460*f,940*f);
      }
      ctx.globalAlpha=1;
      mark.set(position.x,position.y,position.z).project(c);
      paintCourier(ctx,(mark.x+1)*w/2,(1-mark.y)*h/2,walking?31:24,Math.sin(step),facing);
    }
  }
  function clock(source,value,playing=true){
    clockMode=source;clockPlaying=playing;clockShift=t;
    if(Number.isFinite(value))hour=value;
    if(source==='local'&&playing)hour=localHour();
    lighting();
  }
  function updateClock(){
    hour=advanceSkyClock(hour,t-clockShift,{source:clockMode,playing:clockPlaying},localHour());
    clockShift=t;
    if(Math.abs(hour-lightHour)>.029)lighting();
    const total=Math.floor(hour*60+1e-4), stamp=[clockMode,total,clockPlaying].join(':');
    if(stamp!==clockStamp){clockStamp=stamp;onClock?.(hour);}
  }
  function stop(){keys.clear();pad=[0,0];pointer=null;}
  function setMode(m){if(mode!==m){dismiss();mode=m;forceSky=true;zf=1;detail=null;dirty=true;}}
  function look(id){setMode('view');detail=id;forceSky=true;zf=1;dirty=true;}
  function startWalk(id){
    dismiss();pitch=.27;
    position=id==='steps'?{...courtyard}:id?entry(id):{...spawn};
    if(!id)yaw=-.24;
    else if(id==='steps')yaw=0;
    else if(id==='house'||id==='midnightpost'||id==='starfisher')yaw=.04;
    else yaw=.25;
    const n=id&&nodes.find(n=>n.id===id),d=n?drift(n,reduced?0:t):[0,0,0];
    position.x+=d[0];position.y+=d[1];position.z+=d[2];
    if(model)model.player.rotation.y=yaw+Math.PI;
    stop();blockGate=null;transfer=null;arrivalFx=null;flashUntil=0;notice='';delete host.dataset.travel;setMode('walk');forceSky=true;
  }
  function dismiss(){if(dialogue){dialogue=null;onDialogue?.(null);dirty=true;}}
  function visit(id){if(paused||!nodes.some(s=>s.id===id))return;dismiss();stop();onVisit(id);}
  function trigger(trip){
    if(transfer)return;
    transfer={trip,from:{...position},at:t};notice=trip.name;dirty=true;flashUntil=0;arrivalFx=null;
    host.dataset.travel=trip.kind;
  }
  function interact(){
    if(paused||transfer)return;
    if(dialogue){visit(dialogue.id);return;}
    if(mode==='view'&&detail){visit(detail);return;}
    const portal=nearbyTrip(position,reduced?0:t),here=nearbyGate(position,reduced?0:t);
    if(portal)trigger(portal);
    else if(here){dialogue=here;stop();onDialogue?.(here.id);dirty=true;}
  }
  prompt.addEventListener('click',interact,{signal:signal.signal});
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(paused||!visible||document.hidden){last=now;return;}
    const dt=Math.min(.055,(now-last)*.001);last=now;
    const old=reduced?0:t;t+=dt;
    const worldTime=reduced?0:t;
    updateClock();
    let moving=false,heading=null,fx=null;
    if(transfer){
      const {trip,from,at}=transfer,u=clamp((t-at)/(reduced?.14:trip.duration),0,1),[x,y,z]=transitPos(trip,'b',worldTime);
      if(trip.kind==='portal')position=u<.50?{...from}:{x,y,z};
      else position={x:approach(from.x,x,u),y:approach(from.y,y,u)+Math.sin(u*Math.PI)*3.7,z:approach(from.z,z,u)};
      if(trip.kind==='portal'&&u>=.5&&u-dt/(reduced?.14:trip.duration)<.5)forceSky=true;
      fx={from,to:{x,y,z},player:position,u,portal:trip.kind==='portal'};
      host.style.setProperty('--warp',String((trip.kind==='portal'?Math.pow(Math.sin(u*Math.PI),5):Math.max(.14,1-u*2))*(reduced?.18:.92)));
      if(u===1){transfer=null;notice='';flashUntil=t+.48;arrivalFx={from:{...from},to:{x,y,z},player:{x,y,z},portal:trip.kind==='portal'};blockGate=nearbyTrip(position,worldTime)?.id;}

      dirty=true;
    }else{
      const n=region(position.x,position.z,old);
      if(n?.i===4&&!reduced){
        const a=drift(n,old),b=drift(n,worldTime);
        position={x:position.x+b[0]-a[0],y:position.y+b[1]-a[1],z:position.z+b[2]-a[2]};
      }
      const x=pad[0]+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      const z=pad[1]+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
      if(!dialogue&&(x||z)){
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
    if(!transfer&&arrivalFx&&flashUntil>t){fx={...arrivalFx,u:.61+(1-(flashUntil-t)/.48)*.39};host.style.setProperty('--warp',String((flashUntil-t)*.65));dirty=true;}
    else if(!transfer&&flashUntil){flashUntil=0;arrivalFx=null;delete host.dataset.travel;}
    if(!moving)step=0;
    const n=region(position.x,position.z,worldTime),g=nearbyGate(position,worldTime),q=nearbyTrip(position,worldTime);
    const data={x:+position.x.toFixed(2),y:+position.y.toFixed(2),z:+position.z.toFixed(2),stop:n?.id||null,gate:g?.id||null,trip:q?.name||'',notice};
    const stamp=JSON.stringify(data);if(stamp!==lastState){lastState=stamp;onStatus(data);}
    if(!dirty&&(!renderer||now-lastDraw<36||reduced))return;
    if(model){
      terrain.tick(reduced||capture?0:t);terrain.transitFx(fx);model.tick(reduced||capture?0:t);
      model.player.position.set(position.x,position.y,position.z);
      model.pose(t,Math.max(.016,dt),moving,heading,reduced||capture);
    }
    const c=view(Math.max(dt,.015));draw(c);dirty=false;forceSky=false;lastDraw=now;
  }
  on(window,'keydown',e=>{
    if(paused||!visible||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    const k=e.key.toLowerCase();
    if(k==='escape'&&dialogue){e.preventDefault();dismiss();return;}
    if(arrows.includes(k)){e.preventDefault();keys.add(k);}
    if(k==='e'&&!e.repeat)interact();
  });
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  on(window,'blur',stop);on(document,'visibilitychange',stop);
  on(canvas,'pointerdown',e=>{if(!paused){canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,turn:0};}});
  on(canvas,'pointermove',e=>{
    if(!pointer||!renderer)return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(mode==='walk'){yaw-=dx*.006;pitch=clamp(pitch+dy*.007,-.93,.86);}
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
  return {look,visit,startWalk,interact,dismiss,lookSky(){if(mode!=='walk')setMode('walk');yaw=0;pitch=-.65;dirty=true;},setZoom,setMode,setClock:clock,reset(){look(null);atlasYaw=.20;},setDirection(x,z){pad=[x,z];},setPaused(value){paused=value;if(paused)stop();else dirty=true;},dispose(){cancelAnimationFrame(frame);signal.abort();ro.disconnect();io.disconnect();model?.dispose();terrain?.dispose();light.shadow.dispose();moonlight.shadow.dispose();renderer?.dispose();canvas.remove();prompt.remove();markers.forEach(el=>el.remove());}};
}
