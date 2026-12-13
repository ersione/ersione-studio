import * as T from 'three';

// An assembly kit for the diorama. Each builder uses local coordinates. Batch
// all the stationary pieces by geometry, rather than issuing a draw per tile.
export function workshop(scene){
  let seed=9387;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const solid=new T.MeshLambertMaterial({flatShading:true});
  const light=new T.MeshBasicMaterial();
  const geometries=new Map(), batches=new Map(), motion=[];
  const shape=(id,maker)=>{
    if(!geometries.has(id))geometries.set(id,maker());
    return geometries.get(id);
  };
  function group(parent,x=0,y=0,z=0){
    const node=new T.Group();
    parent.add(node);
    node.position.set(x,y,z);
    return node;
  }
  function piece(parent,g,c,x,y,z,w,h,d){
    const lamp=c.startsWith('!');
    const mesh=new T.Object3D();
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    const key=g.id+(lamp?'lit':'solid');
    if(!batches.has(key))batches.set(key,{g,material:lamp?light:solid,items:[]});
    batches.get(key).items.push({node:mesh,color:new T.Color(lamp?c.slice(1):c)});
    return mesh;
  }
  const cube=shape('box',()=>new T.BoxGeometry()),
    rock=shape('rock',()=>new T.DodecahedronGeometry(1,0)),
    globe=shape('globe',()=>new T.SphereGeometry(1,12,8));
  const box=(p,c,x,y,z,w,h,d)=>piece(p,cube,c,x,y,z,w,h,d);
  const pebble=(p,c,x,y,z,w,h=w,d=w)=>piece(p,rock,c,x,y,z,w,h,d);
  const ball=(p,c,x,y,z,w,h=w,d=w)=>piece(p,globe,c,x,y,z,w,h,d);
  function drum(p,c,x,y,z,r,h,top=1,n=12) {
    const geo=shape('drum'+top+'/'+n,()=>new T.CylinderGeometry(top,1,1,n));
    return piece(p,geo,c,x,y,z,r,h,r);
  }
  function ring(p,c,x,y,z,r,thick=.08){
    const f=+(thick/r).toFixed(2);
    return piece(p,shape('ring'+f,()=>new T.TorusGeometry(1,f,6,28)),c,x,y,z,r,r,r);
  }
  function beam(p,c,a,b,w=.08,d=w){
    const v=new T.Vector3(...a),u=new T.Vector3(...b);
    const center=v.clone().lerp(u,.5);
    const m=box(p,c,...center.toArray(),w,v.distanceTo(u),d);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());
    return m;
  }

  // Each moving subassembly has a separate tiny transform buffer. E.g. the
  // spinning windmill and walking character never re-upload all the scenery.
  function build(root,update){
    root.updateMatrixWorld(true);
    const inv=root.matrixWorld.clone().invert();
    for(const {g,material,items} of batches.values()){
      const m=new T.InstancedMesh(g,material,items.length);
      items.forEach(({node,color},index)=>{
        m.setMatrixAt(index,node.matrixWorld.clone().premultiply(inv));
        m.setColorAt(index,color);
      });
      m.castShadow=m.receiveShadow=material===solid;
      root.add(m);
    }
    batches.clear();
    for(const child of [...root.children])if(!child.isInstancedMesh)root.remove(child);
    scene.add(root);
    if(update)motion.push(update);
  }
  return {random,group,box,pebble,ball,drum,ring,beam,build,
    tick:t=>motion.forEach(fn=>fn(t)),
    dispose(){
      scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
      for(const g of geometries.values())g.dispose();
      solid.dispose();light.dispose();
    }
  };
}
