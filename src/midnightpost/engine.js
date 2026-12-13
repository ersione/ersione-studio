export const SAVE_KEY = 'studio-midnightpost-v1';

const clue = (id, scene, name, type, at, title, lines, note) => ({
  id, scene, name, type, at, title, lines, note,
});
const answer = (id, label, why) => ({id, label, why});
const scene = (id, name, detail) => ({id, name, detail});

export const CASES = [
  {
    id: 'missing', number: '01', time: '23:58', label: '분실 신고', title: '출발하지 않은 편지',
    place: '중앙역 · 유실물 구역',
    brief: '북부등대로 가는 L-17은 장부에서 출발했다고 나옵니다. 그런데 수취함은 비어 있고, 다음 열차까지 달라진 시간표만 남았어요.',
    call: '23:54에 나갔다는 그 편지, 누가 마지막으로 확인했죠?',
    scenes: [scene('hall','매표실','창문 밖 기적 소리만 멀어진다.'), scene('lost','유실물실','바닥을 덮은 안개에 서랍 번호가 흐려져 있다.')],
    clues: [
      clue('dispatch','hall','발송 장부','기록',[478,320],'출발 처리 기록',[['우편 번호','L-17'],['발송편','G-06'],['처리 시각','23:54 · 출발']],'자동 발송 장부다. 기록이 남았다는 것과 열차가 실제 움직였다는 것은 별개다.'),
      clue('schedule','hall','수정 시간표','시간표',[741,200],'오늘 밤 운행 변경',[['23:54 · G-06','강풍으로 운행 취소'],['00:08 · G-08','검수 운행 예정']],'취소 도장은 시간표에 찍혀 있다. 장부에는 취소가 아직 반영되지 않았다.'),
      clue('witness','hall','역무원 하윤','증언',[260,325],'창가에서 들은 소리',[['하윤','54분에 기적이 났어요. 그런데 바람이 거세서 창문 밖은 못 봤죠.'],['기적 규정','운행 취소 때도 경고음이 울린다.']],'하윤은 열차를 보지 않았다. 소리만으로 출발 여부를 단정할 수 없다.'),
      clue('tag','lost','재입고 꼬리표','물증',[700,318],'반송 처리 꼬리표',[['23:58','L-17 · 재입고'],['보관 코드','B-07']],'젖은 꼬리표 위의 번호와 시각은 읽을 수 있다. 재입고는 역 밖으로 반송했다는 뜻이 아니다.'),
      clue('index','lost','보관 코드표','안내',[484,189],'유실물실 코드 읽는 법',[['B-01 ~ B-12','임시 보관 서랍 1~12번'],['R-01 ~ R-09','반송 선반 1~9번'],['G-01 ~ G-09','승강장 출고함 1~9번']],'앞의 문자는 보관 구역, 뒤 숫자는 그 구역의 칸 번호다.'),
      clue('seal','lost','빈 운송 자루','물증',[285,340],'비어 있는 운송 자루',[['자루 번호','G-06'],['봉인 상태','봉인 미개봉'],['표기','취소편 자루 · 비어 있음']],'자루에는 손을 댄 흔적이 없다. 개별 편지의 보관 위치는 여기서 알 수 없다.'),
    ],
    findings: [
      {
        id:'departure', question:'23:54에 L-17은 실제로 떠났나요?', proofPrompt:'어느 열차에 실릴 예정이었는지와 그 열차의 운행 결과를 대조하세요.',
        options:[answer('departed','G-06을 타고 출발했다','장부에는 처리만 기록돼 있어요. 그 번호의 실제 운행 결과를 확인해 보세요.'),answer('stayed','G-06이 취소되어 떠나지 못했다'),answer('next','00:08 검수 열차에 이미 실렸다','00:08은 조사가 시작된 23:58보다 뒤예요. 23:54로 돌아가 발송편을 다시 확인해 보세요.')],
        correct:'stayed', proof:['dispatch','schedule'], relation:'장부의 L-17 발송편은 G-06입니다. 시간표에서 같은 편은 23:54에 취소됐으므로 장부의 출발 처리는 실제 운행과 맞지 않아요.',
      },
      {
        id:'location', question:'지금 편지를 어디서 찾을 수 있나요?', proofPrompt:'편지 번호에 연결된 보관 코드와 코드의 뜻을 함께 제시하세요.',
        options:[answer('returns','반송 선반 7번','반송 선반 번호는 R로 시작해요. 꼬리표는 이후 보관 코드를 따로 적고 있습니다.'),answer('platform','승강장 출고함 7번','출고함 번호는 G로 시작해요. 이번 기록은 출고가 아니라 재입고입니다.'),answer('drawer','임시 보관 서랍 7번')],
        correct:'drawer', proof:['tag','index'], relation:'L-17에 붙은 최신 코드는 B-07입니다. B는 임시 보관 서랍이므로 확인할 곳은 7번 서랍입니다.',
      },
    ],
    hints:['같은 시간보다 같은 번호가 중요해요. 장부의 열차 번호를 수정 시간표에서 찾아보세요.','재입고 기록의 글자와 숫자를 나눠 읽어 보세요. 유실물실에 코드표가 있습니다.'],
    ending:'서랍 7번에는 아직 봉인된 L-17이 있었습니다. 그런데 봉투 위 목적지 이름표에 뜯었다 붙인 자국이 남아 있어요.',
  },
  {
    id: 'label', number: '02', time: '00:02', label: '문서 대조', title: '바꿔 붙인 이름표',
    place: '중앙역 · 4번 승강장',
    brief: '서랍에서 찾은 L-17은 같은 번호의 편지인데도 행선지가 달라져 있습니다. 원래 기재 사항과 새 이름표의 인영을 확인하세요.',
    call: '누군가 이름표를 바꿨어요. 증언보다 종이에 남은 흔적부터 봐요.',
    scenes: [scene('platform','4번 승강장','바람에 이름표 줄이 낮게 울린다.'), scene('freight','화물 작업실','분류 작업대에 인주 냄새가 남아 있다.')],
    clues: [
      clue('receipt','platform','발송 접수증','기록',[474,319],'접수증 원본',[['우편 번호','L-17'],['발송인','연우'],['무게','120g'],['목적지','북부등대']],'접수기에서 출력한 원본이다. 발송인과 목적지를 바꿔 읽지 않도록 주의하자.'),
      clue('label','platform','덧붙인 이름표','물증',[693,271],'L-17의 이름표',[['우편 번호','L-17'],['발송인','연우'],['무게','120g'],['목적지','남쪽 급유대'],['인영의 모양','왼쪽 아래 작은 사각형']],'종이 아래에 다른 각도의 풀 자국이 남아 있다. 번호·무게가 같은 원본이 있다면 비교할 수 있다.'),
      clue('guard','platform','경비원 소란','증언',[258,336],'철제 덮개 아래의 목격담',[['소란','자정 무렵 동그란 모자 쓴 사람이 지나가긴 했어요.'],['당직 일지','같은 모자는 직원 모두에게 지급된다.']],'제복만으로 한 사람을 특정할 수 없다. 누가 만졌는지보다 어떤 도구가 쓰였는지 좁혀 보자.'),
      clue('stamp','freight','도장 견본판','안내',[741,219],'인영 마감 대조표',[['일반 창구','오른쪽 위 원형'],['화물 자동기','왼쪽 아래 삼각형'],['야간 정비반 수동기','왼쪽 아래 사각형']],'도장을 찍으면 각 기기 측면의 표식이 함께 남는다. 같은 위치에 찍혀도 모양이 다르면 다른 기기다.'),
      clue('ledger','freight','작업대 출입장','기록',[443,324],'야간 도구 점검 기록',[['23:50','일반 창구 봉인'],['23:53','화물 자동기 용지 걸림'],['23:57','야간 정비반 수동기 공용함 개방']],'공용함은 개방되어 있었다. 마지막 사용자의 이름은 기록에 없다.'),
      clue('tape','freight','재발행 안내표','안내',[238,206],'재발행은 번호를 바꾸지 않는다',[['L-17','L은 접수 창구 코드'],['동일 번호','재발행할 때도 유지'],['테이프 눌림','재부착 확인 가능 · 사용자 식별 불가']],'이름표를 고치더라도 편지 자체는 그대로다. 접수증과 같은 번호인지부터 보자.'),
    ],
    findings: [
      {
        id:'alteration', question:'원래 접수 내역과 달라진 항목은 무엇인가요?', proofPrompt:'같은 번호의 접수증과 현재 붙은 이름표를 비교하세요.',
        options:[answer('sender','발송인','두 종이의 발송인은 모두 연우예요. 두 종이에서 달라진 다른 줄을 확인해 보세요.'),answer('destination','목적지'),answer('weight','무게','접수증과 이름표에는 120g으로 같게 나옵니다. 달라진 항목만 골라 보세요.')],
        correct:'destination', proof:['receipt','label'], relation:'두 기록의 우편 번호, 발송인, 무게는 같습니다. 북부등대가 남쪽 급유대로 바뀐 목적지 줄만 달라요.',
      },
      {
        id:'instrument', question:'새 이름표는 어떤 도구로 찍었나요?', proofPrompt:'이름표의 작은 인영과 각 도장에서 남는 표식을 대조하세요.',
        options:[answer('window','일반 창구 도장','일반 창구는 오른쪽 위에 원을 남겨요. 이름표에 찍힌 위치와 모양을 둘 다 비교해야 합니다.'),answer('auto','화물 자동기','화물 자동기는 왼쪽 아래에 찍히지만 모양이 삼각형이에요. 같은 위치의 다른 도장을 찾아 보세요.'),answer('manual','야간 정비반 수동 도장')],
        correct:'manual', proof:['label','stamp'], relation:'이름표 왼쪽 아래의 표식은 사각형입니다. 같은 자리의 삼각형과 달리 사각형은 야간 정비반의 수동 도장에서만 남아요. 사용자의 이름까지는 알 수 없습니다.',
      },
    ],
    hints:['발송 번호가 같은 종이 두 장에서 딱 한 항목만 다릅니다.','인영을 비교할 땐 어느 모서리인지와 어떤 모양인지 둘 다 맞아야 해요.'],
    ending:'새 이름표에는 정비반 도장이 쓰였지만 개별 사용자의 이름은 남지 않았습니다. 정비반 호출기로 답이 옵니다. “원래 길을 쓰지 마세요. 달다리 신호기를 확인해 주세요.”',
  },
  {
    id: 'signal', number: '03', time: '00:08', label: '최종 송신', title: '달다리의 마지막 신호',
    place: '달다리 · 야간 신호실',
    brief: '북부등대로 이어지는 기존 선로의 사용이 중지됐습니다. 바람과 개방 상태를 확인해 대체 선로를 고르고, 현재 회로에 맞는 신호를 보내세요.',
    call: '정각보다 중요한 건 안전하게 건너는 거예요. 기록이 서로 맞을 때만 송신하세요.',
    scenes: [scene('signal','야간 신호실','예비 신호기로 이어진 황동 손잡이가 떨린다.'), scene('bridge','달다리 관측대','세 갈래 길 아래로 구름이 흐른다.')],
    clues: [
      clue('meter','signal','회로 표시등','물증',[697,280],'00:08 회로 상태',[['주 회로','단절'],['예비 회로','가동'],['상대편 수신 확인','대기']],'대기 중인 수신 표시를 임의로 완료했다고 읽을 수 없다. 예비 회로의 송신 절차가 필요하다.'),
      clue('manual','signal','야간 신호 규정','안내',[275,220],'송신 절차표',[['주 회로','청색 고정 → 수신 확인 후 출고'],['예비 회로','청색 두 번 점멸 → 수신 확인 후 출고'],['시험 회로','백색 한 번 점멸 → 출고 금지']],'송신 후 상대편이 확인해야 우편을 꺼낼 수 있다. 신호를 먼저 맞추자.'),
      clue('note','signal','정비반 전신','기록',[491,333],'달다리 접점 고장 통보',[['23:50 · 정비반 지안','주 회로 접점 고장. 우편 출발 대기 요청.'],['23:54 · 중앙역','취소편 장부는 자정 이후 수동 정정.']],'지안은 기존 선로의 고장을 보고했다. 이것만으로 지금 쓸 선로를 정할 수는 없다.'),
      clue('topology','bridge','통로 현황도','안내',[266,324],'개방 선로 · 북부등대행',[['북쪽 별빛 선로','개방'],['동쪽 달그늘 우회선','개방'],['서쪽 등대 직통선','잠김'],['통과 조건','개방 상태이고 해당 방향 강풍 경보가 없을 것']],'세 선로는 모두 북부등대로 이어진다. 여기서 북쪽·동쪽·서쪽은 선로가 달다리를 벗어나는 방향이다.'),
      clue('wind','bridge','바람 관측표','기록',[754,194],'현재 강풍 경보',[['북쪽','강풍 경보'],['동쪽','경보 없음'],['서쪽','경보 없음']],'경보가 없다고 선로 자체가 열린 것은 아니다. 관측표와 현황도를 모두 확인하자.'),
      clue('old','bridge','일몰 무렵 지도','기록',[525,350],'17:40 석양 정기편',[['정기편','서쪽 등대 직통선'],['작성 시각','17:40'],['비고','일몰 이후 변경은 현황도 참조']],'평소 길을 표시한 낡은 안내다. 개방 여부가 달라질 수 있으므로 현재 값이 필요하다.'),
    ],
    findings: [
      {
        id:'crossing', question:'지금 어느 선로로 편지를 보내야 하나요?', proofPrompt:'선로의 개방 여부와 해당 방향의 현재 강풍 경보를 대조하세요.',
        options:[answer('north','북쪽 별빛 선로','별빛 선로는 열려 있지만 북쪽에 강풍 경보가 있어요. 두 조건을 모두 만족해야 합니다.'),answer('east','동쪽 달그늘 우회선'),answer('west','서쪽 등대 직통선','서쪽은 바람 경보가 없지만 직통선이 잠겼어요. 오늘 밤의 현황도를 확인하세요.')],
        correct:'east', proof:['topology','wind'], relation:'동쪽만 개방과 강풍 경보 없음의 두 조건을 만족합니다. 북쪽은 강풍, 서쪽은 잠김이에요.',
      },
      {
        id:'call', question:'상대편에 어떤 신호를 먼저 보내야 하나요?', proofPrompt:'지금 가동 중인 회로와 그 회로의 신호 규정을 비교하세요.',
        options:[answer('steady','청색 고정','청색 고정은 주 회로의 절차입니다. 지금 가동 중인 회로를 표시등에서 확인해 보세요.'),answer('flash','청색 두 번 점멸'),answer('test','백색 한 번 점멸','백색 한 번은 시험용이에요. 그 모드에서는 상대편이 확인해도 우편을 출고할 수 없습니다.')],
        correct:'flash', proof:['meter','manual'], relation:'예비 회로가 가동 중이면 먼저 청색을 두 번 점멸시킵니다. 우편은 상대편의 수신을 확인한 뒤 출고합니다.',
      },
    ],
    hints:['열린 선로만 남긴 뒤 강풍 경보가 있는 방향을 지워 보세요. 현황도와 관측표는 둘 다 달다리에 있습니다.','신호 규정의 세 줄 중 딱 하나가 현재 표시등과 맞습니다.'],
    ending:'청색 신호가 두 번 반짝입니다. 건너편 등대에서 확인등이 켜지고, L-17은 동쪽 달그늘 선로를 건너갑니다. 지안은 고장 난 길로 편지가 가지 않도록 임시 이름표를 붙였다고 기록에 남깁니다. 이제 경보와 장부가 서로 어긋나면 발송이 자동으로 멈춥니다.',
  },
];

