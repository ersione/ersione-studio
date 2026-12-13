// Each line is an authored route, from one grid coordinate to the next.
// Turns, intersections, sockets and terminal facings are inferred by engine.js.
const L = 1;
const W = 2;

export const REGIONS = [
  {name:'새벽의 능선', english:'THE DAWN RIDGE', tint:'#8ee7d1', terrain:'#254351', mark:'✺',
    summary:'오래 잠들었던 빛길을 깨워요.'},
  {name:'안개의 수로', english:'THE MISTWATER', tint:'#a4c9ff', terrain:'#33456b', mark:'≋',
    summary:'빗물을 모아 하늘섬 깊숙이 보내요.'},
  {name:'달빛 온실', english:'THE LUNAR HOUSES', tint:'#d0b3ff', terrain:'#473657', mark:'❋',
    summary:'빛으로 오래된 수문을 열어요.'},
  {name:'별뿌리 성소', english:'THE STARROOT SANCTUM', tint:'#ffd298', terrain:'#4a3c51', mark:'✧',
    summary:'별빛과 빗물이 만나는 마지막 정원.'}
];

export const RAW_LEVELS = [
  {
    name:'잃어버린 별씨', w:5, h:4, seed:13, first:3,
    story:'새벽의 능선에 아직 식지 않은 별씨 하나가 남아 있어요.',
    lesson:'별빛 샘에서 봉오리까지 길을 이어 보세요. 빛길을 누르면 시계 방향으로 돌아가요.',
    lines:[[L,'02 22 21 41']], sources:{'02':L}, blooms:{'41':L},
    rocks:'00 40 03 43', ground:'11 32 13'
  },
  {
    name:'한 줄기, 두 꽃', w:6, h:5, seed:80, first:6,
    story:'뿌리 아래에서 길이 둘로 나뉘는 소리가 들려요.',
    lesson:'세 갈래 길 하나로 별빛을 두 봉오리에 나눠 보낼 수 있어요.',
    lines:[[L,'03 23 21 51'],[L,'23 43 44']], sources:{'03':L}, blooms:{'51':L,'44':L},
    rocks:'00 10 30 50 12 32 04 14 54', ground:'11 22'
  },
  {
    name:'잠자는 능선', w:6, h:5, seed:33,
    story:'부서진 길 사이로 세 개의 작은 빛이 깜빡여요.',
    lesson:'막힌 곳보다 봉오리가 어느 쪽을 향하는지 먼저 살펴보세요. 빛이 닿는 방향은 정해져 있어요.',
    lines:[[L,'02 22 21 01'],[L,'22 42 40'],[L,'42 44 14']], sources:{'02':L}, blooms:{'01':L,'40':L,'14':L},
    rocks:'00 10 50 03 13 33 53 04 54', decoy:{'30':'corner','51':'straight','23':'tee'},
    ground:'31 52'
  },
  {
    name:'비의 첫 물길', w:6, h:5, seed:98,
    story:'물시계 위로 고인 빗물이 물길이 다시 이어지길 기다려요.',
    lesson:'푸른 빗물은 푸른 봉오리를 깨워요. 이 섬에서는 별빛이 필요 없어요.',
    lines:[[W,'10 13 33 31 51'],[W,'33 53 54']], sources:{'10':W}, blooms:{'51':W,'54':W},
    rocks:'00 30 40 01 21 02 42 04 24 34', decoy:{'20':'tee','50':'corner','43':'tee'},
    fixed:'12', ground:'23 52'
  },
  {
    name:'두 개의 강', w:7, h:6, seed:42,
    story:'두 강이 나란히 흐르던 둑. 조심하지 않으면 빛과 물이 한곳에 고여요.',
    lesson:'일반 물길에서 빛과 물이 만나면 넘쳐요. 각각 다른 길을 만들어 주세요.',
    lines:[[L,'01 31 33 63'],[L,'31 51 50'],[W,'04 24 22 02'],[W,'24 54 55']],
    sources:{'01':L,'04':W}, blooms:{'63':L,'50':L,'02':W,'55':W},
    rocks:'00 20 60 03 13 23 65 05 15 35 45', decoy:{'41':'tee','42':'straight','52':'corner','64':'corner','12':'tee'},
    fixed:'14', ground:'10 30 43 45'
  },
  {
    name:'유리다리 아래로', w:7, h:6, seed:17,
    story:'고대의 유리다리가 아직 온전해요. 위와 아래로 두 강이 흘러요.',
    lesson:'유리 교차로에서는 가로와 세로가 서로 닿지 않아요. 겹쳐 지나가도 안전해요.',
    lines:[[L,'02 62'],[L,'22 20 00'],[W,'40 44 64'],[W,'44 14 15']],
    sources:{'02':L,'40':W}, blooms:{'62':L,'00':L,'64':W,'15':W},
    rocks:'10 50 60 01 11 31 51 03 23 53 04 25 45 65', decoy:{'32':'straight','33':'corner','24':'tee','54':'corner','61':'tee'},
    fixed:'12 43', ground:'30 63'
  },
  {
    name:'별빛으로 여는 문', w:7, h:6, seed:49,
    story:'온실의 문에는 손잡이가 없어요. 대신 작은 별 문양이 새겨져 있어요.',
    lesson:'별빛을 ◆ 봉인석에 보내면 같은 문양의 수문이 열려요.',
    lines:[[L,'00 30 32 52'],[L,'30 50 51'],[W,'02 22 24 54 55'],[W,'34 33 63']],
    sources:{'00':L,'02':W}, blooms:{'51':L,'55':W,'63':W},
    switches:{'52':'sun'}, gates:{'24':'sun','44':'sun'},
    rocks:'10 40 60 01 11 21 41 61 03 13 04 64 05 25 35 65', decoy:{'42':'tee','53':'tee','54':'corner','62':'corner'},
    fixed:'12', ground:'14 45'
  },
  {
    name:'온실의 두 봉인', w:8, h:6, seed:135,
    story:'온실 두 동을 연결하는 수문은 서로 다른 문양에 반응해요.',
    lesson:'◆와 ✧ 봉인석은 각각 같은 문양의 수문만 열어요. 어느 한쪽을 연결한 뒤 다른 쪽을 보세요.',
    lines:[[L,'00 30 34 44'],[L,'30 60 61'],[W,'02 72'],[W,'22 25 05'],[W,'52 55 75']],
    sources:{'00':L,'02':W}, blooms:{'72':W,'05':W,'75':W},
    switches:{'44':'sun','61':'moon'}, gates:{'12':'sun','42':'moon','23':'sun','53':'moon'},
    rocks:'70 01 11 41 71 03 13 63 04 64 74',
    decoy:{'11':'tee','21':'straight','51':'corner','63':'straight','65':'corner','73':'tee','24':'corner'},
    fixed:'20 33 65', ground:'14 24 35 44 64'
  },
  {
    name:'접힌 수로', w:8, h:6, seed:111,
    story:'이 온실에서는 교차로가 직각으로 접혀 있어요. 한 입구에서 다른 출구로 조용히 길이 바뀌어요.',
    lesson:'접힌 교차로는 돌아가요. 타일 안의 두 곡선은 언제나 분리되어 있어요.',
    lines:[[L,'02 32 30 50 53 73'],[L,'53 55 45'],[W,'62 32 35 05'],[W,'34 74 75']],
    sources:{'02':L,'62':W}, blooms:{'73':L,'45':L,'05':W,'75':W},
    rocks:'00 10 60 70 01 21 61 71 03 13 04 14 24 15 65', decoy:{'11':'tee','22':'tee','42':'tee','63':'corner','64':'tee'},
    fixed:'20', ground:'23 43 44'
  },
  {
    name:'달의 쌍봉오리', w:8, h:6, seed:86,
    story:'별빛과 빗물을 모두 마셔야 피어나는 최초의 달꽃을 찾았어요.',
    lesson:'쌍봉오리의 금빛·푸른빛 방향을 각각 확인하고 두 자원을 모두 연결해 주세요.',
    lines:[[L,'01 41 43'],[L,'21 20 60 62'],[L,'41 71'],[W,'05 45 43'],[W,'25 22 52 54 64 62'],[W,'64 74 75']],
    sources:{'01':L,'05':W}, blooms:{'43':L|W,'62':L|W,'75':W},
    gates:{'35':'moon','53':'moon'}, switches:{'71':'moon'},
    rocks:'00 10 70 03 13 04 14 65', decoy:{'22':'corner','33':'tee','54':'corner','64':'tee','71':'corner'},
    fixed:'31', ground:'02 12 72'
  },
  {
    name:'바람의 회랑', w:8, h:7, seed:260,
    story:'책갈피처럼 접힌 물길 아래에서 두 봉인석이 희미하게 빛나요.',
    lesson:'서로 다른 출발점의 길을 하나씩 풀어 보세요. 시작 부분을 정리하면 갈림길이 드러나요.',
    lines:[[L,'02 32 30 50 54'],[L,'51 71'],[L,'06 26 23 03'],[W,'62 32 36 76'],[W,'34 44 43 63'],[W,'56 54']],
    sources:{'02':L,'06':L,'62':W,'56':W}, blooms:{'54':L|W,'76':W,'63':W},
    switches:{'71':'sun','03':'moon'}, gates:{'34':'moon','46':'sun','55':'moon'},
    rocks:'00 10 60 70 01 11 61 71 04 14 15 45 65 75', decoy:{'22':'corner','43':'tee','73':'corner','14':'straight','64':'corner','66':'tee'},
    fixed:'20 25 51', ground:'24 35 44 53 74'
  },
  {
    name:'별뿌리의 심장', w:9, h:7, seed:191,
    story:'모든 섬의 뿌리가 모이는 성소. 여기에서 마지막 별꽃을 피우면 밤하늘이 제자리를 찾아요.',
    lesson:'두 봉인과 두 쌍봉오리의 방향을 먼저 확인하세요. 빛길, 물길, 접힌 교차로가 모두 필요해요.',
    lines:[[L,'02 32 30 70 73'],[L,'50 54 44'],[L,'40 41'],[L,'32 12 16 06'],[W,'82 32 35 75 73'],[W,'35 36 86'],[W,'24 44']],
    sources:{'02':L,'82':W,'24':W}, blooms:{'73':L|W,'44':L|W,'86':W},
    switches:{'06':'moon','41':'sun'}, gates:{'62':'sun','34':'moon','65':'sun','46':'moon'},
    rocks:'00 10 20 80 01 41 61 81 03 23 04 64 05 25 45 85', decoy:{'22':'corner','42':'tee','53':'corner','63':'tee','74':'corner','84':'tee'},
    fixed:'21 60', ground:'14 33 43 55 66 76'
  }
];
