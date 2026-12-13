// One coordinate system for the artwork, feet, stair treads and transit gates.
import {inContour,rockContour,groundHeight,workshopIsland,approach,terraceTop,porch} from './terrace-terrain.js';
import {stops} from './chart.js';
import {expansion} from './expansion.js';
export const nodes=[...stops,...expansion].map((s,i)=>{
  const [x,y,z,r]=[[0,0,3,4.3],[-13,2.4,-8,7],[-22,.5,7,7],[15,-1.4,-2,7.1],[26,7,12,5.8],[-7,-1.2,16,6.5]][i]||[s.x,s.y,s.z,s.r];
  const g=i===0?[x+porch.x-workshopIsland.x,y+terraceTop,z+porch.z-workshopIsland.z]:[x, y, z+2.8];
  const outline=i===0?rockContour:Array.from({length:24},(_,j)=>{
    const a=j*Math.PI/12,k=r*(.92+.12*Math.sin(3*a+i)+.055*Math.cos(7*a+2*i));
    return [k*Math.cos(a),k*Math.sin(a)*(.92+i%2*.10)];
  });
  return {...s,x,y,z,r,g,outline,i};
});
const house=nodes[0],observatory=nodes[4],station=nodes[5];
export const entry=(id)=>{const [x,y,z]=(nodes.find(n=>n.id===id)||house).g;return {x,y,z};};
export const courtyard={x:approach.x-workshopIsland.x,z:approach.z-workshopIsland.z+house.z,y:0};
export const spawn={x:-5.4,y:station.y,z:18.8};
export const spans=[
  {a:[-.48,0,6.6], b:[-3.98,-1.2,12.45],w:1.75,kind:'steps'},
  {a:[-.85,0,-.74], b:[-11.44,2.4,-5.42],w:1.92,kind:'steps'},
  {a:[-16.30,2.4,-9.15], b:[-25.15,4,-11.78],w:1.86,kind:'steps'},
  {a:[-10.05,-1.2,16.35], b:[-19.79,.5,9.2],w:1.62,kind:'bridge'},
];
export const transit=[
  {id:'dive',kind:'jump',name:'심해 등대행 점프대',a:[-10.05,-1.2,18.45],b:[-14.28,-4,24.05],duration:1.52},
  {id:'return-dive',kind:'jump',name:'자정 기차역행 점프대',a:[-14.28,-4,24.05],b:[-10.05,-1.2,18.45],duration:1.52},
  {id:'stage',kind:'portal',name:'폭풍 극장 차원문',a:[17.15,-1.4,-5.75],b:[19.1,4,-17.4],duration:1.05},
  {id:'return-stage',kind:'portal',name:'별고리 절벽행 차원문',a:[19.1,4,-17.4],b:[17.15,-1.4,-5.75],duration:1.05},
  {id:'wind',kind:'jump',name:'바람 점프대',a:[3.16,0,3.92],b:[10.46,-1.4,1.35],duration:1.7},
  {id:'return-wind',kind:'jump',name:'작업실행 점프대',a:[10.46,-1.4,1.35],b:[3.16,0,3.92],duration:1.7},
  {id:'star',kind:'portal',name:'황동 시계탑 차원문',a:[17.25,-1.4,2.17],b:[28.44,7,14.25],duration:1.05},
  {id:'return-star',kind:'portal',name:'별고리 절벽행 차원문',a:[28.44,7,14.25],b:[17.25,-1.4,2.17],duration:1.05},
];
// Elevated rail along the north-west side, independent of the footbridge.
export const railRoute={a:[-22.7,1.0,4.85],b:[-7.5,.95,13.45]};
export const drift=(node,t)=>node===observatory?[Math.sin(t*.13)*1.35, Math.cos(t*.23)*.38,Math.sin(t*.095)*.92]:[0,0,0];
export const transitPos=(trip,side,t)=>{
  const p=trip[side],n=p[1]===7?observatory:null,d=n?drift(n,t):[0,0,0];
  return p.map((v,i)=>v+d[i]);
};
export function region(x,z,t=0){
  return nodes.find(n=>{const [a,,b]=drift(n,t);return inContour(x-n.x-a,z-n.z-b,n.outline);});
}
export function spanAt(s,x,z){
  const [ax,,az]=s.a,[bx,,bz]=s.b,dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  const u=((x-ax)*dx+(z-az)*dz)/len**2;
  if(u<0||u>1||Math.abs((z-az)*dx-(x-ax)*dz)/len>s.w*.46)return null;
  return u;
}
export function spanHeight(s,u){return s.a[1]+(s.b[1]-s.a[1])*(s.kind==='steps'?Math.round(u*16)/16:u);}
const cottages=[[-3.55,-.35],[3.45,-.62],[-2.8,-3.35],[2.57,-3.43]];
const fixtures=[[-13,-8,2.6,1.14],[-21.6,7.2,1.55,2.12],[15.1,-2.67,2.05,2.04],[26.12,11.73,1.22,1.2],[-7.08,15.08,2.45,.64]];
export function surface(x,z,t=0){
  let y=null;
  const n=region(x,z,t);
  if(n){
    const [dx,dy,dz]=drift(n,t);
    if(n.i===0){
      const lx=x+workshopIsland.x-house.x,lz=z+workshopIsland.z-house.z;
      const hx=lx+2.51,hz=lz-1.95,c=Math.cos(.28),q=Math.sin(.28);
      if(Math.abs(c*hx-q*hz)<2.13&&Math.abs(q*hx+c*hz)<1.56)return null;
      y=groundHeight(lx,lz);
    }else{
      if(n.i===1&&cottages.some(([cx,cz])=>Math.abs(x-n.x-cx)<.83&&Math.abs(z-n.z-cz)<.85))return null;
      const [a,b,w,d]=fixtures[n.i-1]||[n.x,n.z-.27,1.44,1.17];
      if(Math.abs(x-a-dx)<w&&Math.abs(z-b-dz)<d)return null;
      y=n.y+dy;
    }
  }
  for(const s of spans){const u=spanAt(s,x,z);if(u!==null){const h=spanHeight(s,u);y=h;}}
  return y;
}
export function walkExpedition(p,dx,dz,t=0){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
  let {x,y,z}=p;dx/=count;dz/=count;
  for(let i=0;i<count;i++){
    // Preserve the tangential component when a wall blocks the diagonal.
    for(const [u,v] of [[dx,dz],[dx,0],[0,dz]]){
      if(!u&&!v)continue;
      const h=surface(x+u,z+v,t);
      if(h!==null&&Math.abs(h-y)<.25){x+=u;z+=v;y=h;break;}
    }
  }
  return {x,y,z};
}
export function nearbyTrip(p,t){
  return transit.find(trip=>{const [x,y,z]=transitPos(trip,'a',t);return Math.hypot(x-p.x,z-p.z)<1.04&&Math.abs(y-p.y)<.40;});
}
export function nearbyGate(p,t,r=1.55){
  return nodes.find(n=>{const [dx,dy,dz]=drift(n,t);return Math.hypot(p.x-n.g[0]-dx,p.z-n.g[2]-dz)<r&&Math.abs(p.y-n.g[1]-dy)<.45;});
}
export function localHour(d=new Date()){return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;}
export function sunAt(hour){
  const a=(hour-6)*Math.PI/12,s=Math.sin(a),c=Math.cos(a);
  return {elevation:s,x:-c*.89,y:s,z:.36,day:Math.min(1,Math.max(0,(s+.18)/.34)),dusk:Math.max(0,1-Math.abs(s)/.34)};
}
