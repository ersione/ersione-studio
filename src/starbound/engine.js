export const SAVE_KEY = 'ersione-starbound-v1';
export const SAVE_VERSION = 1;
export const MAX_FLUX = 8;
export const DECK_LIMIT = 25;

const make=(name,type,cost,sigil,fx,story)=>({name,type,cost,sigil,fx,story});
export const CARD_TYPES={attack:'공격',skill:'항해',power:'신호'};
export const CARDS={
 cut:make('별빛 가르기','attack',1,'slash',{hit:7},'칼날 끝에 남은 북극성의 잔향.'),
 guard:make('성진 방패','skill',1,'shield',{block:7},'별가루가 갑판 위에 잠깐 머문다.'),
 gleam:make('나침별','attack',1,'eye',{hit:4,mark:2},'보이지 않던 틈에 빛이 닿는다.'),
 kindle:make('불씨 채집','skill',0,'star',{flux:2},'어둠에 던진 작은 씨앗.'),
 spear:make('혜성 투창','attack',2,'comet',{hit:15},'긴 꼬리가 어둠을 두 쪽 낸다.'),
 tide:make('항성 너울','skill',1,'wave',{block:5,flux:2},'돛이 바다보다 먼저 빛을 읽는다.'),
 recoil:make('역위상','skill',1,'mirror',{block:4,weaken:2},'밀려오는 신호를 뒤집는다.'),
 search:make('관측 일지','skill',0,'book',{draw:2},'고요가 오기 전, 다음 장을 펼쳐 둔다.'),
 filament:make('백야 실타래','attack',1,'thread',{hit:3,strikes:3},'빛이 지나간 자리에 세 줄의 흉터.'),
 nova:make('신성 개화','attack',1,'sun',{hit:5,spend:3},'모은 섬광이 단 한 번에 꽃핀다.'),
 breaker:make('궤도 분쇄','attack',2,'planet',{hit:18,pierce:true},'방호막 바깥이 아니라 중심을 겨눈다.'),
 flare:make('측풍 점화','power',1,'flame',{flux:4,energy:1,once:true},'위험을 먹고 살아나는 푸른 불.'),
 sail:make('그믐 돛','skill',1,'crescent',{block:10,draw:1},'어둠을 받아 부풀어 오르는 돛.'),
 orbit:make('동반성','power',1,'orbit',{regen:2,once:true},'두 별이 서로의 길을 비춘다.'),
 medicine:make('새벽의 약병','power',1,'mend',{heal:7,block:4,once:true},'해가 뜨기 전 거둔 마지막 빛.'),
 eclipse:make('개기식','attack',2,'eclipse',{hit:11,mark:2,weaken:1},'한낮에서 그림자를 빌려온다.'),
 pulse:make('메아리 포','attack',1,'pulse',{hit:6,flux:1,threshold:4},'불씨가 넷 이상이면 피해 +6.'),
 glass:make('수정 렌즈','skill',0,'gem',{mark:1,weaken:1,once:true},'유리 안에서 진실만 뒤집힌다.'),
 mantle:make('성운 외투','skill',2,'shield',{block:16,flux:2},'차가운 비늘처럼 별구름을 덮는다.'),
};

export const CAPTAINS={
 cassia:{name:'카시아',title:'황혼의 방패',sigil:'shield',accent:'#9fbeb9',hp:62,relic:'hull',detail:'높은 선체와 방어 카드. 공격을 읽으며 안전하게 버팁니다.',deck:['cut','cut','cut','guard','guard','guard','tide','recoil','spear','kindle']},
 yura:{name:'유라',title:'신성의 징조',sigil:'sun',accent:'#f0b176',hp:52,relic:'ember',detail:'불씨를 모은 뒤 신성 개화로 한 번에 터뜨립니다.',deck:['cut','cut','guard','guard','gleam','kindle','kindle','tide','pulse','nova']},
 oren:{name:'오렌',title:'밤길의 표식',sigil:'eye',accent:'#c9aedc',hp:55,relic:'lens',detail:'카드를 더 뽑고 적을 노출시켜 공격 순서를 짭니다.',deck:['cut','cut','cut','guard','guard','gleam','gleam','search','filament','recoil']},
};

