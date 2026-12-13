import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,STATIONS,available,cleanPlan,decodeSave,disconnected,edgeId,emptyLines,planIssues,simulation,stamps,trackCost} from '../src/railway/engine.js';

// Hand-planned solutions; dispatch rules, balance, and data are tested together.
const solves=[
 [['ABC',0]], [['ABCD',0]], [['ABC',2],['CEF',0]], [['ABCD',0],['CEF',0]],
 [['AHCB',0],['CEF',2]], [['ABG',2],['GDE',0],['EI',0]],
 [['JBCG',0],['AHCE',2],['IEFD',2]], [['JAHC',0],['FDGC',0],['CEI',0]],
];
const routes=(l,lines)=>cleanPlan(l,lines.map(([stops,offset])=>({stops:[...stops],offset})));
test('every day has an affordable three-stamp plan and strictly valid timetable',()=>{
 for(const [i,l] of LEVELS.entries()){
  const plan=routes(l,solves[i]),run=simulation(l,plan,l.minutes);
  assert.equal(l.id,i+1);assert.equal(plan.length,l.lines);
  assert.deepEqual(planIssues(l,plan),[],l.name);
  assert.equal(disconnected(l,plan),0,l.name);
  assert.equal(run.status,'won',l.name);assert.equal(run.delivered,l.total,l.name);assert.equal(stamps(l,plan,run),3,l.name);
  for(const p of run.arrived)assert.ok(p.minute<=l.orders[Math.floor(p.id/100)].limit);
  assert.deepEqual(run,simulation(l,plan,l.minutes),l.name);
  assert.ok(l.edges.every(id=>[...id].every(s=>STATIONS[s])));
 }
});
test('transfers wait for another departure and opening offset changes results',()=>{
 const l=LEVELS[2],winning=routes(l,solves[2]),missed=routes(l,[['ABC',0],['CEF',0]]);
 const moving=simulation(l,winning,4);
 assert.equal(moving.delivered,0);
 assert.equal(moving.queue.filter(x=>x.station==='C'&&x.to==='F').length,2);
 assert.equal(simulation(l,missed,l.minutes).status,'lost');
 assert.equal(simulation(l,winning,l.minutes).status,'won');
});
test('limited capacity loads the nearest deadlines before older mail',()=>{
 const l={...LEVELS[0],capacity:2,total:3,orders:[{at:1,from:'A',to:'B',limit:5,count:1},{at:1,from:'A',to:'C',limit:2,count:2}]};
 const p=routes(l,[['ABC',0]]);
 assert.equal(simulation(l,p,1).trains[0].load,2);
 assert.deepEqual(simulation(l,p,2).arrived,[{id:100,minute:2},{id:101,minute:2}]);
 assert.equal(simulation(l,p,5).status,'won');
});
test('shared tracks are billed once and one train yields without losing its route',()=>{
 const l={...LEVELS[0],lines:2},p=routes(l,[['AB',0],['BA',0]]);
 assert.equal(trackCost(p),2);assert.equal(edgeId('B','A'),'AB');
 const first=simulation(l,p,1);
 assert.equal(first.conflicts,1);assert.equal(first.trains[0].to,'B');
 assert.equal(first.trains[1].status,'yield');assert.equal(first.trains[1].to,'B');
 assert.equal(simulation(l,p,2).trains[1].to,'A');
 const shut=simulation({...l,closed:{AB:[1]}},p,1);
 assert.equal(shut.blocked,2);assert.equal(shut.conflicts,0);
 assert.ok(shut.trains.every(t=>t.status==='weather'));
});
test('save rejects impossible edits and clamps settings without unlocking extra days',()=>{
 const s=decodeSave(JSON.stringify({records:{1:3,2:0,3:'3'},last:8,drafts:{1:{plan:[{stops:['A','B','A','C'],offset:-2}],minute:44}}}));
 assert.equal(available(s),2);assert.equal(s.last,2);
 assert.deepEqual(s.drafts[1],{plan:[{stops:['A','B'],offset:0}],minute:0});
 assert.equal(decodeSave('{invalid').last,1);
 assert.equal(disconnected(LEVELS[0],emptyLines(LEVELS[0])),LEVELS[0].total);
 assert.equal(planIssues(LEVELS[0],emptyLines(LEVELS[0])).length,1);
});