export function emptyDraft() {
  return {scene:0, found:[], answers:{}, proof:{}, compare:[], tab:'scene', hints:0};
}
export function available(save) {
  const first=CASES.findIndex(c=>!save.solved.includes(c.id));
  return first === -1 ? CASES.length-1 : first;
}
const parse = raw => {
  try { return typeof raw==='string' ? JSON.parse(raw) : raw; }
  catch { return null; }
};
const unique = a=>[...new Set(a)];
const array = a=>Array.isArray(a)?a:[];
const own = (value,k)=>value && Object.hasOwn(value,k)?value[k]:undefined;
export function decodeSave(raw) {
  const value=parse(raw);
  const prev=value?.version===1 ? value : {};
  const solved=[];
  for (const c of CASES) {
    if (!array(prev.solved).includes(c.id)) break;
    solved.push(c.id);
  }
  const last=Number.isInteger(prev.last) && prev.last>=0 && prev.last<=available({solved})?prev.last:available({solved});
  const drafts={};
  CASES.slice(0,available({solved})+1).forEach(c=>{
    const from=own(prev.drafts,c.id);
    if (!from || typeof from!=='object' || Array.isArray(from)) return;
    const found=unique(array(from.found)).filter(k=>c.clues.some(e=>e.id===k));
    const answers={},proof={};
    c.findings.forEach(f=>{
      const a=own(from.answers,f.id);
      if(f.options.some(o=>o.id===a)) answers[f.id]=a;
      proof[f.id]=unique(array(own(from.proof,f.id))).filter(k=>found.includes(k)).slice(0,2);
    });
    const compare=unique(array(from.compare)).filter(k=>found.includes(k)).slice(0,2);
    const scene=Number.isInteger(from.scene)&&from.scene>=0&&from.scene<c.scenes.length?from.scene:0;
    const tab=['scene','compare','report'].includes(from.tab)?from.tab:'scene';
    const hints=Number.isInteger(from.hints)?Math.max(0,Math.min(c.hints.length,from.hints)):0;
    drafts[c.id]={scene,found,answers,proof,compare,tab,hints};
  });
  return {version:1,last,solved,drafts};
}
const exactPair=(a,b)=>a.length===b.length&&b.every(k=>a.includes(k));

