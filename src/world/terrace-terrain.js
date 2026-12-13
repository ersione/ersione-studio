// Coordinates shared by the raised garden model, stair surface and collision.
export const workshopIsland={x:-1.65,z:2.6};
export const terraceTop=1.56;
export const stairs={x:-.39,front:3.39,back:1.46,width:1.38,count:12};
export const upperContour=[
  [-3.37,-.76],[-3.18,-2.03],[-2.32,-2.89],[-.74,-3.14],[.85,-2.86],[2.10,-2.19],
  [2.44,-.94],[2.25,.28],[1.66,1.19],[.7,1.46],[-1.38,1.46],[-2.3,1.23],[-3.06,.67]
];
export const rockContour=[
  [4.34,.08],[3.6,2.66],[2.09,3.73],[.28,4.28],[-1.66,4.05],[-3.01,3.38],[-4.26,2.04],
  [-4.46,.22],[-4.17,-1.98],[-2.85,-3.44],[-1.51,-4.09],[.06,-4.27],[2.34,-3.81],[3.84,-2.62]
];
export const porch={x:workshopIsland.x+stairs.x,z:workshopIsland.z+1.28};
export const approach={x:workshopIsland.x+stairs.x,z:workshopIsland.z+3.66};
export function inContour(x,z,points){
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
}
export function groundHeight(x,z){
  x-=workshopIsland.x;z-=workshopIsland.z;
  if(Math.abs(x-stairs.x)<=stairs.width*.5-.015 && z<=stairs.front&&z>=stairs.back){
    return terraceTop*Math.min(stairs.count,Math.floor((stairs.front-z)/(stairs.front-stairs.back)*stairs.count)+1)/stairs.count;
  }
  return inContour(x,z,upperContour)?terraceTop:0;
}
