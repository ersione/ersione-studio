import {createCourier} from '../courier.js';
import * as T from 'three';
import {routes,stops} from './chart.js';
import {workshop} from './workshop.js';
import {makeTerrace} from './terrace-model.js';
import {nodes,drift} from './expedition-terrain.js';
import {terraceTop} from './terrace-terrain.js';

const TAU=Math.PI*2;
const milk='#fff3d7', wood='#ab6543', timber='#693f3a', gold='#ffc158', brass='#dda34f',
  navy='#2a425b', tile='#218292', red='#e85842', lamp='!#ffe796', glass='#59bec9';
const polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];

export function makeDiorama(scene,hidePlayer=false,{expedition=false}={}){
  const kit=workshop(scene);
  const {group,box,ball,pebble,beam,drum,ring,random,build}=kit;
  const land=new T.Group();
  const windows=[];
  function tree(p,x,z,s=1,blossom=false){
    const q=group(p,x,0,z); q.scale.setScalar(s);
    drum(q,timber,0,.72,0,.14,1.48,.55,6);
    const palette=blossom?['#ee8383','#ffb2a3','#ffdbac']:['#38846a','#5eac62','#9dc94f'];
    for(let i=0;i<3;i++){
      const dx=(i-1)*.38;
      beam(q,timber,[0,.65,0],[dx,1.46,0],.1);
      const y=i===1?1.95:1.54;
      pebble(q,palette[i],dx,y,i===0?.15:0,.67,.7,.67).rotation.y=i;
      pebble(q,palette[2],dx-.15,y+.33,.12,.34,.37,.38);
    }
  }
  function pine(p,x,z,s=1){
    const q=group(p,x,0,z); q.scale.setScalar(s);
    drum(q,timber,0,.5,0,.13,1);
    for(let i=0;i<3;i++)drum(q,['#246e61','#28937c','#59ac77'][i],0,.94+i*.5,0,.78-i*.13,1.24,0,8);
  }
  function flower(p,x,z,c,s=1,y=0){
    const q=group(p,x,y,z);q.scale.setScalar(s);
    for(let i=0;i<5;i++){
      const [u,v]=polar(i*TAU/5,.115);ball(q,c,u,.26,v,.11,.09,.11);
    }
    ball(q,'#fca629',0,.32,0,.094);
    drum(q,'#479752',0,.13,0,.034,.25);
  }
  function base(p,{r,id}){
    const grass=id==='starfisher'?'#7bd0a2':id==='windward'?'#d5cf6c':'#9ccf67';
    drum(p,grass,0,-.14,0,r,.28,.995,28);
    drum(p,'#69ac59',0,-.39,0,r*.96,.25,1.045,28);
    drum(p,'#e6aa68',0,-.65,0,r*.91,.33,1.075,22);
    drum(p,'#ae6953',0,-1.12,0,r*.76,.68,1.21,16);
    drum(p,'#765467',0,-1.7,0,r*.46,.71,1.65,13);
    const count=Math.ceil(r*5);
    for(let i=0;i<count;i++){
      const a=i*TAU/count,[u,v]=polar(a,r*.74);
      pebble(p,['#c8815e','#965f61','#b97058','#845664'][i%4],u,-1.23,v,.7,.6+random()*.9,.67).rotation.y=a;
      const [x,z]=polar(a,r*.94);
      if(i%3===0){
        const l=random()*1.1+.32;
        for(let j=0;j<6;j++)pebble(p,j<3?'#57a55b':'#2d8366',x+.11*Math.sin(j*3),-.25-l*j/5,z,.22-j*.018,.21,.21-j*.015);
      }
      if(i%2)pebble(p,'#79b74b',x,.05,z,.36,.2,.38);
      if(i%5===2)drum(p,'#75ddd3',u,-2.2,v,.01,.86,16,6);
      const [fx,fz]=polar(a,r*.85);
      flower(p,fx,fz,['#ffe3a2','#ff6c53','#f6fff5','#ed92b5'][i%4],.56+random()*.35);
    }
    for(let i=0;i<12;i++){
      const [u,v]=polar(i*2.4,r*(.1+.55*random()));
      pebble(p,i%2?'#805970':'#946873',u,-1.94,v,.85,.7+random(),.84);
    }
    drum(p,'#efd39b',0,.004,0,r*.53,.02,1,18);
    for(let i=0;i<18;i++){
      const [x,z]=polar(i*2.4,r*(.59+.25*random()));
      if(Math.hypot(x,z)<r*.62)continue;
      const color=['#759d5f','#b8cb78','#92ad6a'][i%3];
      pebble(p,color,x,.018,z,.13+random()*.22,.045,.08+random()*.14).rotation.y=i;
    }
  }
  function bridge({a,b,dx,dz,len}){
    const q=group(land,a.x,0,a.z);q.rotation.y=Math.atan2(dx,dz);
    const start=a.r-.15,end=len-b.r+.15;
    const count=Math.ceil((end-start)/.32);
    for(let k=0;k<count;k++){
      const f=(k+.5)/count;
      box(q,k%2?'#d2844e':'#e49a5e',0,-.06,start+(end-start)*f,1.34,.17,(end-start)/count*.94);
    }
    for(const x of [-.67,.67]){
      box(q,timber,x,-.17,(start+end)/2,.14,.18,end-start);
      const spans=Math.ceil((end-start)/1.4);
      for(let k=0;k<=spans;k++){
        const z=start+(end-start)*k/spans;
        box(q,wood,x,.24,z,.13,.91,.13);
        drum(q,gold,x,.71,z,.118,.105,1,6);
        if(k){
          const l=(end-start)/spans;
          beam(q,milk,[x,.57,z-l],[x,.39,z-l/2],.055);
          beam(q,milk,[x,.39,z-l/2],[x,.57,z],.055);
        }
      }
    }
    for(const [z,mult] of [[start,-1],[end,1]]){
      for(let k=1;k<7;k++)drum(q,'#efd39b',.06*Math.sin(k*2),.01,z+mult*k*.37,.55,.02,1,8).scale.z=.29;
    }
  }
  function windowPane(p,x,y,z,w,h){
    box(p,timber,x,y,z,w+.18,h+.19,.1);
    box(p,glass,x,y,z+.06,w,h,.04);
    p.updateWorldMatrix(true,false);
    windows.push({matrix:p.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(x,y,z+.082)),w,h});
    box(p,milk,x,y,z+.09,w,.06,.05);box(p,milk,x,y,z+.09,.054,h,.05);
    box(p,wood,x,y-h/2-.07,z+.13,w+.32,.105,.3);
  }
  function awning(p,x,y,z,w,c){
    const q=group(p,x,y,z);
    for(let i=0;i<7;i++){
      const u=(i-3)*w/7,col=i%2?milk:c;
      box(q,col,u,0,0,w/7,.08,.8).rotation.x=.33;
      ball(q,col,u,-.16,.365,w/14,.146,.074);
    }
  }
  function flagpole(p,x,z,h,color){
    drum(p,timber,x,h/2,z,.044,h);ball(p,gold,x,h+.04,z,.11);
    for(let i=0;i<5;i++)box(p,color,x+.09+i*.17,h-.25,z+.11*Math.sin(i*1.5),.19,.45-i*.068,.06);
  }
  function house(p){
    const q=group(p,-.86,0,-.65);q.rotation.y=.28;
    box(q,timber,0,.18,0,4.12,.4,2.93);
    box(q,'#ffe5b4',0,1.41,0,3.82,2.2,2.67);
    for(const x of [-1.86,1.86])for(const z of [-1.3,1.3])box(q,wood,x,1.45,z,.2,2.35,.2);
    for(const h of [.42,2.45])box(q,wood,0,h,0,3.9,.13,2.8);
    box(q,wood,0,.2,1.62,3.88,.28,.65);
    box(q,'#d38e54',0,.06,2.08,1.8,.12,.43);
    for(let i=0;i<18;i++)box(q,'#ffdb9b',0,2.54+i*.093,0,3.85*(18-i)/18,.096,2.68);
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        const col=['#19576a','#187082','#278393'][i%3];
        const x=side*(i+.5)*.365,y=4.33-(i+.5)*.292;
        box(q,col,x,y,0,.56,.14,3.48).rotation.z=side*-.676;
        for(let j=0;j<8;j++)drum(q,j%3?'#25848a':'#319395',x+.045*side,y+.09,(j-3.5)*.45,.068,.52,1,8).rotation.z=side*.896;
      }
      beam(q,milk,[0,4.47,1.77],[2.29*side,2.65,1.77],.16,.18);
      beam(q,wood,[0,4.29,1.38],[1.88*side,2.53,1.38],.12,.12);
      windowPane(q,side*1.18,1.55,1.36,.74,.86);
      box(q,wood,side*1.18,.96,1.55,1,.27,.32);
      for(let j=0;j<4;j++)flower(q,side*1.18+(j-1.5)*.21,1.6,j%2?'#ef6349':'#fff7d9',.65,.98);
      const sideWall=group(q,side*1.95,0,0);sideWall.rotation.y=side*Math.PI/2;
      windowPane(sideWall,0,1.45,0,1.5,1.1);
    }
    box(q,timber,0,4.39,0,.19,.18,3.7);
    box(q,wood,0,1.26,1.37,.97,1.86,.12);
    box(q,tile,0,1.23,1.45,.8,1.76,.08);
    ball(q,gold,.26,1.2,1.51,.07);
    ring(q,milk,0,1.7,1.51,.2,.05);
    awning(q,0,2.35,1.68,1.42,'#fa7147');
    // A recognisable threshold: dressed timber, porch boards, carved door panels and trail lights.
    for(let k=0;k<8;k++){
      box(q,k%2?'#cda478':'#bf8c61',0,.077,1.91+k*.081,1.24,.145,.076);
      for(const x of [-.5,.5])ball(q,brass,x,.152,1.91+k*.081,.019);
    }
    for(const x of [-.78,.78]){
      box(q,timber,x,1.28,1.72,.122,2.4,.13);
      beam(q,wood,[x,2.13,1.72],[x*.62,2.43,1.58],.11);
      box(q,'#775335',x,.14,1.73,.18,.27,.17);
      drum(q,'#b76f50',x*1.58,.225,2.06,.192,.37,1.12,10);
      flower(q,x*1.58,2.06,'#f0b89e',.8,.40);
    }
    for(let j=0;j<4;j++)box(q,'#257275',0,.63+j*.18,1.505,.63,.13,.022);
    ring(q,brass,0,1.69,1.563,.19,.028);
    box(q,timber,0,2.265,1.42,1.3,.16,.18);
    ball(q,navy,0,3.27,1.39,.52,.52,.09);
    ring(q,gold,0,3.27,1.48,.48,.055);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      box(q,milk,.36*Math.sin(a),3.27+.36*Math.cos(a),1.51,.036,.08,.05).rotation.z=-a;
    }
    beam(q,milk,[0,3.27,1.52],[.21,3.4,1.52],.046);
    beam(q,milk,[0,3.27,1.52],[-.1,3.56,1.52],.046);
    box(q,'#b05446',1.29,3.86,-.8,.55,1.34,.57);
    for(let i=0;i<3;i++)box(q,i===2?timber:'#e39a69',1.29,3.9+.32*i,-.8,.66,.085,.68);
    tree(p,-2.67,.40,.82,true);pine(p,-2.10,-2.19,1.39);pine(p,-1.37,-2.63,1.04);
    tree(p,1.62,-1.83,1.09);
    // An outdoor drafting table, lantern and a scarlet mailbox.
    box(p,wood,1.48,.92,-.65,1.4,.1,.74);
    for(const x of [.92,2.04])box(p,timber,x,.45,-.65,.11,.89,.58);
    box(p,milk,1.46,1,-.51,.57,.035,.45).rotation.y=.2;
    box(p,navy,1.26,1.31,-.88,.85,.53,.08);
    box(p,glass,1.26,1.31,-.83,.73,.43,.02);
    drum(p,brass,2.02,1.22,-.62,.067,.55);
    drum(p,gold,2.02,1.5,-.62,.2,.24,.36);
    box(p,timber,-1.57,.47,1.23,.15,.94,.14);
    box(p,red,-1.57,1.06,1.23,.58,.51,.38);
    box(p,milk,-1.57,1.1,1.43,.43,.078,.037);
    flagpole(p,1.77,.58,1.55,'#f15742');
  }
  function market(p){
    for(const [i,c] of ['#20a381','#527cca','#ab70cb'].entries()){
      const x=i-1,q=group(p,x*2.25,0,i===1?-.91:.28);
      q.rotation.y=-x*.48;
      box(q,wood,0,.12,0,1.97,.22,1.73);
      box(q,'#fce2af',0,1.1,-.59,1.79,1.87,.18);
      for(const u of [-.88,.88])box(q,timber,u,1,.48,.09,2,.09);
      box(q,c,0,.57,.5,1.8,.77,.47);
      box(q,milk,0,.98,.49,1.96,.1,.61);
      for(let k=0;k<4;k++)box(q,wood,0,.37+.18*k,.74,1.6,.042,.04);
      box(q,c,0,2,-.32,2.07,.2,.98).rotation.x=.17;
      awning(q,0,1.8,.49,2.1,c);
      for(let k=0;k<4;k++){
        const u=(k-1.5)*.36;
        if(i===0)ball(q,['#d44d36','#e9b02a','#8bc95a','#e08047'][k],u,1.17,.44,.157);
        else if(i===1)box(q,navy,u,1.1+k*.048,.4,.26,.18+k*.1,.22);
        else box(q,[gold,red,'#54c9ba','#816acf'][k],u,1.2,.45,.28,.3,.27).rotation.y=k;
      }
    }
    const tower=group(p,0,0,-2.18);
    drum(tower,milk,0,1.58,0,.94,3.16,.73,8);
    for(const y of [2.4,3.12])drum(tower,wood,0,y,0,.88,.15,1,8);
    for(let i=0;i<8;i++){
      const [x,z]=polar(i*TAU/8,.68);
      box(tower,navy,x,2.79,z,.11,.56,.1);
    }
    drum(tower,'#7854a8',0,3.65,0,1.04,1.04,.05,8);
    ball(tower,gold,0,4.22,0,.18);
    for(const side of [-1,1]) {
      pine(p,side*2.47,-1.37,.95);
      for(let i=0;i<8;i++){
        const x=i*.39,y=2.95-.65*Math.sin(i/8*Math.PI),z=-1.65+i*.285;
        drum(p,[gold,milk,red][i%3],side*x,y,z,.01,.29,14,3);
        if(i)beam(p,timber,[side*(x-.39),2.95-.65*Math.sin((i-1)/8*Math.PI),z-.285],[side*x,y,z],.03);
      }
    }
    tree(p,2,-2.34,.79,true);tree(p,-1.76,-2.26,.92);
  }
  function airfield(p){
    const q=group(p,.48,.09,.33);q.rotation.y=.73;
    box(q,'#9b7754',0,.005,0,1.58,.08,4.63);
    for(let i=0;i<9;i++)box(q,milk,0,.049,(i-4)*.5,.15,.018,.32);
    ball(q,red,0,.81,0,.43,.41,1.68);
    ball(q,navy,0,1.09,-.32,.33,.22,.5);
    ball(q,glass,0,1.17,-.2,.29,.27,.31);
    ball(q,red,0,1.11,-1.33,.1,.54,.4);
    box(q,red,0,.91,-1.3,1.48,.11,.48);
    for(const h of [.67,1.44]){
      box(q,red,0,h,.26,4,.14,.82);
      for(const side of [-1,1]){
        box(q,milk,1.59*side,h,.26,.3,.158,.83);
        ball(q,red,2*side,h,.26,.24,.075,.4);
        for(const z of [-.05,.57])box(q,wood,side*1.37,1.04,z,.075,.78,.07);
      }
    }
    for(const side of [-1,1]){
      beam(q,navy,[side*.27,.69,.49],[side*.59,.28,.49]);
      drum(q,navy,side*.59,.29,.49,.23,.16).rotation.z=Math.PI/2;
    }
    drum(q,milk,0,.81,1.42,.32,.33).rotation.x=Math.PI/2;
    ball(q,gold,0,.81,1.68,.19);
    box(q,navy,0,.81,1.58,.13,1.45,.075).rotation.z=-.43;
    const t=group(p,-1.46,0,-1.38);
    drum(t,milk,0,1.35,0,.9,2.7,.65,10);
    for(let i=0;i<2;i++)drum(t,red,0,.94+1.15*i,0,.84-i*.13,.29,.96,10);
    drum(t,navy,0,2.7,0,.79,.16,1,10);drum(t,lamp,0,2.98,0,.53,.46,1,10);
    drum(t,red,0,3.47,0,.78,.56,0,10);
    windowPane(t,0,1.45,.75,.31,.38);
    pine(p,.25,-2.26,.9);pine(p,1.4,-2,.71);
    flagpole(p,2.35,-.5,2.4,red);
  }
  function starfisher(p){
    const q=group(p,.12,0,-.67);
    drum(q,'#35889c',0,.16,0,2.06,.36,1,20);
    drum(q,'#7aeddf',0,.38,0,1.9,.09,1,20);
    drum(q,milk,0,.6,0,.79,.45,1.28);
    for(let i=0;i<10;i++){
      const a=i*TAU/10,[x,z]=polar(a,1.95);
      const petal=group(q,0,0,0);petal.rotation.y=a;
      ball(petal,i%2?'#e378ae':'#fff1cc',0,1.17,.8,.45,.22,.85).rotation.x=.15;
      ball(petal,'#f2a6cb',0,1.38,.5,.28,.18,.52).rotation.x=.64;
      drum(q,brass,x,.65,z,.087,.77);
      ball(q,lamp,x,1.05,z,.136);
    }
    const halo=ring(q,brass,0,1.05,0,1.97);
    halo.rotation.x=Math.PI/2;
    ring(q,gold,0,2.15,-.94,1.96);
    ring(q,brass,0,2.15,-.94,1.77,.044);
    for(let i=0;i<12;i++){
      const [x,y]=polar(i*TAU/12,1.86);
      pebble(q,lamp,x,y+2.15,-.94,.109);
    }
    for(const side of [-1,1]){
      tree(p,side*2.43,-.43,1.28,true);pine(p,side*1.63,-2.13,1.26);
      for(let i=0;i<4;i++)flower(p,side*2.36+Math.sin(i)*.5,.93+i*.33,i%2?'#ffe4f0':'#9e75ce',1.21);
    }
    const fall=group(p,0,0,0);fall.rotation.y=.36;
    box(fall,glass,0,.03,2,.93,.08,3.5);
    for(let k=0;k<(expedition?0:6);k++){
      const h=3.3+.76*Math.cos(k*2);
      const x=(k-2.5)*.17;
      box(fall,['#8ce8ed','#4bb9db','#47a6c9'][k%3],x,-h/2,3.72,.18,h+.11,.18);
      ball(fall,'!#c9fafa',x,.09,3.69,.147);
    }
  }
  function midnightpost(p){
    // A brass-trimmed electric shuttle waits at the island platform.
    const train=group(p,0,0,.04);train.rotation.y=-.27;
    box(train,wood,0,.071,-.91,4.56,.14,1.11);
    for(const x of [-1.68,1.68])box(train,navy,x,1.24,-.86,.12,2.34,.12);
    for(const s of [-1,1]){
      const roof=box(train,'#438c86',0,2.36,-.87+s*.5,4.48,.136,1.1);
      roof.rotation.x=s*.31;
      box(train,brass,0,2.17,-.87+s,4.56,.099,.083);
    }
    drum(train,navy,0,2.43,.268,.457,.175,1,24).rotation.x=Math.PI/2;
    drum(train,milk,0,2.43,.364,.362,.055,1,24).rotation.x=Math.PI/2;
    beam(train,navy,[0,2.43,.409],[0,2.69,.409],.042);
    beam(train,navy,[0,2.43,.409],[.187,2.333,.409],.043);
    for(let i=-7;i<=7;i++)box(train,timber,i*.394,.071,.72,.189,.102,1.21);
    for(const z of [.248,1.19])box(train,navy,0,.14,z,6.1,.09,.071);
    pine(p,-1.811,-1.327,.65);pine(p,1.53,-1.638,.71);
  }
  function journal(p){
    const q=group(p,.12,0,-.27);
    drum(q,milk,0,.57,0,1.19,1.09,.91,16);
    for(let i=0;i<10;i++){
      const [x,z]=polar(i*TAU/10,1.13);
      box(q,navy,x,.59,z,.23,.52,.14).rotation.y=Math.PI/2-i*TAU/10;
    }
    drum(q,gold,0,1.13,0,1.21,.12,1,16);
    ball(q,'#446ab0',0,1.16,0,1.14,1,1.14);
    const lens=group(q,.63,1.84,.21);
    lens.rotation.z=-.98;lens.rotation.x=.49;
    drum(lens,brass,0,0,0,.23,1.59,1.61);
    drum(lens,navy,0,.77,0,.44,.32);
    drum(lens,glass,0,.94,0,.32,.06);
    pine(p,-1.39,-.08,.63);
  }
  if (expedition){
    const terrace=makeTerrace(scene,nodes[0].x,nodes[0].z,kit);
    const landmarks=[];
    for(const n of nodes.slice(0,stops.length)){
      const root=group(scene,n.x,n.y+(n.i===0?terraceTop:0),n.z);
      ({house,market,windward:airfield,starfisher,brassmarch:journal,midnightpost})[n.id](root);
      build(root);landmarks.push(root);
    }
    const windowGeo=new T.PlaneGeometry(1,1),windowMat=new T.MeshBasicMaterial({color:'#ffd58a',toneMapped:false});
    const glasswork=new T.Group();scene.add(glasswork);glasswork.visible=false;
    for(const {matrix,w,h} of windows){
      const pane=new T.Mesh(windowGeo,windowMat);
      pane.matrix.copy(matrix).scale(new T.Vector3(w,h,1));pane.matrixAutoUpdate=false;glasswork.add(pane);
    }
    const {player,pose}=createCourier(kit);
    scene.add(player);player.visible=!hidePlayer;
    return {player,pose,setNight:value=>glasswork.visible=value,tick(t){
      kit.tick(t);
      const n=nodes[4],d=drift(n,t);
      landmarks[4].position.set(n.x+d[0],n.y+d[1],n.z+d[2]);
    },dispose(){kit.dispose();terrace.dispose();windowGeo.dispose();windowMat.dispose();}};
  }
  const terrace=makeTerrace(scene,stops[0].x,stops[0].z,kit);
  for(const stop of stops){
    const raised=stop.id==='house';
    const p=group(land,stop.x,raised?terraceTop:0,stop.z);
    if(!raised)base(p,stop);
    ({house,market,windward:airfield,starfisher,brassmarch:journal,midnightpost})[stop.id](p);
  }
  routes.forEach(bridge);
  build(land);
  const shuttleRoot=new T.Group();
  shuttleRoot.position.set(stops[5].x,0,stops[5].z+.04);shuttleRoot.rotation.y=-.27;
  const train=group(shuttleRoot);train.scale.x=.77;
    for(const x of [-1.32,1.32]){
      drum(train,navy,x,.362,.72,.295,1.04,1,16).rotation.x=Math.PI/2;
      drum(train,gold,x,.362,1.251,.124,.06).rotation.x=Math.PI/2;
    }
    box(train,'#ce4a38',0,.945,.72,3.91,1.07,1.25);
    box(train,milk,0,1.298,.72,3.91,.556,1.261);
    box(train,navy,0,1.627,.72,4.09,.162,1.378);
    box(train,gold,0,.897,.72,3.92,.065,1.263);
    for(let j=-2;j<=2;j++){
      const x=j*.726;
      box(train,navy,x,1.271,.72,.608,.452,1.282);
      box(train,glass,x-.016,1.292,.72,.53,.377,1.29);
      box(train,milk,x-.115,1.294,1.374,.039,.348,.028).rotation.z=-.38;
    }
    for(const s of [-1,1]){
      box(train,navy,s*1.951,1.304,.72,.047,.45,.84);
      for(const z of [.31,1.11])ball(train,lamp,s*1.958,.727,z,.093);
    }

  build(shuttleRoot,t=>{
    const [x,z]=[stops[5].x,stops[5].z+.04],phase=t%15;
    const smooth=x=>x*x*(3-2*x);
    const run=phase<4.1?-1.13+1.13*smooth(phase/4.1):phase<10?0:1.13*smooth((phase-10)/5);
    shuttleRoot.position.set(x+run*Math.cos(-.27),0,z-run*Math.sin(-.27));
  });
  const racingWater=new T.Group();
  racingWater.position.set(stops[3].x,0,stops[3].z);racingWater.rotation.y=.36;
  for(let k=0;k<11;k++){
    const x=(k%3-1)*.21; const z=.57+(k*.293)%3.14;
    box(racingWater,k%3?'!#b8f3ef':'!#c8faf4',x,.082,z,.022,.011,.15+k%3*.07);
  }
  build(racingWater,t=>{racingWater.position.x=stops[3].x+Math.sin(.36)*((t*.32)%.29);racingWater.position.z=stops[3].z+Math.cos(.36)*((t*.32)%.29);});
  const nightWindows=new T.Group(),windowGeo=new T.PlaneGeometry(1,1);
  const windowMat=new T.MeshBasicMaterial({color:'#ffcf7e',toneMapped:false});
  for(const {matrix,w,h} of windows){
    const pane=new T.Mesh(windowGeo,windowMat);
    pane.matrix.copy(matrix).scale(new T.Vector3(w,h,1));pane.matrixAutoUpdate=false;nightWindows.add(pane);
  }
  nightWindows.visible=false;scene.add(nightWindows);


  function rotor(x,y,z) {
    const sails=new T.Group();sails.position.set(x,y,z);
    for(let k=0;k<4;k++){
      const wing=group(sails);wing.rotation.z=k*TAU/4;
      box(wing,timber,0,.79,0,.09,1.73,.088);
      box(wing,milk,.16,.99,0,.28,1.23,.06);
      box(wing,red,.16,1.39,.01,.29,.18,.07);
    }
    ball(sails,gold,0,0,.08,.19);
    build(sails,t=>sails.rotation.z=t*.48+.5);
  }
  rotor(stops[2].x-1.46,2.73,stops[2].z-.49);
  const prism=new T.Group();prism.position.set(stops[3].x+.12,2.4,stops[3].z-.67);
  for(const dy of [-1,1]){
    const tip=drum(prism,dy<0?'#6b63eb':'!#96ffff',0,.39*dy,0,.55,.78,0,6);
    if(dy<0)tip.rotation.z=Math.PI;
  }
  ring(prism,gold,0,0,0,.72,.045).rotation.x=1.12;
  build(prism,t=>{prism.rotation.y=t*.81;prism.position.y=2.31+.18*Math.sin(t*2);});

  const balloon=new T.Group();balloon.position.set(9.05,3,-7);
  for(let i=0;i<10;i++){
    const [x,z]=polar(i*TAU/10,.59);
    ball(balloon,i%2?'#ff7957':milk,x,1.28,z,.49,1.24,.49);
    beam(balloon,timber,[x,.75,z],[x*.53,-.74,z*.53],.035);
  }
  drum(balloon,brass,0,.25,0,.49,.27,1.4);
  drum(balloon,wood,0,-.86,0,.37,.5,1.22,8);
  drum(balloon,gold,0,-.62,0,.48,.094,1,8);
  ball(balloon,gold,0,2.45,0,.26,.17,.26);
  build(balloon,t=>{balloon.position.y=3+.43*Math.sin(t*.73);balloon.rotation.y=.13*t;});

  // Silhouettes over the cloud sea.
  const clouds=new T.Group();
  for(const [x,y,z,s] of [[-13,-4.6,4,1.18],[11,-5,4,1.31],[15,-4,-9,1.44],[-15,-3,-9,1.53],[.8,-5,-13,1.5],[-5,-5,-5,.74],[-5,-6,9,1.23],[4,-5,-2,.84],[4,-7,11,2.1]]){
    const q=group(clouds,x,y,z);q.scale.setScalar(s);
    for(let j=0;j<7;j++){
      const h=.36+Math.sin(j*Math.PI/6)*(.35+random()*.93);
      ball(q,'#f5fcff',(j-3)*.85,h*.59,random(),.78+h*.46,h,.76+h*.2);
    }
  }
  build(clouds,t=>clouds.position.x=Math.sin(t*.19)*.85);
  const sparks=new T.Group();
  for(let i=0;i<55;i++){
    const x=28*random()-14,z=16*random()-8,y=3*random();
    pebble(sparks,i%3?'!#fff5ac':'!#ffffff',x,y,z,.038,.09,.038);
  }
  build(sparks,t=>{sparks.position.y=Math.sin(t*.63)*.33;sparks.rotation.y=.03*Math.cos(t*.47);});

  const {player,pose}=createCourier(kit);
  scene.add(player);
  const contactGeo=new T.CircleGeometry(.39,26);
  const contactMat=new T.MeshBasicMaterial({color:'#30463b',opacity:.20,transparent:true,depthWrite:false});
  const contact=new T.Mesh(contactGeo,contactMat);contact.rotation.x=-Math.PI/2;contact.scale.y=.71;contact.position.y=.047;
  player.add(contact);
  player.visible=!hidePlayer;
  return {tick:kit.tick,dispose(){kit.dispose();terrace.dispose();windowGeo.dispose();windowMat.dispose();contactGeo.dispose();contactMat.dispose();},setNight(value){nightWindows.visible=value;},player,pose};
}
