/** Public campaign index, shared by the world, directory and completion journal. */
export const campaignInfo = [
  {id:'windward',name:'바람의 항로',short:'비행장',genre:'SKY FLIGHT',description:'기체를 개조하고 세 하늘의 수호자에 도전하세요.',gateText:'등대 아래 격납고에서 떠나는 하늘 항해.',goal:'세 하늘을 모두 비행하기'},
  {id:'skydefense',name:'구름 방벽',short:'폭풍 요새',genre:'DEFENSE CAMPAIGN',description:'전선마다 포탑과 연구를 조합해 세 관문을 지키세요.',gateText:'공중 요새에서 전선을 선택하고 방어 시설을 구축하세요.',goal:'구름 방벽 방어하기'},
  {id:'starfisher',name:'별을 낚는 아이',short:'별고리 절벽',genre:'GRAPPLE ADVENTURE',description:'별고리에 줄을 걸어 절벽을 넘고, 사라진 별빛을 되찾으세요.',gateText:'송신탑 아래 별고리를 타고 절벽 건너편으로 날아오르세요.',goal:'별빛 등대 다시 밝히기'},
  {id:'brassmarch',name:'황동의 행진',short:'황동 시계탑',genre:'CLOCKWORK TACTICS',description:'적의 다음 수를 읽고, 밀치기와 선로를 이용해 전세를 뒤집으세요.',gateText:'회중시계처럼 맞물린 도시에서 기관병 두 대를 지휘하세요.',goal:'시계도시 해방하기'},
  {id:'midnightpost',name:'자정의 우편국',short:'자정 기차역',genre:'ILLUSTRATED MYSTERY',description:'밤 기차의 시간표와 진술을 대조해 편지의 진짜 주인을 찾으세요.',gateText:'문 닫기 직전의 기차역에 주인 잃은 편지가 도착했어요.',goal:'자정의 세 사건 풀기'},
  {id:'deeplight',name:'등대 아래의 바다',short:'심해 등대',genre:'SONAR EXPLORATION',description:'소나로 길을 찾고 산소를 아껴 침몰한 도시의 기록을 인양하세요.',gateText:'푸른 등대 아래, 한때 바다였던 구름층으로 잠수하세요.',goal:'심해 관측소에서 귀환하기'},
  {id:'thunderband',name:'천둥의 악단',short:'폭풍 극장',genre:'RHYTHM CAMPAIGN',description:'세 무대의 리듬에 답해 폭풍을 잠재우세요.',gateText:'구름이 가득 찬 야외 극장에서 폭풍의 연주를 받아치세요.',goal:'세 무대의 대결 마치기'}
];
export const campaignMeta=Object.fromEntries(campaignInfo.map(entry=>[entry.id,entry]));
export const retiredRoutes={garden:'starfisher',starbound:'brassmarch',railway:'midnightpost',cloudracer:'deeplight',starsurvival:'thunderband'};
