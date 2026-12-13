import {groundHeight,porch,rockContour,workshopIsland,inContour} from './terrace-terrain.js';
import {campaignMeta} from './campaigns.js';
// Positions on the horizontal XZ plane. The cabin faces along positive Z.
// Each stop's gate is on its forecourt, away from the scenery and bridge posts.
export const stops = [
  {id:'house', name:'작업실', x:-1.65, z:2.6, r:4.22, height:6.81, gate:[porch.x,porch.z], color:'#127765'},
  {id:'market',name:'구름 시장', x:1.3, z:-6.45, r:3.86, height:4.9, gate:[1.25,-4.4], color:'#745098'},
  {...campaignMeta.windward, x:-10.15, z:-2.9, r:3.24, height:4.1, gate:[-9,-1.45], color:'#c0472f'},
  {...campaignMeta.starfisher, x:9.05,z:.35,r:3.72,height:4.4,gate:[8.15,2.1],color:'#066c86'},
  {...campaignMeta.brassmarch,x:5.05,z:7.85,r:2.1,height:2.85,gate:[4.55,8.55],color:'#6249b8'},
  {...campaignMeta.midnightpost,x:-9.48,z:6.87,r:3.08,height:3.3,gate:[-9.75,8.27],color:'#904220'}
];
export const routes = [[0,1],[0,2],[1,2],[1,3],[3,4],[0,4],[2,5],[0,5]].map(([i,j])=>{
  const a=stops[i], b=stops[j], dx=b.x-a.x,dz=b.z-a.z, len=Math.hypot(dx,dz);
  return {a,b,dx:dx/len,dz:dz/len,len};
});

const distance = (s,x,z)=>Math.hypot(s.x-x,s.z-z);
export function atStop({x,z}) {
  return stops.find(s=>distance(s,x,z)<=s.r);
}

// Guides both the avatar physics and rope bridge centre lines in the model.
export function walkable(x,z) {
  // House footprint in the same rotated coordinate system as the exterior mesh.
  const hx=x+2.51,hz=z-1.95,c=Math.cos(.28),q=Math.sin(.28);
  if(Math.abs(c*hx-q*hz)<2.06 && Math.abs(q*hx+c*hz)<1.50)return false;
  if(inContour(x-workshopIsland.x,z-workshopIsland.z,rockContour))return true;
  if(stops.some(s=>s.id!=='house'&&distance(s,x,z)<s.r-.17)) return true;
  return routes.some(({a,dx,dz,len})=>{
    const u=x-a.x,v=z-a.z,t=u*dx+v*dz;
    return t>=0 && t<=len && Math.abs(v*dx-u*dz)<.56;
  });
}

export function walk(from,vx,vz) {
  let {x,z}=from;
  const steps=Math.ceil(Math.hypot(vx,vz)/.062);
  const pass=(nextX,nextZ)=>walkable(nextX,nextZ)&&Math.abs(groundHeight(nextX,nextZ)-groundHeight(x,z))<.18;
  for(let n=0;n<steps;n++){
    const dx=vx/steps,dz=vz/steps;
    if(pass(x+dx,z+dz)){x+=dx;z+=dz;}
    else if(pass(x+dx,z))x+=dx;
    else if(pass(x,z+dz))z+=dz;
  }
  return {x,z};
}
export function landing(id) {
  const [x,z]=(stops.find(s=>s.id===id)??stops[0]).gate;
  return {x,z};
}
