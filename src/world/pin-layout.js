// Stable, screen-space labels for a moving world. Candidate boxes are anchored to
// each island's chart location and never depend on which button is hovered.
const clamp=(v,min,max)=>Math.min(Math.max(v,min),Math.max(min,max));
const overlap=(a,b,gap=4)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
const offsets=[[0,0],[0,-33],[0,33],[-34,0],[34,0],[-34,-31],[34,-31],[-34,31],[34,31],[0,-65],[0,65],[-68,0],[68,0],[-62,-53],[62,-53],[-62,53],[62,53],[0,-97],[0,97]];
export function placeIslandPins(pins, width, height, avoid=[]){
  const placed=[];
  for(const pin of pins){
    const w=Math.min(pin.width,width-16),h=Math.min(pin.height,height-16);
    const candidates=offsets.map(([dx,dy])=>{
      const x=clamp(pin.x+dx,w/2+8,width-w/2-8);
      const y=clamp(pin.y+dy,h/2+8,height-h/2-8);
      const rect={left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2};
      return {id:pin.id,x,y,...rect,score:((x-pin.x)**2+(y-pin.y)**2)+[...placed,...avoid].filter(b=>overlap(rect,b)).length*1e6};
    });
    placed.push(candidates.reduce((a,b)=>b.score<a.score?b:a));
  }
  return placed;
}
