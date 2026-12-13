import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES,available,comparison,decodeSave,emptyDraft,verify} from '../src/midnightpost/engine.js';

const allEvidence=c=>c.clues.map(e=>e.id);
const validDraft=c=>({
  ...emptyDraft(),
  found:allEvidence(c),
  answers:Object.fromEntries(c.findings.map(f=>[f.id,f.correct])),
  proof:Object.fromEntries(c.findings.map(f=>[f.id,f.proof])),
});

test('all mystery elements are linked to a present scene and playable evidence pair',()=>{
  assert.equal(CASES.length,3);
  for(const c of CASES){
    assert.equal(new Set(c.scenes.map(s=>s.id)).size,2);
    assert.equal(c.clues.length,6);
    assert.equal(new Set(allEvidence(c)).size,c.clues.length);
    for(const e of c.clues){
      assert.equal(c.scenes.some(s=>s.id===e.scene),true);
      assert.ok(e.at[0]>=150&&e.at[0]<=850);
      assert.ok(e.at[1]>=140&&e.at[1]<=390);
      assert.ok(e.lines.length>=2);
    }
    for(const f of c.findings){
      assert.equal(f.options.filter(o=>o.id===f.correct).length,1);
      assert.equal(f.proof.length,2);
      assert.equal(f.proof.every(id=>allEvidence(c).includes(id)),true);
      assert.equal(comparison(c,f.proof),f.relation);
      assert.equal(comparison(c,[...f.proof].reverse()),f.relation);
    }
  }
});
test('conclusions require supporting evidence that the player discovered',()=>{
  for(const c of CASES){
    const d=validDraft(c);
    assert.equal(verify(c,d).passed,true);
    assert.equal(verify(c,{...d,found:[]}).passed,false);
    assert.equal(verify(c,{...d,answers:{}}).result.every(r=>r.kind==='answer'),true);
    assert.equal(verify(c,{...d,proof:{}}).result.every(r=>r.kind==='proof'),true);
    for(const f of c.findings){
      for(const o of f.options.filter(o=>o.id!==f.correct)){
        const wrong=verify(c,{...d,answers:{...d.answers,[f.id]:o.id}});
        assert.equal(wrong.passed,false);
        assert.equal(wrong.result.find(r=>r.id===f.id).message,o.why);
      }
    }
  }
});
test('each correct conclusion accepts exactly one pair, in either order',()=>{
  for(const c of CASES){
    const d=validDraft(c),ids=allEvidence(c);
    for(const f of c.findings){
      let passes=0;
      for(const a of ids)for(const b of ids){
        const res=verify(c,{...d,proof:{...d.proof,[f.id]:[a,b]}});
        if(res.passed)passes++;
        else assert.equal(res.result.find(r=>r.id===f.id).kind,'proof');
      }
      assert.equal(passes,2);
      const extra=ids.find(id=>!f.proof.includes(id));
      const res=verify(c,{...d,proof:{...d.proof,[f.id]:[f.proof[0],extra]}});
      assert.match(res.result.find(r=>r.id===f.id).message,/증거 한 개는 연결되지만/);
    }
  }
});
test('draft decoding preserves valid proof, choices, location and compare view',()=>{
  const c=CASES[0],draft={...validDraft(c),scene:1,tab:'compare',hints:1,compare:c.findings[0].proof};
  const save=decodeSave(JSON.stringify({version:1,last:0,solved:[],drafts:{[c.id]:draft}}));
  assert.deepEqual(save.drafts[c.id],draft);
  assert.equal(available(save),0);
});
test('bad, unknown, or inaccessible persisted fields cannot unlock cases',()=>{
  assert.deepEqual(decodeSave('{broken'),{version:1,last:0,solved:[],drafts:{}});
  assert.deepEqual(decodeSave({version:3,last:2,solved:CASES.map(c=>c.id)}),decodeSave(null));
  const [c,next]=CASES;
  const raw={
    version:1,last:2,solved:[next.id],
    drafts:{
      [c.id]:{compare:['dispatch','schedule'],scene:27,found:['dispatch','dispatch','__proto__'],answers:{departure:'__proto__'},proof:{departure:['dispatch','schedule']},hints:98,tab:'__proto__'},
      [next.id]:validDraft(next),
    }
  };
  const safe=decodeSave(raw);
  assert.equal(safe.last,0);
  assert.deepEqual(safe.solved,[]);
  assert.deepEqual(Object.keys(safe.drafts),[c.id]);
  assert.deepEqual(safe.drafts[c.id],{
    scene:0,found:['dispatch'],answers:{},proof:{departure:['dispatch'],location:[]},compare:['dispatch'],hints:2,tab:'scene',
  });
  assert.equal(available(decodeSave({version:1,solved:CASES.map(c=>c.id)})),2);
});
