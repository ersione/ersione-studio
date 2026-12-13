import test from 'node:test';
import assert from 'node:assert/strict';
import {
 CARDS,CAPTAINS,DECK_LIMIT,MAX_FLUX,newRun,reduceRun,reachable,cardFx,enemyIntent,intentText,parseSave,
} from '../src/starbound/engine.js';

const start=(seed=1,captain='cassia',difficulty='charted')=>newRun({seed,captain,difficulty});
const enter=(s,id=reachable(s)[0])=>reduceRun(s,{type:'enter',id});
const play=(s,index=0)=>reduceRun(s,{type:'play',index});
const end=s=>reduceRun(s,{type:'end'});
const hand=(s,ids)=>{s.combat.hand=ids.map(id=>({id,upgrade:false}));return s;};
const choosePhase=(s,kind)=>{
 const i=s.map.flat().find(node=>node.kind===kind);
 return {...s,phase:'map',node:s.map[i.col-1][0].id,map:s.map.map(row=>row.map(n=>n.id===s.map[i.col-1][0].id?{...n,next:[i.id]}:n))};
};

test('seeded expedition has three captain styles, forward-only forks, and a reachable final encounter',()=>{
 const s=start(42);
 assert.deepEqual(s,start(42));
 assert.notDeepEqual(s.map,start(44).map);
 assert.deepEqual(Object.keys(CAPTAINS),['cassia','yura','oren']);
 assert.equal(s.map.flat().length,17);
 assert.deepEqual(reachable(s),['0-1']);
 assert.equal(enter(s,'6-1'),s);
 const c=enter(s);
 assert.equal(c.phase,'combat');
 assert.deepEqual(reachable(c),[]);
 assert.equal(c.combat.block,6);
 assert.equal(enter(start(42,'yura')).combat.flux,3);
 assert.equal(enter(start(42,'oren')).combat.hand.length,6);
 const all=s.map.flat();
 for(const node of all){
  for(const id of node.next){
   const n=all.find(x=>x.id===id);
   assert.equal(n.col,node.col+1);
   assert.ok(Math.abs(n.row-node.row)<=1);
  }
 }
 assert.equal(s.map.at(-1)[0].enemy,'emperor');
});

test('attacks consume one exposure per card, exact block and piercing work, and cards do not mutate old state',()=>{
 const s=hand(enter(start()),['gleam','filament','breaker','cut']);
 const a=play(s);
 assert.equal(s.combat.hp,26);
 assert.equal(a.combat.hp,22);
 assert.equal(a.combat.mark,2);
 assert.equal(a.combat.energy,2);
 a.combat.ward=4;
 const b=play(a);
 assert.equal(b.combat.mark,1);
 assert.equal(b.combat.ward,0);
 assert.equal(b.combat.hp,14); // 3 × floor(3 × 1.5) − 4
 b.combat.ward=20;b.combat.energy=2;
 const c=play(b);
 assert.equal(c.phase,'reward');
 assert.equal(c.combat.hp,0);
 assert.equal(c.combat.ward,20);
 assert.equal(c.combat.energy,0);
});

test('shield expires after the planned attack, weakness devalues each hit, and ward remains until damaged',()=>{
 const s=hand(enter(start()),['recoil','guard']);
 const b=play(s);
 assert.deepEqual(intentText(b),['피해 4']);
 assert.equal(b.combat.block,10);
 const c=end(b);
 assert.equal(c.hp,62);
 assert.equal(c.combat.block,0);
 assert.equal(c.combat.weaken,1);
 const d=end(c);
 assert.equal(d.combat.ward,6);
 assert.equal(d.combat.weaken,1);
 assert.equal(enemyIntent(d).damage,3);
 assert.equal(enemyIntent(d).hits,2);
 const e=end(d);
 assert.equal(e.hp,56);
 assert.equal(e.combat.ward,6);
 assert.equal(e.combat.weaken,0);
 assert.equal(e.combat.energy,3);
 assert.equal(e.combat.hand.length,5);
});