export const RELICS={
 hull:{name:'황동 외판',sigil:'shield',desc:'전투 시작 시 첫 턴 보호 6.'},
 ember:{name:'꺼지지 않는 심지',sigil:'flame',desc:'전투 시작 시 불씨 3.'},
 lens:{name:'종이 성도',sigil:'eye',desc:'전투 시작 시 손패 +1.'},
 bell:{name:'항로의 종',sigil:'orbit',desc:'전투 승리 시 선체 4 수리.'},
 comet:{name:'혜성의 조각',sigil:'comet',desc:'매 전투 첫 공격 피해 +5.'},
 hourglass:{name:'느린 모래시계',sigil:'time',desc:'매 전투 2번째 턴에 동력 +1, 손패 +1.'},
 compass:{name:'뒤집힌 나침반',sigil:'star',desc:'전투 시작 시 적에게 노출 2.'},
 astrolabe:{name:'푸른 아스트롤라베',sigil:'orbit',desc:'턴 종료 시 불씨 3 이상이면 보호 +4.'},
 moon:{name:'월석',sigil:'crescent',desc:'선체 최대치 +9, 즉시 9 수리.'},
 lantern:{name:'무인 등대',sigil:'sun',desc:'매 전투 3번째 턴에 선체 5 수리.'},
 sails:{name:'양면 돛',sigil:'wave',desc:'전투 시작 시 첫 턴 동력 +1.'},
 copper:{name:'동전뿌리',sigil:'gem',desc:'전투 승리 시 별가루 +8.'},
};

const at=(name,damage,hits=1,extra={})=>({name,damage,hits,...extra});
const ward=(name,block,extra={})=>({name,block,...extra});
export const ENEMIES={
 baleen:{name:'성도 포식자',caption:'성도에 남겨진 오래된 그림자',sigil:'baleen',color:'#da9b86',hp:26,patterns:[at('꼬리 휩쓸기',7),ward('검은 별비늘',6),at('쌍궤도 물기',5,2)]},
 moth:{name:'항성 나방',caption:'등불로 향하는 어긋난 궤도',sigil:'moth',color:'#a9c9b6',hp:29,patterns:[at('인광 가루',5,1,{drain:1}),at('낙하',10),ward('날개 접기',8)]},
 gate:{name:'녹슨 파수꾼',caption:'목적을 잊은 오래된 관문',sigil:'eye',color:'#cfb987',hp:35,patterns:[ward('경계 태세',8),at('한밤의 철퇴',12),at('폐쇄 명령',8,1,{block:5})]},
 corvid:{name:'잔광 까마귀',caption:'죽은 별의 마지막 목소리',sigil:'moth',color:'#c5ace7',hp:39,patterns:[at('별의 조각',3,3),at('금빛 급강하',14),ward('낡은 주술',11,{heal:3})]},
 echo:{name:'메아리 망령',caption:'앵커 안에서 울리는 백 년 전의 신호',sigil:'eye',color:'#c0b4ed',hp:44,patterns:[at('첫 번째 메아리',10),at('두 번째 메아리',6,2),at('숨을 삼킨 밤',8,1,{drain:1})]},
 viper:{name:'유성 뱀',caption:'얼음 아래에서 타오르는 한 줄기 궤적',sigil:'viper',color:'#e5ab8e',hp:48,patterns:[at('달무리 강습',12),ward('비늘 갈이',10,{heal:4}),at('엇갈린 송곳니',8,2)]},
 leviathan:{name:'성운 해룡',caption:'관측선 세 척을 길 잃게 한 거대한 짐승',sigil:'viper',color:'#cba9eb',hp:42,patterns:[at('은빛 낙뢰',11),ward('성운 휘감기',10),at('쌍열 분사',8,2),at('허공 삼키기',14,1,{drain:1})]},
 orchid:{name:'자정의 난초',caption:'빛을 먹고 피어나는 함선 크기의 꽃',sigil:'moth',color:'#ed9eb6',hp:48,patterns:[ward('불길한 개화',11),at('꽃가루 벼락',6,3),at('모래시계의 뿌리',12,1,{drain:1}),ward('새순',7,{heal:5})]},
 guardian:{name:'그을린 관측자',caption:'안쪽에서 닫힌 별자리의 문지기',sigil:'eye',color:'#dbc18b',hp:56,patterns:[at('잡음 파열',10,1,{block:6}),at('삼중 신호',7,3),ward('기억의 재생',10,{heal:6}),at('일제 사격',17)]},
 emperor:{name:'무광왕',caption:'사라진 별자리들이 하나의 그림자가 되었다',sigil:'emperor',color:'#efb081',hp:77,patterns:[at('왕의 손짓',12,1,{block:5}),at('흑월의 연타',8,2),ward('끝없는 밤',15,{heal:5}),at('운명 절단',20)],enraged:[at('갈라진 하늘',18),at('빛을 가르는 손',7,3),at('검은 별폭발',23,1,{drain:1}),ward('공허의 왕관',16,{heal:5})]},
};