export function comparison(c, pair) {
  if (pair.length!==2 || pair[0]===pair[1]) return null;
  return c.findings.find(f=>exactPair(pair,f.proof))?.relation || null;
}

export function verify(c,draft) {
  const result=c.findings.map(f=>{
    const id=f.id;
    const selection=f.options.find(o=>o.id===draft.answers[id]);
    if(!selection) return {id,kind:'answer',message:'결론을 먼저 한 가지 선택하세요.'};
    if(selection.id!==f.correct) return {id,kind:'contradiction',message:selection.why};
    const pair=unique(array(draft.proof[id])).filter(k=>draft.found.includes(k));
    if(pair.length!==2) return {id,kind:'proof',message:'결론을 뒷받침하는 증거 두 개를 골라 주세요.'};
    if(!exactPair(pair,f.proof)) {
      const partly=f.proof.some(k=>pair.includes(k));
      return {id,kind:'proof',message:(partly?'증거 한 개는 연결되지만 나머지 한 개로는 결론을 확인할 수 없어요. ':'이 증거 조합으로는 결론을 확인할 수 없어요. ')+f.proofPrompt};
    }
    return {id,kind:'verified',message:'기록과 결론이 일치합니다.'};
  });
  return {passed:result.every(r=>r.kind==='verified'),result};
}