test('flux is capped, kept across turns, and spent by Nova before damage bonuses',()=>{
 let s=hand(enter(start(1,'yura')),['kindle','nova']);
 s.combat.flux=7;
 s=play(s);
 assert.equal(s.combat.flux,MAX_FLUX);
 assert.equal(s.combat.energy,3);
 const c=play(s);
 assert.equal(c.combat.flux,0);
 assert.equal(c.phase,'reward');
 assert.equal(cardFx({id:'nova',upgrade:true}).spend,4);
});

test('draw reshuffles only non-exhausted cards, and invalid or unaffordable actions are ignored',()=>{
 const s=hand(enter(start()),['orbit','search','spear']);
 s.combat.draw=[];s.combat.discard=[{id:'cut',upgrade:false},{id:'guard',upgrade:false}];
 const a=play(s);
 assert.equal(a.combat.spent[0].id,'orbit');
 const b=play(a);
 assert.equal(b.combat.hand.length,3);
 assert.ok(!b.combat.hand.some(card=>card.id==='orbit'));
 assert.equal(b.combat.regen,2);
 b.combat.energy=1;
 assert.equal(play(b),b);
 assert.equal(play(b,10),b);
 const c=end(b);
 assert.equal(c.combat.flux,2);
 assert.ok(!c.combat.hand.some(card=>card.id==='orbit'));
});

test('combat victory rewards are bounded and elite relic and card choices survive save/continue',()=>{
 let s=enter(choosePhase(start(44),'elite'));
 s=hand(s,['cut']);
 s.combat.hp=1;
 s=play(s);
 assert.equal(s.phase,'reward');
 assert.equal(s.choices.cards.length,3);
 assert.equal(s.choices.relics.length,2);
 assert.equal(s.elites,1);
 assert.equal(s.dust,36);
 const r=reduceRun(s,{type:'rewardRelic',id:s.choices.relics[0]});
 assert.equal(r.phase,'reward');
 assert.equal(r.relics.length,2);
 assert.deepEqual(parseSave(JSON.stringify(r)),r);
 const max={...r,deck:Array.from({length:DECK_LIMIT},()=>r.deck[0])};
 assert.equal(reduceRun(max,{type:'rewardCard',id:r.choices.cards[0]}),max);
 const m=reduceRun(r,{type:'rewardCard',id:r.choices.cards[0]});
 assert.equal(m.phase,'map');
 assert.equal(m.deck.length,11);
 assert.ok(reachable(m).length>=2);
});

test('repair and anomaly interactions apply a single meaningful cost or benefit',()=>{
 let s=start();s.hp=17;s.dust=45;
 let station=enter(choosePhase(s,'repair'));
 assert.equal(station.phase,'repair');
 const forged=reduceRun(station,{type:'service',choice:'forge',index:0});
 assert.equal(forged.dust,25);
 assert.equal(forged.deck[0].upgrade,true);
 assert.equal(cardFx(forged.deck[0]).hit,10);
 assert.equal(reduceRun(forged,{type:'service',choice:'forge',index:0}),forged);
 const heal=reduceRun(station,{type:'service',choice:'heal'});
 assert.equal(heal.hp,38);
 const purge=reduceRun(station,{type:'service',choice:'purge',index:0});
 assert.equal(purge.deck.length,9);
 assert.equal(purge.dust,30);
 let anomaly=enter(choosePhase(s,'anomaly'));
 assert.equal(anomaly.phase,'anomaly');
 assert.equal(reduceRun({...anomaly,hp:8},{type:'anomaly',choice:'risk'}).phase,'anomaly');
 anomaly=reduceRun(anomaly,{type:'anomaly',choice:'risk'});
 assert.equal(anomaly.hp,9);
 assert.equal(anomaly.deck.at(-1).upgrade,true);
});

