import {paintCourier} from '../courier.js';
import * as T from 'three';
import {makeDiorama} from './diorama.js';
import {groundHeight,approach,terraceTop,porch} from './terrace-terrain.js';
import {atStop,landing,stops,walk} from './chart.js';

const width=29.2, height=18.8;
const clamp=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));
const arrows=['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'];

export function createMap(host,pins,cursor,{start,doorReturn,onVisit,onStatus,onFallback}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capture=new URLSearchParams(location.search).get('capture')==='sky';
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,110);
  const sky=new T.HemisphereLight('#fff3ed','#bdb2ef',2.08);
  const sun=new T.DirectionalLight('#ffe5bf',1.94);
  sun.position.set(-9,18,8);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:16,bottom:-16,near:.1,far:55});
  sun.shadow.normalBias=.035;
  sun.shadow.bias=-.0003;
  scene.add(sky,sun);
  let renderer,model,ctx,image,dayPlate,nightPlate,night=false;
  let canvas=document.createElement('canvas');
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','구름섬 지도. 방향키나 WASD로 다리를 건너고 E로 들어가세요. 섬을 눌러도 바로 갈 수 있어요.');
  host.appendChild(canvas);
  let dirty=true,paused=false,visible=true,stamp='',angle=0,zoom=1,fit=1,w=1,h=1,frame=0;
  let mode=doorReturn?'walk':'view',cameraTween=null,cur={x:0,z:.39,y:.64,angle:0,zoom:1},detail=null;
  const houseGate=landing('house');
  let position=landing(start),heightAtPlayer=groundHeight(position.x,position.z),padX=0,padZ=0,step=0,facing=1;
  const keys=new Set(),touches=new Map(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
  const marker=new T.Vector3(),focus=new T.Vector3();
  const listeners=new AbortController();
  const listen=(element,name,fn,opts={})=>element.addEventListener(name,fn,{...opts,signal:listeners.signal});

  function init(){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:capture});
    if(!gl){
      ctx=canvas.getContext('2d');
      dayPlate=new Image();nightPlate=new Image();
      dayPlate.onload=nightPlate.onload=()=>{dirty=true;};
      dayPlate.src=import.meta.env.BASE_URL+'sky-terrace-day.webp';
      nightPlate.src=import.meta.env.BASE_URL+'sky-terrace-night.webp';
      image=dayPlate;
      onFallback();
      return;
    }
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:capture});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,host.clientWidth<650?1.25:1.55));
    renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.0;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    model=makeDiorama(scene,capture);
    model.player.rotation.y=.18;
    // Don't freeze an avatar-shaped shadow on the plaza.
    model.player.traverse(n=>n.castShadow=false);
  }
  init();
  function resize(){
    w=host.clientWidth||1;h=host.clientHeight||1;
    fit=Math.min(w/width,h/height);
    if(renderer)renderer.setSize(w,h);
    else{
      canvas.width=w*2;canvas.height=h*2;
      canvas.style.width=w+'px';canvas.style.height=h+'px';
      ctx.setTransform(2,0,0,2,0,0);
    }
    dirty=true;
  }
  function cameraPose(){
    host.toggleAttribute('data-closeup',zoom>1.05||Math.abs(angle)>.24);
    const ratio=fit*zoom;
    const follow=mode==='walk'?clamp((zoom-1)*1.06,0,1):0;
    focus.set(cur.x+(position.x-cur.x)*follow,cur.y+heightAtPlayer*follow,cur.z+(position.z-cur.z)*follow);
    camera.left=-w/ratio/2;camera.right=-camera.left;
    camera.top=h/ratio/2;camera.bottom=-camera.top;
    camera.position.set(32*Math.sin(angle),23.2,32*Math.cos(angle)).add(focus);
    camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function project(el,x,y,z){
    marker.set(x,y,z).project(camera);
    el.style.left=(marker.x+1)*50+'%';
    el.style.top=(1-marker.y)*50+'%';
    el.hidden=Math.abs(marker.x)>.97||Math.abs(marker.y)>.98;
  }
  function draw(){
    if(dirty){
      cameraPose();
      stops.forEach(({id,x,z,height})=>{
        const el=pins.get(id);
        if(!el)return;
        // The studio sits forward of the market; keep its label on the lawn.
        if(id==='house')project(el,x-.92,0,z+3.58);
        else if(id==='windward')project(el,x,0,z+2.25);
        else if(id==='brassmarch')project(el,x,0,z+2.26);
        else if(id==='midnightpost')project(el,x,0,z+2.54);
        else project(el,x,height,z-.71);
      });
      project(cursor,position.x,heightAtPlayer+2.24,position.z);
      if(ctx){
        // Base is an exact orthographic plate from the same model and camera.
        ctx.clearRect(0,0,w,h);
        image=night&&nightPlate.complete&&nightPlate.naturalWidth?nightPlate:dayPlate;
        if(image.complete&&image.naturalWidth){
          const ratio=fit*zoom;
          marker.set(0,.64,.39).project(camera);
          ctx.drawImage(image,(marker.x+1)*w/2-width*ratio/2,(1-marker.y)*h/2-height*ratio/2,width*ratio,height*ratio);
        }
        marker.set(position.x,heightAtPlayer,position.z).project(camera);
        const x=(marker.x+1)*w/2,y=(1-marker.y)*h/2;
        paintCourier(ctx,x,y,Math.max(26,fit*zoom*1.72),Math.sin(step),facing);
      }
      const status={stop:atStop(position)?.id,y:+heightAtPlayer.toFixed(2),x:+position.x.toFixed(2),z:+position.z.toFixed(2)};
      const key=JSON.stringify(status);
      if(stamp!==key){stamp=key;onStatus(status);}
      dirty=false;
    }
    if(renderer)renderer.render(scene,camera);
  }

  function unitView(target){
    const from={...cur,angle,zoom};
    if(reduced){cur=target;angle=target.angle;zoom=target.zoom;dirty=true;return;}
    cameraTween={from,to:target,started:performance.now()};dirty=true;
  }
  function look(id){
    const s=stops.find(s=>s.id===id);if(!s)return;
    mode='view';detail=id;
    const chosen=id==='house'?{x:-2.04,y:1.97,z:3.14,angle:.18}:{x:s.x,y:s.height*.29,z:s.z,angle:.15};
    unitView({...chosen,angle:renderer?chosen.angle:0,zoom:w<640?2.40:1.98});
  }
  function reset(){detail=null;unitView({x:0,z:.39,y:.64,angle:0,zoom:1});}
  function setMode(value){mode=value;stop();if(value==='walk')unitView({x:position.x,z:position.z,y:1.05,angle,zoom:w<640?2.65:1.55});}
  function startBridge(){
    position={...approach};heightAtPlayer=0;detail=null;angle=0;setMode('walk');
  }
  function visit(id){
    if(paused||!id)return;
    position=landing(id);heightAtPlayer=groundHeight(position.x,position.z);dirty=true;
    if(model){model.player.position.set(position.x,heightAtPlayer,position.z);model.player.rotation.y=.32;}
    draw();
    onVisit(id);
  }
  function setZoom(factor){
    cameraTween=null;zoom=clamp(zoom*factor,1,3.5);
    dirty=true;
  }
  function stop(){
    keys.clear();touches.clear();padX=padZ=0;
  }
  let t=0,last=performance.now(),lastDraw=0;
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(paused||!visible||document.hidden){last=now;return;}
    const dt=Math.min(.075,(now-last)*.001);
    t+=dt;last=now;
    if(cameraTween){
      const {from,to,started}=cameraTween,k=clamp((now-started)/640,0,1),e=k*k*(3-2*k);
      cur={...to};for(const p of Object.keys(to))cur[p]=T.MathUtils.lerp(from[p],to[p],e);
      angle=cur.angle;zoom=cur.zoom;dirty=true;
      if(k>=1)cameraTween=null;
    }
    const dx=padX+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
    const dz=padZ+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
    const speed=dt*4.6/(Math.hypot(dx,dz)||1);
    let moving=false,heading=null;
    if(dx||dz){
      if(mode!=='walk'){mode='walk';host.dispatchEvent(new Event('sky-walking'));}
      const x=(dx*Math.cos(angle)+dz*Math.sin(angle))*speed;
      const z=(dz*Math.cos(angle)-dx*Math.sin(angle))*speed;
      const next=walk(position,x,z);
      moving=next.x!==position.x||next.z!==position.z;
      if(moving){
        if(mode==='walk'&&!cameraTween){cur.x=next.x;cur.z=next.z;}
        heading=Math.atan2(x,z);
        if(x)facing=Math.sign(x);
        if(!reduced)step+=dt*11;
      }
      position=next;dirty=true;
    }
    const floor=groundHeight(position.x,position.z);
    const nextHeight=reduced?floor:T.MathUtils.lerp(heightAtPlayer,floor,Math.min(1,dt*20));
    if(Math.abs(nextHeight-heightAtPlayer)>.001){heightAtPlayer=nextHeight;dirty=true;}
    if(!moving&&step){step=0;dirty=true;}
    if(!dirty&&(reduced||!renderer||now-lastDraw<50))return;
    if(model){
      model.player.position.set(position.x,heightAtPlayer,position.z);
      model.pose(t,Math.min(.1,(now-lastDraw)*.001),moving,heading,reduced||capture);
      model.tick(reduced||capture?0:t);
    }
    draw();lastDraw=now;
  }
  const floorAtPorch=()=>groundHeight(position.x,position.z)>=terraceTop-.15&&Math.hypot(position.x-houseGate.x,position.z-houseGate.z)<1.28;
  listen(window,'keydown',e=>{
    if(paused||!visible||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    const k=e.key.toLowerCase();
    if(arrows.includes(k)){e.preventDefault();keys.add(k);}
    if(k==='e'&&!e.repeat){
      const here=atStop(position)?.id;
      if(mode==='view'&&detail)visit(detail);
      else if(here!=='house'||floorAtPorch())visit(here);
    }
  });
  listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  listen(window,'blur',stop);
  listen(document,'visibilitychange',stop);
  function islandAtPointer(e){
    const rect=canvas.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    ray.setFromCamera({x:x/w*2-1,y:1-y/h*2},camera);
    const point=ray.ray.intersectPlane(ground,new T.Vector3());
    const stop=point&&atStop(point);
    if(stop)return stop;
    // The upper half of a tall building projects a little behind its island.
    return stops.find(s=>{
      marker.set(s.x,s.height*.39,s.z).project(camera);
      return Math.hypot(x-(1+marker.x)*w/2,y-(1-marker.y)*h/2)<s.r*fit*zoom*.73;
    });
  }
  let down=null;
  const distance=()=>{
    const [a,b]=touches.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  listen(canvas,'pointerdown',e=>{
    if(paused)return;
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    down=touches.size===1?[e.clientX,e.clientY]:null;
  });
  listen(canvas,'pointermove',e=>{
    const old=touches.get(e.pointerId);
    if(!old){canvas.style.cursor=islandAtPointer(e)?'pointer':renderer?'grab':'default';return;}
    const span=touches.size===2?distance():0;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(span>0)setZoom(distance()/span);
    else if(renderer){
      cameraTween=null;angle=clamp(angle-(e.clientX-old.x)*.005,-.67,.67);
      dirty=true;
    }
  });
  listen(canvas,'pointerup',e=>{
    if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)visit(islandAtPointer(e)?.id);
    down=null;touches.delete(e.pointerId);
  });
  listen(canvas,'pointercancel',stop);
  listen(canvas,'wheel',e=>{
    if(paused || (e.ctrlKey||e.metaKey))return;
    e.preventDefault();setZoom(Math.exp(clamp(-e.deltaY*.008,-.48,.48)));
  },{passive:false});
  const observer=new ResizeObserver(resize);observer.observe(host);
  const inView=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)stop();});
  inView.observe(host);
  resize();
  if(doorReturn){cur={x:porch.x,z:porch.z,y:1.39,angle:renderer?.18:0,zoom:w<640?2.30:1.88};angle=cur.angle;zoom=cur.zoom;}
  tick(last);
  return {visit,setZoom,look,setMode,startBridge,
    setDirection(x,z){padX=x;padZ=z;},
    reset,
    setNight(value){
      night=value;canvas.dataset.lighting=night?'night':'day';
      sky.color.set(night?'#aecaff':'#fff3ed');sky.intensity=night?1.2:2.08;
      sun.color.set(night?'#94b5ef':'#ffe6c7');sun.intensity=night?1.08:2.06;
      sun.position.set(night?12:-11,night?16:21,night?-10:10);
      model?.setNight(night);
      if(renderer)renderer.shadowMap.needsUpdate=true;
      dirty=true;
    },
    setPaused(value){paused=value;if(paused)stop();else dirty=true;},
    dispose(){
      cancelAnimationFrame(frame);listeners.abort();observer.disconnect();inView.disconnect();
      model?.dispose();sun.shadow.dispose();renderer?.dispose();canvas.remove();
    }
  };
}
