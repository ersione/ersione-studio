import { Group } from 'three';

// A single rig in both scenes. Each independently moving part is baked into
// a few instanced shapes; walking never rebuilds materials or vertex buffers.
export function createCourier(kit) {
  const {box,ball,drum,ring,beam,build}=kit;
  const ink='#192e44', denim='#355879', brass='#edaa45', leather='#9c4f31';
  const skin='#ffcc9e', coral='#ee7754', cream='#fff2cf', teal='#1ab8ae', coat='#fa7e35';
  const player=new Group(), torso=new Group();
  player.add(torso);
  const part=(parent,x,y,z,make)=>{
    const pivot=new Group();
    make(pivot);
    build(pivot);
    pivot.traverse(obj=>obj.castShadow=false);
    parent.add(pivot);
    pivot.position.set(x,y,z);
    return pivot;
  };
  part(torso,0,.765,0,q=>{
    drum(q,coat,0,0,0,.339,.49,.83,16);
    drum(q,'#c65129',0,-.204,0,.347,.07,.98,16);
    box(q,cream,0,.006,.315,.035,.391,.041);
    for(const side of [-1,1]){
      box(q,'#cf5329',.19*side,-.095,.247,.135,.115,.073).rotation.y=side*.54;
      box(q,brass,.19*side,-.05,.266,.142,.033,.056).rotation.y=side*.54;
      beam(q,leather,[.223*side,.227,.22],[.265*side,.006,.211],.059);
      box(q,brass,.263*side,.041,.228,.07,.06,.044);
    }
    // Folded canvas backpack and rolled chart, visible when walking away.
    box(q,leather,0,.026,-.316,.48,.47,.25);
    box(q,'#ce7844',0,.134,-.438,.48,.19,.061);
    box(q,brass,0,.052,-.484,.108,.089,.031);
    drum(q,cream,0,.295,-.333,.075,.608,1,10).rotation.z=Math.PI/2;
    for(const x of [-.168,.168])drum(q,leather,x,.295,-.333,.079,.064).rotation.z=Math.PI/2;
    drum(q,teal,0,.253,0,.351,.136,.95,16);
    ball(q,'#70e2ce',.217,.206,.253,.126,.09,.093);
  });
  const scarf=part(torso,.22,1.01,-.23,q=>{
    for(const [x,z,l] of [[.14,.08,.36],[.05,0,.47]]){
      box(q,teal,x,-l/2,z,.13,l,.056);
      box(q,cream,x,-l+.062,z,.132,.034,.06);
    }
  });
  const head=part(torso,0,1.397,0,q=>{
    ball(q,skin,0,0,0,.416,.381,.396);
    ball(q,'#5f4034',0,.061,-.107,.438,.371,.363);
    for(const side of [-1,1]){
      ball(q,skin,.403*side,-.024,.02,.072,.088,.073);
      ball(q,coral,.447*side,-.02,.047,.021,.045,.041);
      ball(q,'#5f4034',.358*side,.084,.097,.059,.131,.074);
      ball(q,'#f88a76',side*.244,-.078,.31,.074,.038,.024).rotation.y=side*.59;
      beam(q,'#733f35',[0,-.137,.371],[side*.058,-.111,.372],.021);
    }
    ball(q,'#f9a672',0,-.057,.389,.039,.032,.023);
    // Navy aviator cap, curved visor, leather band and brass-rimmed goggles.
    ball(q,ink,0,.235,-.027,.462,.272,.441);
    ball(q,denim,0,.175,.268,.38,.041,.254);
    ball(q,ink,0,.198,.284,.386,.045,.25);
    ball(q,brass,0,.501,-.027,.067,.031,.06);
    drum(q,leather,0,.285,-.028,.449,.091,.954,20);
    for(const x of [-.162,.162]){
      const angle=x*1.92;
      ring(q,brass,x,.306,.37,.124,.025).rotation.y=angle;
      ball(q,'#1b596c',x,.306,.369,.114,.112,.021).rotation.y=angle;
      ball(q,'#8cebf1',x-.029,.343,.389-angle*.03,.057,.024,.014).rotation.z=.55;
    }
    box(q,brass,0,.309,.413,.083,.046,.052);
  });
  const eyes=part(head,0,.006,.358,q=>{
    for(const x of [-.138,.138]){
      ball(q,ink,x,0,0,.043,.071,.027);
      ball(q,'!#fff6d9',x-.009,.031,.025,.013);
    }
  });
  const legs=[],arms=[];
  for(const side of [-1,1]){
    legs.push(part(torso,side*.154,.556,0,q=>{
      drum(q,denim,0,-.172,0,.108,.339,1.14);
      drum(q,cream,0,-.282,0,.116,.061);
      ball(q,leather,0,-.364,.039,.133,.119,.193);
      ball(q,ink,0,-.422,.041,.136,.068,.196);
      box(q,brass,.099*side,-.339,.083,.046,.042,.096);
    }));
    arms.push(part(torso,side*.302,.966,0,q=>{
      ball(q,coat,0,-.122,0,.126,.219,.137);
      drum(q,cream,0,-.268,0,.114,.064);
      ball(q,skin,0,-.364,0,.106,.123,.103);
      ball(q,skin,-side*.05,-.346,.076,.051);
    }));
  }
  let step=0,pace=0;
  function pose(t,dt,moving,heading,reduced){
    if(heading!=null){
      const delta=heading-player.rotation.y;
      player.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(reduced?1:Math.min(1,dt*19));
    }
    pace=reduced?0:pace+((moving?1:0)-pace)*Math.min(1,dt*13);
    step+=dt*11*pace;
    const sway=Math.sin(step)*pace, idle=reduced?0:Math.sin(t*2.65)*(1-pace);
    torso.position.y=Math.abs(sway)*.064+idle*.013;
    torso.rotation.z=-sway*.047;
    head.rotation.x=-.18+idle*.035;
    head.rotation.y=reduced?0:Math.sin(t*1.73)*.08*(1-pace);
    eyes.scale.y=reduced?1:Math.min(1,.1+Math.abs(t%4.6-3.3)*13);
    scarf.rotation.x=.54+pace*.56+idle*.11;
    scarf.rotation.z=.37+sway*.24;
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      legs[i].rotation.x=side*sway*.69;
      arms[i].rotation.x=-side*sway*.56;
      arms[i].rotation.z=side*(.23+idle*.048+pace*.08);
    }
  }
  pose(0,0,false,null,true);
  return {player,pose};
}