test('boss switches behavior at half health, challenge changes stats, and defeat is recoverable by retry',()=>{
 const map=choosePhase(start(5,'oren','uncharted'),'boss');
 let s=enter(map);
 assert.equal(s.combat.maxHp,89);
 assert.equal(enemyIntent(s).damage,14);
 s.combat.hp=44;
 assert.equal(enemyIntent(s).enraged,true);
 assert.equal(enemyIntent(s).damage,20);
 s.hp=1;
 const lost=end(s);
 assert.equal(lost.phase,'defeat');
 assert.equal(lost.hp,0);
 assert.deepEqual(parseSave(JSON.stringify(lost)),lost);
 assert.equal(end(lost),lost);
 assert.equal(start(lost.seed,lost.captain,lost.difficulty).phase,'map');
});

test('malformed or incompatible saves are ignored and all active combat resources round-trip',()=>{
 const s=play(hand(enter(start(153)),['cut']));
 assert.deepEqual(parseSave(JSON.stringify(s)),s);
 assert.equal(parseSave('not a save'),null);
 assert.equal(parseSave('null'),null);
 assert.equal(parseSave(JSON.stringify({...s,version:0})),null);
 assert.equal(parseSave(JSON.stringify({...s,map:[]})),null);
 assert.equal(parseSave(JSON.stringify({...s,deck:[{id:'unknown',upgrade:false}]})),null);
});

function evaluateTurn(s){
 if(s.phase==='victory'||s.phase==='reward')return 1000+s.hp;
 const c=s.combat,i=enemyIntent(s);
 const hp=Math.max(0,i.damage*(i.hits||1)-c.block);
 return (s.hp-hp)*1.7-c.hp*1.25+c.flux*.35+c.mark*.38+c.weaken*.35+c.regen*1.4-c.ward*.4;
}
function turn(s){
 let best=evaluateTurn(s),chosen=s;
 function visit(state,count){
  const grade=evaluateTurn(state)-count*.001;
  if(grade>best){best=grade;chosen=state;}
  if(state.phase!=='combat'||count>6)return;
  const seen=new Set();
  state.combat.hand.forEach((card,index)=>{
   const id=card.id+':'+card.upgrade;
   if(seen.has(id)||CARDS[card.id].cost>state.combat.energy)return;
   seen.add(id);visit(play(state,index),count+1);
  });
 }
 visit(s,0);
 return chosen.phase==='combat'?end(chosen):chosen;
}
test('a real seeded route can win all seven sectors without injecting HP, cards, or relics',()=>{
 let s=start(1,'yura');
 let count=0;
 const rating=['nova','sail','orbit','breaker','flare','pulse','medicine','eclipse','filament','mantle','gleam','glass','search','spear','recoil','tide','kindle'];
 while(!['victory','defeat'].includes(s.phase)&&count++<100){
  if(s.phase==='map'){
   const options=reachable(s).map(id=>s.map.flat().find(n=>n.id===id));
   const rank=['elite','cache','anomaly','battle','repair'];
   s=enter(s,[...options].sort((a,b)=>rank.indexOf(a.kind)-rank.indexOf(b.kind))[0].id);
  }else if(s.phase==='combat')s=turn(s);
  else if(s.phase==='reward'&&!s.choices.relicTaken&&s.choices.relics.length)s=reduceRun(s,{type:'rewardRelic',id:s.choices.relics[0]});
  else if(s.phase==='reward')s=reduceRun(s,{type:'rewardCard',id:[...s.choices.cards].sort((a,b)=>rating.indexOf(a)-rating.indexOf(b))[0]});
  else if(s.phase==='cache')s=reduceRun(s,{type:'cache',id:s.hp>30?s.choices.relics[0]:undefined});
  else if(s.phase==='repair')s=reduceRun(s,{type:'service',choice:'heal'});
  else if(s.phase==='anomaly')s=reduceRun(s,{type:'anomaly',choice:s.hp>34?'risk':'safe'});
  assert.deepEqual(parseSave(JSON.stringify(s)),s);
 }
 assert.equal(s.phase,'victory');
 assert.equal(s.path.length,7);
 assert.equal(s.combat.hp,0);
 assert.ok(s.elites>=2);
 assert.ok(s.relics.length>=3);
});