export const NODES={
 battle:{name:'조우',sigil:'comet',color:'#e5a285',detail:'적을 물리치고 카드 한 장을 선택합니다.'},
 elite:{name:'위험 구역',sigil:'eye',color:'#eab58d',detail:'강한 적을 물리치면 카드와 유물을 얻습니다.'},
 repair:{name:'정박소',sigil:'mend',color:'#9fc4b8',detail:'선체 수리 또는 별가루로 카드 정비.'},
 cache:{name:'표류함',sigil:'gem',color:'#e7c88a',detail:'유물 또는 수리용 별가루를 선택합니다.'},
 anomaly:{name:'별무리 변칙',sigil:'orbit',color:'#c2afe7',detail:'안전한 수확과 대가 있는 보상 중 선택합니다.'},
 boss:{name:'무광의 문',sigil:'eclipse',color:'#f0bb91',detail:'무광왕을 쓰러뜨려 원정을 끝냅니다.'},
};
export const CHAPTERS=['조난 신호','외곽 항로','부서진 성도','연무의 바다','고요의 벽','새벽의 초계','무광의 문'];
const NORMAL_ENEMIES=['baleen','moth','gate','corvid','echo','viper'];
const SPECIAL_ENEMIES=['leviathan','orchid','guardian'];
const PRIZES=['gleam','kindle','spear','tide','recoil','search','filament','nova','breaker','flare','sail','orbit','medicine','eclipse','pulse','glass','mantle'];
const VAULT=['filament','flare','orbit','breaker','medicine','eclipse','glass','mantle'];
const ARTIFACTS=Object.keys(RELICS).filter(key=>!['hull','ember','lens'].includes(key));

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const clone=s=>typeof structuredClone==='function'?structuredClone(s):JSON.parse(JSON.stringify(s));
const take=(s,list,n)=>shuffle(s,list).slice(0,n);
function next(s){
 let n=s.rng>>>0;
 n^=n<<13;n^=n>>>17;n^=n<<5;
 s.rng=n>>>0;
 return s.rng/4294967296;
}
function shuffle(s,list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(next(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
function normalizeSeed(seed){
 if(seed===undefined || seed===null || seed==='')return Math.floor(Math.random()*4294967295)||1;
 if(Number.isFinite(Number(seed)))return (Number(seed)>>>0)||1;
 return ([...String(seed)].reduce((a,v)=>Math.imul(a^v.codePointAt(0),16777619),2166136261)>>>0)||1;
}
const getNode=(s,id)=>s.map.flat().find(node=>node.id===id);
const has=(s,id)=>s.relics.includes(id);
const heal=(s,n)=>{const old=s.hp;s.hp=Math.min(s.maxHp,s.hp+n);return s.hp-old;};
function gainRelic(s,id){if(!RELICS[id]||has(s,id))return;s.relics.push(id);if(id==='moon'){s.maxHp+=9;heal(s,9);}}
function log(c,text){c.log=[text,...c.log].slice(0,10);}

function buildMap(s){
 const templates=[['battle'],['battle','elite','repair'],['cache','battle','anomaly'],['elite','repair','battle'],['anomaly','battle','cache'],['repair','elite','battle'],['boss']];
 return templates.map((kinds,col)=>{
 const cells=kinds.length===3?shuffle(s,kinds):kinds;
 return cells.map((kind,index)=>{
 const row=cells.length===1?1:index;
 const enemy=kind==='boss'?'emperor':kind==='battle'?NORMAL_ENEMIES[col]:kind==='elite'?SPECIAL_ENEMIES[col===1?0:col===3?1:2]:null;
 return {id:`${col}-${row}`,col,row,kind,enemy,next:col===6?[]:col===5?['6-1']:[0,1,2].filter(r=>Math.abs(r-row)<=1).map(r=>`${col+1}-${r}`)};
 });
 });
}

export function newRun({seed,captain='cassia',difficulty='charted'}={}){
 const profile=CAPTAINS[captain]||CAPTAINS.cassia;
 const actualSeed=normalizeSeed(seed);
 const state={version:SAVE_VERSION,seed:actualSeed,rng:actualSeed,captain:CAPTAINS[captain]?captain:'cassia',difficulty:difficulty==='uncharted'?'uncharted':'charted',
   phase:'map',hp:profile.hp,maxHp:profile.hp,dust:12,deck:profile.deck.map(id=>({id,upgrade:false})),relics:[profile.relic],
   map:[],node:null,path:[],combat:null,choices:null,turns:0,wins:0,elites:0,played:0,lastEvent:null};
 state.map=buildMap(state);
 return state;
}

export function reachable(s){
 if(s?.phase!=='map')return [];
 return s.node?(getNode(s,s.node)?.next||[]):s.map[0].map(n=>n.id);
}

export function cardFx(card){
 const {fx}=CARDS[card.id];
 if(!card.upgrade)return fx;
 const o={...fx};
 if(o.hit)o.hit+=o.strikes?1:o.hit>=10?4:3;
 if(o.block)o.block+=o.block>=10?4:3;
 if(o.mark)o.mark++;
 if(o.weaken)o.weaken++;
 if(o.heal)o.heal+=3;
 if(o.regen)o.regen++;
 if(o.flux)o.flux++;
 if(o.spend)o.spend++;
 if(o.draw)o.draw++;
 return o;
}
export function fxText(card){
 const f=cardFx(card),out=[];
 if(f.hit)out.push(`피해 ${f.hit}${f.strikes?' × '+f.strikes:''}${f.pierce?' (관통)':''}`);
 if(f.block)out.push('보호 '+f.block);
 if(f.mark)out.push('노출 '+f.mark);
 if(f.weaken)out.push('약화 '+f.weaken);
 if(f.flux)out.push('불씨 +'+f.flux);
 if(f.energy)out.push('동력 +'+f.energy);
 if(f.draw)out.push(f.draw+'장 뽑기');
 if(f.heal)out.push('선체 수리 '+f.heal);
 if(f.regen)out.push('매 턴 시작 시 불씨 +'+f.regen);
 if(f.spend)out.push('불씨 전부 소모 · 개당 피해 +'+f.spend);
 if(f.threshold)out.push('불씨 '+f.threshold+' 이상이면 피해 +6');
 if(f.once)out.push('전투당 1회');
 return out;
}
export function enemyIntent(s){
 const c=s?.combat;
 if(!c)return null;
 const def=ENEMIES[c.enemy];
 const enraged=Boolean(def.enraged && c.hp*2<=c.maxHp);
 const choices=enraged?def.enraged:def.patterns;
 const intent=choices[(c.turn-1)%choices.length];
 const bonus=s.difficulty==='uncharted'&&intent.damage?2:0;
 let damage=(intent.damage||0)+bonus;
 if(c.weaken && damage)damage=Math.max(1,Math.floor(damage*.7));
 return {...intent,damage,enraged};
}
export function intentText(s){
 const i=enemyIntent(s);
 if(!i)return [];
 return [i.damage?`피해 ${i.damage}${i.hits>1?' × '+i.hits:''}`:null,i.block?'적 보호 +'+i.block:null,i.heal?'적 회복 '+i.heal:null,i.drain?'다음 턴 동력 −'+i.drain:null].filter(Boolean);
}

function draw(s,n){
 const c=s.combat;
 while(n-- >0 && c.hand.length<8){
 if(!c.draw.length){c.draw=shuffle(s,c.discard);c.discard=[];}
 if(!c.draw.length)break;
 c.hand.push(c.draw.pop());
 }
}
function startCombat(s,node){
 const def=ENEMIES[node.enemy],risk=s.difficulty==='uncharted'?1.16:1;
 const hp=Math.round(def.hp*risk);
 s.phase='combat';
 s.turns++;
 s.combat={enemy:node.enemy,hp,maxHp:hp,turn:1,energy:3+(has(s,'sails')?1:0),flux:has(s,'ember')?3:0,block:has(s,'hull')?6:0,ward:0,mark:has(s,'compass')?2:0,weaken:0,regen:0,attacks:0,draw:shuffle(s,clone(s.deck)),hand:[],discard:[],spent:[],log:['적의 다음 행동을 보고 카드를 골라 보세요.'],serial:0,feedback:null};
 draw(s,5+(has(s,'lens')?1:0));
}
function toMap(s,message){s.phase='map';s.combat=null;s.choices=null;s.lastEvent=message;}
function finish(s){
 const node=getNode(s,s.node);
 s.wins++;
 if(has(s,'bell'))heal(s,4);
 if(node.kind==='boss'){
 s.phase='victory';s.choices=null;s.lastEvent='잃어버린 별들이 다시 항로를 밝혔다.';return;
 }
 if(node.kind==='elite')s.elites++;
 const dust=(node.kind==='elite'?24:16)+(has(s,'copper')?8:0);
 s.dust+=dust;
 const options=ARTIFACTS.filter(id=>!has(s,id));
 s.choices={cards:take(s,PRIZES,3),relics:node.kind==='elite'?take(s,options,2):[],dust,cardTaken:false,relicTaken:false};
 s.phase='reward';
}

export function reduceRun(current,action){
 if(!current || !action || !validPhaseAction(current,action))return current;
 const s=clone(current);
 switch(action.type){
 case 'enter':{
 const node=getNode(s,action.id);
 s.node=node.id;s.path.push(node.id);s.lastEvent=null;
 if(node.enemy){startCombat(s,node);return s;}
 if(node.kind==='cache')s.choices={relics:take(s,ARTIFACTS.filter(id=>!has(s,id)),2)};
 if(node.kind==='anomaly')s.choices={vault:take(s,VAULT,1)[0]};
 s.phase=node.kind;return s;
 }
 case 'play':{
 const c=s.combat;
 const card=c.hand.splice(action.index,1)[0],data=CARDS[card.id],f=cardFx(card);
 c.energy=clamp(c.energy-data.cost+(f.energy||0),0,9);
 s.played++;c.serial++;
 let hit=0,soaked=0,bonus=0;
 if(f.hit){
 bonus+=(f.threshold && c.flux>=f.threshold)?6:0;
 if(f.spend){bonus+=c.flux*f.spend;c.flux=0;}
 if(c.attacks++===0&&has(s,'comet'))bonus+=5;
 const exposed=c.mark>0;
 for(let n=0;n<(f.strikes||1);n++){
 let dmg=f.hit+(n===0?bonus:0);
 if(exposed)dmg=Math.floor(dmg*1.5);
 const blocked=f.pierce?0:Math.min(c.ward,dmg);
 c.ward-=blocked;hit+=dmg-blocked;soaked+=blocked;
 }
 if(exposed)c.mark--;
 c.hp=Math.max(0,c.hp-hit);
 }
 c.block+=f.block||0;
 c.mark=clamp(c.mark+(f.mark||0),0,9);
 c.weaken=clamp(c.weaken+(f.weaken||0),0,9);
 c.flux=Math.min(MAX_FLUX,c.flux+(f.flux||0));
 c.regen+=f.regen||0;
 if(f.heal)heal(s,f.heal);
 if(f.draw)draw(s,f.draw);
 (f.once?c.spent:c.discard).push(card);
 const words=[hit?'피해 '+hit:null,soaked?'방호에 막힘 '+soaked:null,f.block?'보호 +'+f.block:null,f.flux?'불씨 +'+f.flux:null,f.mark?'노출 +'+f.mark:null,f.weaken?'약화 +'+f.weaken:null,f.heal?'선체 수리 '+f.heal:null].filter(Boolean);
 log(c,data.name+(words.length?' · '+words.join(' / '):' 사용'));
 c.feedback={side:f.hit?'enemy':'self',text:f.hit?(hit?'−'+hit:'막힘'):f.block?'보호 +'+f.block:f.flux?'불씨 +'+f.flux:data.name};
 if(c.hp===0)finish(s);
 return s;
 }
 case 'end':{
 const c=s.combat,i=enemyIntent(s);
 if(has(s,'astrolabe')&&c.flux>=3)c.block+=4;
 const strength=i.damage*(i.hits||1),blocked=Math.min(strength,c.block),damage=strength-blocked;
 s.hp=Math.max(0,s.hp-damage);
 c.ward=Math.min(38,c.ward+(i.block||0));c.hp=Math.min(c.maxHp,c.hp+(i.heal||0));
 if(i.damage&&c.weaken)c.weaken--;
 c.serial++;c.feedback={side:'self',text:damage?'−'+damage:blocked?'방어 성공':i.name};
 log(c,`${i.name} · ${damage?'선체 피해 '+damage:strength?'완전히 방어':(i.block?'적 보호 +'+i.block:'적 행동')}${i.drain?' / 동력 −'+i.drain:''}`);
 if(s.hp===0){s.phase='defeat';s.lastEvent='원정선의 별불이 꺼졌다.';return s;}
 c.discard.push(...c.hand);c.hand=[];
 c.turn++;s.turns++;c.block=0;
 const tempo=c.turn===2&&has(s,'hourglass');
 c.energy=3-(i.drain||0)+(tempo?1:0);
 c.flux=Math.min(MAX_FLUX,c.flux+c.regen);
 if(c.turn===3&&has(s,'lantern')){const amount=heal(s,5);if(amount)log(c,'무인 등대 · 선체 수리 '+amount);}
 draw(s,5+(tempo?1:0));return s;
 }
 case 'rewardCard':{
 if(action.id)s.deck.push({id:action.id,upgrade:false});
 s.choices.cardTaken=true;
 if(!s.choices.relics.length||s.choices.relicTaken)toMap(s,action.id?CARDS[action.id].name+' 획득':'카드 보상을 건너뛰었습니다.');
 return s;
 }
 case 'rewardRelic':{
 gainRelic(s,action.id);s.choices.relicTaken=true;
 if(s.choices.cardTaken)toMap(s,RELICS[action.id].name+' 획득');
 return s;
 }
 case 'cache':{
 if(action.id){gainRelic(s,action.id);toMap(s,RELICS[action.id].name+' 획득');}
 else{s.dust+=26;const n=heal(s,6);toMap(s,`별가루 +26${n?', 선체 +'+n:''}.`);}
 return s;
 }
 case 'anomaly':{
 if(action.choice==='risk'){s.hp-=8;s.deck.push({id:s.choices.vault,upgrade:true});toMap(s,'개량 카드 획득 · 선체 −8.');}
 else{s.dust+=16;toMap(s,'별가루 +16.');}
 return s;
 }
 case 'service':{
 if(action.choice==='heal'){const amount=heal(s,Math.ceil(s.maxHp*.33));toMap(s,amount?'선체 '+amount+' 수리.':'정박소에서 잠시 쉬었습니다.');}
 else if(action.choice==='forge'){s.dust-=20;s.deck[action.index].upgrade=true;toMap(s,CARDS[s.deck[action.index].id].name+' 개량.');}
 else if(action.choice==='purge'){s.dust-=15;const [removed]=s.deck.splice(action.index,1);toMap(s,CARDS[removed.id].name+' 제거.');}
 else toMap(s,'정박소에서 다시 출발했습니다.');
 return s;
 }
 default:return current;
 }
}
function validPhaseAction(s,a){
 switch(a.type){
 case 'enter':return reachable(s).includes(a.id);
 case 'play':{
 if(s.phase!=='combat'||!Number.isInteger(a.index))return false;
 const c=s.combat,h=c.hand[a.index];return Boolean(h&&CARDS[h.id].cost<=c.energy);
 }
 case 'end':return s.phase==='combat';
 case 'rewardCard':return s.phase==='reward'&&!s.choices.cardTaken&&(!a.id||(s.choices.cards.includes(a.id)&&s.deck.length<DECK_LIMIT));
 case 'rewardRelic':return s.phase==='reward'&&!s.choices.relicTaken&&s.choices.relics.includes(a.id);
 case 'cache':return s.phase==='cache'&&(!a.id||s.choices.relics.includes(a.id));
 case 'anomaly':return s.phase==='anomaly'&&(a.choice==='safe'||(a.choice==='risk'&&s.hp>8&&s.deck.length<DECK_LIMIT));
 case 'service':return s.phase==='repair'&&(['heal','leave'].includes(a.choice)||(Number.isInteger(a.index)&&s.deck[a.index]&&((a.choice==='forge'&&s.dust>=20&&!s.deck[a.index].upgrade)||(a.choice==='purge'&&s.dust>=15&&s.deck.length>6))));
 default:return false;
 }
}

const PHASES=['map','combat','reward','repair','cache','anomaly','victory','defeat'];
function validCards(cards){return Array.isArray(cards)&&cards.every(c=>c&&Object.hasOwn(CARDS,c.id)&&typeof c.upgrade==='boolean');}
export function parseSave(raw){
 try{
 const s=JSON.parse(raw);
 if(!s||s.version!==SAVE_VERSION||!PHASES.includes(s.phase)||!Object.hasOwn(CAPTAINS,s.captain)||!['charted','uncharted'].includes(s.difficulty)||!Number.isInteger(s.seed)||!Number.isInteger(s.rng)||!Number.isFinite(s.hp)||!Number.isFinite(s.maxHp)||s.hp<0||s.hp>s.maxHp||!Number.isFinite(s.dust)||!validCards(s.deck)||s.deck.length<6||s.deck.length>DECK_LIMIT||!Array.isArray(s.relics)||!s.relics.every(id=>Object.hasOwn(RELICS,id))||!Array.isArray(s.path)||!Array.isArray(s.map)||s.map.length!==7)return null;
 const nodes=s.map.flat();
 if(nodes.length!==17||!nodes.every(n=>n&&typeof n.id==='string'&&Number.isInteger(n.col)&&Number.isInteger(n.row)&&Object.hasOwn(NODES,n.kind)&&(!n.enemy||Object.hasOwn(ENEMIES,n.enemy))&&Array.isArray(n.next)&&n.next.every(id=>nodes.some(node=>node?.id===id)))||!s.path.every(id=>nodes.some(n=>n.id===id))||(s.node!==null&&!nodes.some(n=>n.id===s.node)))return null;
 if(['combat','reward','victory','defeat'].includes(s.phase)){const c=s.combat;if(!c||!Object.hasOwn(ENEMIES,c.enemy)||!['hp','maxHp','turn','energy','flux','block','ward','mark','weaken','regen','attacks','serial'].every(k=>Number.isFinite(c[k]))||c.turn<1||!['draw','hand','discard','spent'].every(k=>validCards(c[k]))||!Array.isArray(c.log))return null;}
 if(['reward','cache'].includes(s.phase)&&(!Array.isArray(s.choices?.relics)||!s.choices.relics.every(id=>Object.hasOwn(RELICS,id))))return null;
 if(s.phase==='reward'&&(!Array.isArray(s.choices?.cards)||!s.choices.cards.every(id=>Object.hasOwn(CARDS,id))))return null;
 if(s.phase==='anomaly'&&!Object.hasOwn(CARDS,s.choices?.vault))return null;
 return s;
 }catch{return null;}
}