// Canvas fallback for machines without WebGL. Retain the travel coat,
// brass goggles, teal scarf and walking cycle, even at phone scale.
export function paintCourier(ctx,x,y,size,step=0,direction=1){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(direction*size/63,size/63);
  const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const disc=(color,x,y,w,h=w)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
  };
  disc('#27444240',0,-1,15,4);
  for(const i of [-1,1]){
    const height=i*step*3;
    fill('#37597a',6*i-4,-21,8,16+height);
    disc('#713927',6*i+1,-5+height,6,4);
    disc('#ffca97',i*13,-23-height,4,5);
  }
  disc('#fb8239',0,-24,12,12);
  fill('#ffebc2',0,-32,2,18);
  fill('#11a99f',-12,-36,24,6);
  fill('#11a99f',-18,-34,8,9);
  disc('#ffcb98',0,-43,15,13);
  for(const i of [-1,1]){
    disc('#263245',6*i,-43,1.8,2.6);
    disc('#f99174',9*i,-39,2.5,1.5);
  }
  disc('#1c3148',0,-54,16,9);
  disc('#33557a',1,-48,16,3);
  for(const i of [-1,1]){
    disc('#f6b43a',6*i,-54,5);
    disc('#24617b',6*i,-54,3.5);
    disc('#9fe6ed',6*i-1,-55,1.55);
  }
  ctx.restore();
}
