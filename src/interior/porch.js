import * as THREE from 'three';
import {frontDoor} from '../house-world';

// The visible door and all its trim are one raycast target. The quayside
// steps extend beyond the open-roof floor without blocking interior paths.
export function addPorch(scene,{box,softBox,cylinder,sphere,mat,wood,dark,brass,cream}){
  const porch=new THREE.Group();
  porch.position.set(frontDoor.x,0,frontDoor.z);
  porch.userData.project=frontDoor.id;
  scene.add(porch);
  const enamel=mat('#167f7a'), inset=mat('#0b535a');
  const glow=mat('#ffe7a0',{emissive:'#ffb95f',emissiveIntensity:.65});
  const sky=mat('#9eddea',{emissive:'#80c5ca',emissiveIntensity:.48});
  const terracotta=mat('#c86645'),leaf=mat('#549965');
  for(let i=0;i<3;i++){
    softBox(2.01-i*.12,.18,.31,.039,0,-.037-i*.147,.31+i*.264,wood,porch);
    box(1.93-i*.12,.041,.035,0,.015-i*.147,.46+i*.264,brass,porch);
  }
  box(1.7,.035,.71,0,.058,-.465,terracotta,porch);
  for(const x of [-.71,.71])box(.054,.01,.71,x,.081,-.465,cream,porch);
  // Arched skylight and curved brass trim above the leaf.
  for(const x of [-.86,.86]){
    softBox(.165,2.04,.268,.04,x,1,0,wood,porch);
    box(.22,.32,.31,x,.16,0,dark,porch);
    box(.216,.094,.32,x,1.94,0,brass,porch);
  }
  const arch=new THREE.Mesh(new THREE.CircleGeometry(.801,28,0,Math.PI),sky);
  arch.position.set(0,1.96,.01);porch.add(arch);
  for(const [r,t,m] of [[.873,.105,wood],[.759,.024,brass]]){
    const arc=new THREE.Mesh(new THREE.TorusGeometry(r,t,6,34,Math.PI),m);
    arc.position.set(0,1.96,.038);porch.add(arc);
  }
  for(const a of [-.82,0,.82]){
    const spoke=box(.046,.75,.052,Math.sin(a)*.376,1.96+Math.cos(a)*.376,.07,cream,porch);
    spoke.rotation.z=-a;
  }
  box(1.82,.09,.22,0,1.95,0,wood,porch);
  const hinge=new THREE.Group();
  hinge.position.set(-.799,0,.011);porch.add(hinge);
  softBox(1.57,1.884,.12,.044,.798,.983,0,enamel,hinge);
  for(const x of [.46,1.13]){
    softBox(.537,.68,.085,.026,x,.503,.063,inset,hinge);
    softBox(.46,.59,.068,.021,x,.503,.114,enamel,hinge);
  }
  softBox(1.272,.751,.061,.023,.795,1.41,.065,cream,hinge);
  for(const x of [.508,1.08])for(const y of [1.257,1.569]){
    box(.509,.266,.05,x,y,.096,glow,hinge);
  }
  box(.142,.32,.061,1.398,.937,.103,brass,hinge);
  sphere(.09,1.398,.937,.201,brass,hinge);
  for(const x of [-1.13,1.13]){
    cylinder(.196,.136,.33,x,.181,-.06,terracotta,porch);
    for(let j=0;j<3;j++){
      const stem=sphere(.162,x+(j-1)*.12,.464+j%2*.077,-.061,leaf,porch);
      stem.scale.set(.59,1.41,.55);stem.rotation.z=(1-j)*.64;
    }
  }
  // A clear pick surface keeps the doorway usable through the opening.
  const handle=box(1.72,2.25,.05,0,1.12,0,new THREE.MeshBasicMaterial({visible:false}),porch);
  handle.castShadow=false;
  return {porch,open(value){hinge.rotation.y=value?-.88:-.105;}};
}
