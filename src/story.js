// ================= 스토리 / 스테이지 데이터 : 요리대회 편 =================
const SPEAKERS = {
  narr:      { name:'',                  art:null },
  bori:      { name:'보리',              art:'hero',     side:'L', color:'#ffd24a' },
  granny:    { name:'할머니',            art:'granny',   side:'L', color:'#d8b8ff' },
  kong:      { name:'콩이',              art:'sprout',   side:'L', color:'#9be06a' },
  dangchan:  { name:'당찬',              art:'carrot',   side:'L', color:'#ffa24a' },
  deundeun:  { name:'든든',              art:'potato',   side:'L', color:'#e8c088' },
  pangpang:  { name:'팡팡',              art:'corn',     side:'L', color:'#ffe06a' },
  maekom:    { name:'매콤 도사',         art:'onion',    side:'L', color:'#d8a8ff' },
  dungsil:   { name:'둥실',              art:'pumpkin',  side:'L', color:'#ffaa4a' },
  hopper:    { name:'메뚜기 도적',       art:'hopper',   side:'R', color:'#b8e070' },
  rat:       { name:'들쥐 도둑',         art:'rat',      side:'R', color:'#c8c8d8' },
  magpie:    { name:'까치 졸개',         art:'magpie',   side:'R', color:'#a8b8f0' },
  beetle:    { name:'장수풍뎅이 돌격대장', art:'beetle', side:'R', color:'#d0a080' },
  ladybug:   { name:'무당벌레 주술사', art:'ladybug', side:'R', color:'#ff8a7a' },
  mole:      { name:'두더지 장군 굴파',  art:'mole',     side:'R', color:'#e0b0a0', big:true },
  crow:      { name:'깍대장',            art:'crow',     side:'R', color:'#b8a0f0', big:true },
  weedking:  { name:'잡초대왕',          art:'weedking', side:'R', color:'#ff7a6a', big:true },
  bwpumpkin: { name:'세뇌된 둥실',       art:'pumpkin',  side:'R', color:'#c890ff', vk:'evil' },
  bwonion:   { name:'세뇌된 매콤 도사',  art:'onion',    side:'R', color:'#c890ff', vk:'evil' },
  chorong:   { name:'초롱',              art:'spinach',  side:'L', color:'#7cd05a' },
  kuli:      { name:'쿨이',              art:'cucumber', side:'L', color:'#a8ecff' },
  frog:      { name:'개구리 졸병',       art:'frog',     side:'R', color:'#8ac8ff' },
  frogcap:   { name:'개굴 선장',         art:'frogcap',  side:'R', color:'#8ac8ff', big:true },
  strider:   { name:'소금쟁이 궁수',     art:'strider',  side:'R', color:'#b8c4e8' },
  bwcucumber:{ name:'세뇌된 쿨이',       art:'cucumber', side:'R', color:'#c890ff', vk:'evil' },
};

const PROLOGUE = [
  ['narr','햇살마을 요리대회가 열려요! 예선부터 결승까지, 라운드마다 다른 요리로 겨루는 큰 대회예요.'],
  ['granny','우리 집 레시피북이면 문제없지. 예선은 감자 호박 수프, 본선은 콘 치즈 그라탕이란다.'],
  ['bori','좋아요! 감자, 호박, 옥수수, 양파… 전부 최고로 키웠잖아요!'],
  ['narr','그날 밤, 텃밭 창고에 검은 가시덩굴이 스멀스멀 기어들었어요.'],
  ['weedking','요리대회? 흐흐흐. 맛있는 재료는 전부 이 잡초대왕의 것이다. 몽땅 데려가라!'],
  ['narr','아침이 되자 창고는 텅 비어 있었어요. 감자도, 호박도, 옥수수도, 양파도 사라졌어요.'],
  ['granny','이런… 레시피북까지 찢어 갔구나. 페이지가 다 흩어졌어.'],
  ['bori','다… 다 없어졌어?!'],
  ['kong','으라차! 우린 땅속에 숨어 있어서 안 잡혀갔어! 난 새싹콩 콩이!'],
  ['dangchan','당근 당찬도 여기 있다. 친구들을 구하러 가자!'],
  ['granny','보리야, 재료와 레시피 페이지를 되찾아 오렴. 예선까지 시간이 얼마 없단다. 씨앗은 믿어 주는 사람 손에서 깨어나는 법이야.'],
  ['bori','네! 하나도 빠짐없이 다 찾아올게요!'],
];

const TO_BE_CONTINUED = [
  ['narr','— 3탄 끝 · 준결승 이야기는 준비 중이에요 —'],
];

const CHAPTERS = [
  { name:'1탄 · 예선: 감자 호박 수프' },
  { name:'2탄 · 본선: 콘 치즈 그라탕' },
  { name:'3탄 · 8강: 무지개 채소 김밥' },
];

// 스테이지 공통 수치: 뒤로 갈수록 조금씩 어려워짐
function mk(si, o){
  return Object.assign({
    ch: si < 10 ? 0 : si < 20 ? 1 : 2,
    time: si < 5 ? 'morning' : si < 10 ? 'noon' : si < 15 ? 'sunset' : si < 20 ? 'night' : si < 27 ? 'rain' : 'frost',
    nestHp: si < 20 ? 600 + si*80 : 2000 + (si-20)*50,
    // 적 강도: 탄이 바뀌면 살짝 내려서 새 적에 적응할 틈을 줌. 일반 스테이지 +8%
    mult: (si < 20 ? 1 + si*0.017 : 1.14 + (si-20)*0.012) * (o.boss ? 1 : 1.08),
    iv: si < 20 ? [Math.max(2.6, 3.4 - si*0.035), Math.max(1.55, 2.2 - si*0.03)] : [3.1 - (si-20)*0.02, 1.95 - (si-20)*0.015],
    ramp: 140,
    bossAt: 0.65, bossTime: 75,
  }, o);
}
// 적 구성: 우리 편 병과가 합류하는 때에 맞춰 그 병과가 강한 적이 나옴
//  1~ 🗡보병(새싹콩·당근) → 🏹까치(3~) / 6~ 🛡중갑(감자·호박) → 🗡들쥐 / 16~ 🏹원거리(옥수수) → 🔮무당벌레 주술사 / 21~ 🔮마법(양파) → 🛡달팽이·풍뎅이(3탄)
const P1 = {aphid:1}, P2 = {aphid:5,hopper:2}, P3 = {aphid:4,hopper:3,magpie:1};
const P6 = {aphid:3,hopper:3,rat:2,magpie:1.5}, P8 = {aphid:3,hopper:3,rat:3,magpie:2};
const P11 = {aphid:2,hopper:3,rat:3,magpie:3};
const P16 = {aphid:2,hopper:3,rat:3,magpie:2,ladybug:2.5}, P18 = {aphid:2,hopper:3,rat:3.5,magpie:2,ladybug:3};
// 보스전 졸개: 원거리 적이 보스 뒤에 쌓이지 않게 비율을 낮춤
const B10 = {aphid:3,hopper:3,rat:2,magpie:0.8}, B15 = {aphid:2,hopper:3,rat:3,magpie:1.2}, B20 = {aphid:2,hopper:3,rat:3,magpie:1,ladybug:1.2};
const B25 = {frog:2,hopper:3,rat:2,magpie:1,snail:0.6}, B30 = {frog:2,hopper:3,mosquito:2,strider:0.8,snail:0.5,ladybug:0.5};
// 3탄: 21~ 🔮양파 합류 → 🛡달팽이·풍뎅이 복귀 / 26~ 🗡시금치 합류 → 🏹모기떼·소금쟁이 궁수
const P21 = {frog:2,hopper:3,rat:2,magpie:1.5,snail:0.6}, P23 = {frog:2,hopper:2,rat:2,magpie:1.5,snail:1,ladybug:1};
const P26 = {frog:2,hopper:2,mosquito:3,strider:1.3,snail:0.8,ladybug:0.8}, P28 = {frog:2,hopper:2.5,mosquito:2,strider:1.0,snail:0.6,beetle:0.2,ladybug:0.6};

const STAGES = [
  // ================= 1탄 =================
  mk(0, { title:'텃밭 정찰', pool:P1,
    intro:[
      ['kong','저기 봐! 진딧물들이 가시덩굴 자국을 따라 기어가고 있어!'],
      ['dangchan','햇빛이 모이면 우리 친구들을 더 불러낼 수 있다. 보리 곁에 있으면 힘도 세지고!'],
      ['narr','◀ ▶ 버튼이나 화면을 눌러 보리를 움직이고, 아래 카드로 친구를 불러요. 밭 끝의 가시덩굴 둥지를 부수면 승리예요!'],
    ],
    outro:[ ['bori','가시덩굴 자국이 감자밭 쪽으로 이어져 있어. 가 보자!'] ] }),
  mk(1, { title:'메뚜기 도적단', pool:P2,
    intro:[
      ['hopper','킥킥, 재료 창고를 털었더니 배가 부르구만!'],
      ['dangchan','그 재료, 돌려받으러 왔다!'],
    ],
    outro:[ ['hopper','아야야! 감자는… 두더지 장군님 땅굴로 끌려갔어!'] ] }),
  mk(2, { title:'흙투성이 길', goal:{ type:'harvest', n:5, item:'씨앗 자루', col:'#d8a460', desc:'흘린 씨앗 자루 5개 줍기' }, pool:P3,
    intro:[
      ['narr','도둑들이 도망치며 씨앗 자루를 흘렸어요! 보리가 직접 가서 5개를 주워 오세요.'],
      ['narr','땅굴로 가는 길, 해충들이 점점 더 몰려와요. 하늘에서는 까치가 도토리를 던져요!'],
      ['dangchan','멀리서 던지는 녀석들은 몸이 약하다. 우리 보병이 달려들면 금방이야! (🗡 보병 → 🏹 원거리에 강함)'],
      ['kong','햇빛이 넉넉하면 「햇빛 강화」를 해 봐! 친구들을 더 빨리 부를 수 있어.'],
    ],
    outro:[ ['dangchan','땅이 울린다… 가까워졌어.'] ] }),
  mk(3, { title:'땅굴 입구', pool:P3,
    intro:[
      ['bori','여기서 감자 냄새가 나!'],
      ['hopper','장군님께는 못 간다!'],
    ],
    outro:[ ['narr','깊은 땅굴 속에서 쿵, 쿵… 무거운 발소리가 들려요.'] ] }),
  mk(4, { title:'두더지 장군 굴파', pool:P3, boss:'mole',
    intro:[
      ['mole','이 감자는 내 땅에서 났으니 내 거다! 이 굴파 장군이 땅째로 뒤집어 주지!'],
      ['bori','그건 할머니랑 같이 키운 감자야!'],
      ['narr','둥지가 약해지면 굴파 장군이 나타나요. 장군이 있는 동안 둥지는 방벽으로 보호돼요. 땅속에서 튀어나오는 공격을 조심하세요!'],
      ['narr','튀어나온 직후 장군이 어질어질할 때가 기회예요. 그때는 피해가 더 크게 들어가요!'],
    ],
    outro:[
      ['mole','끄응… 내 굴이… 알았다, 감자 가져가!'],
      ['deundeun','하암… 보리야, 늦었잖아. 이제 앞은 내가 막아 줄게.'],
      ['narr','첫 번째 재료 「감자 방패병」을 구출했어요!'],
      ['mole','호박은 한낮의 들판, 커다란 덩굴 아래로 끌려갔다. 근데 조심해… 그 녀석, 뭔가 이상해졌어.'],
    ]}),
  mk(5, { title:'한낮의 들판', goal:{ type:'escort', what:'감자', goods:'potato', desc:'감자 수레를 둥지 앞까지 지키기' }, pool:P6,
    intro:[
      ['narr','다리를 다친 든든이가 수레를 타고 함께 가요. 수레 앞을 막는 적을 치워 주면 굴러가요!'],
      ['narr','해가 높이 떴어요. 들쥐 도둑들이 떼로 몰려와요.'],
      ['deundeun','작은 녀석들이 아무리 덤벼도 내 방패는 못 뚫어. 앞은 나한테 맡겨! (🛡 중갑 → 🗡 보병에 강함)'],
    ],
    outro:[ ['kong','저기! 커다란 덩굴이 끌려간 자국이야!'] ] }),
  mk(6, { title:'해바라기 언덕', pool:P6,
    intro:[ ['narr','키 큰 해바라기 사이로 들쥐와 까치가 숨어 있어요. 서두르지 않으면 해가 질지도 몰라요.'] ],
    outro:[ ['dangchan','언덕 너머에서 들쥐 두목 소리가 들린다.'] ] }),
  mk(7, { title:'들쥐 도둑', goal:{ type:'survive', t:120, desc:'2분 동안 헛간 지키기' }, pool:P8,
    intro:[
      ['narr','들쥐 떼가 헛간 창고를 노리고 몰려와요! 2분만 버티면 도망갈 거예요.'],
      ['rat','찍찍! 수프 재료는 우리가 먼저 찜했지!'],
      ['bori','그건 우리 재료야! 돌려줘!'],
    ],
    outro:[ ['rat','호, 호박이… 덩굴에 감겨서 눈이 시뻘게졌어! 무서워서 도망 나온 거라고!'] ] }),
  mk(8, { title:'가시덩굴 울타리', pool:P8,
    intro:[
      ['narr','들판 한가운데 보랏빛 가시덩굴이 울타리처럼 솟아 있어요.'],
      ['deundeun','저 너머야. 느낌이 안 좋아.'],
    ],
    outro:[ ['narr','쿵… 쿵… 거대한 그림자가 다가와요.'] ] }),
  mk(9, { title:'세뇌된 둥실', pool:B10, boss:'bwpumpkin', dish:'soup',
    intro:[
      ['bwpumpkin','…보리…? 아니… 나는… 잡초대왕님의… 호박…'],
      ['bori','둥실! 정신 차려! 할머니랑 같이 키웠잖아!'],
      ['bwpumpkin','크아아아…!'],
      ['narr','둥실이 땅을 내려찍기 전에 바닥이 붉게 빛나요. 피하면서 쓰러뜨리면 세뇌가 풀려요!'],
    ],
    outro:[
      ['dungsil','…머리가… 맑아졌다… 고맙다… 작은 농부.'],
      ['dungsil','잡초대왕… 재료를 세뇌해서… 자기 군대로 만든다…'],
      ['narr','두 번째 재료 「호박 골렘」을 구출했어요! 둥실이 품고 있던 레시피 한 장도 되찾았어요.'],
      ['granny','감자 호박 수프 페이지구나! 재료도 다 모였으니 바로 예선에 나가자꾸나!'],
      ['bori','좋아, 요리 시작이다!'],
    ]}),

  // ================= 2탄 =================
  mk(10, { title:'노을 길', pool:P11,
    intro:[
      ['narr','노을이 지는 옥수수밭. 까치 떼가 하늘을 새까맣게 덮었어요.'],
      ['dungsil','나… 이제… 너희 편… 크게 한 방… 맡겨라.'],
    ],
    outro:[ ['magpie','깍! 옥수수는 대장님 보물창고에 있다고!'] ] }),
  mk(11, { title:'하늘의 도둑들', goal:{ type:'harvest', n:5, item:'옥수수알', col:'#ffd84a', desc:'까치가 떨어뜨린 옥수수알 5개 줍기' }, pool:P11,
    intro:[
      ['narr','까치들이 훔친 옥수수알을 여기저기 떨어뜨렸어요. 5개를 주워 모으세요!'],
      ['magpie','깍깍! 반짝이는 건 전부 우리 거!'],
      ['bori','옥수수는 반짝이지도 않잖아!'],
      ['magpie','…금빛이잖아!'],
    ],
    outro:[ ['narr','까치들이 날아간 쪽으로 높다란 옥수숫대 숲이 보여요.'] ] }),
  mk(12, { title:'옥수수 미로', pool:P11,
    intro:[ ['narr','키 큰 옥수숫대 사이로 길이 꼬불꼬불 이어져요.'] ],
    outro:[ ['kong','저 멀리 보물창고 깃발이 보여!'] ] }),
  mk(13, { title:'보물창고 앞', pool:P11,
    intro:[
      ['crow','깍깍! 누가 감히 내 창고 앞에서 소란이냐!'],
      ['dangchan','대장이 나올 때까지 버티자.'],
    ],
    outro:[ ['narr','창고 문이 덜컹 열려요.'] ] }),
  mk(14, { title:'깍대장의 보물창고', pool:B15, boss:'crow',
    intro:[
      ['crow','이 황금 옥수수는 내 최고의 보물이다! 얘들아, 덤벼라!'],
      ['bori','보물이 아니라 요리 재료야!'],
      ['narr','깍대장은 부하 까치들을 계속 불러내요.'],
    ],
    outro:[
      ['crow','깍… 가져가라, 가져가!'],
      ['pangpang','에헤이! 드디어 바깥 공기다! 쏘는 건 나한테 맡겨!'],
      ['narr','세 번째 재료 「옥수수 포병」을 구출했어요!'],
      ['crow','마지막 양파는… 밤의 가시덩굴 성, 잡초대왕님 곁에 있지.'],
    ]}),
  mk(15, { title:'어두워지는 숲', pool:P16,
    intro:[
      ['narr','밤이 찾아왔어요. 숲속에서 보랏빛 구슬이 반짝여요.'],
      ['ladybug','후후후… 잡초대왕님의 주문을 받아라! 방패 따위는 마법 앞에 소용없지.'],
      ['pangpang','마법사는 몸이 약하지! 멀리서 팝콘으로 저격해 주마! (🏹 원거리 → 🔮 마법에 강함)'],
      ['deundeun','으윽, 마법은 방패로 못 막아… 나는 조심할게. (🛡 중갑은 🔮 마법에 약함)'],
    ],
    outro:[ ['pangpang','봤지? 주술사는 나한테 맡기라고!'] ] }),
  mk(16, { title:'반딧불 길', goal:{ type:'survive', t:120, desc:'2분 동안 헛간 지키기' }, pool:P16,
    intro:[
      ['narr','어두운 밤길, 반딧불이 다시 켜질 때까지 2분만 헛간을 지켜요!'],
      ['narr','반딧불이 어두운 길을 비춰 줘요.'],
      ['kong','흐익, 눈이 매워… 양파 냄새야!'],
    ],
    outro:[ ['pangpang','냄새가 점점 진해진다!'] ] }),
  mk(17, { title:'가시덩굴 성문', goal:{ type:'limit', nosun:true, desc:'햇빛+ 없이 둥지 부수기' }, pool:P18,
    intro:[
      ['narr','성문 그늘 아래는 햇빛이 들지 않아요. 이번엔 햇빛+를 쓸 수 없어요!'], ['ladybug','성문은 우리 주술사들이 지킨다! 주문 발사!'] ],
    outro:[ ['narr','끼이익… 무거운 성문이 열려요.'] ] }),
  mk(18, { title:'성 안뜰', pool:P18,
    intro:[
      ['weedking','여기까지 오다니, 꼬마 농부. 하지만 마지막 재료는 이미 내 것이다.'],
      ['bori','양파를 돌려줘!'],
    ],
    outro:[ ['weedking','매콤 도사여, 저 녀석들을 막아라.'] ] }),
  mk(19, { title:'세뇌된 매콤 도사', pool:B20, boss:'bwonion', dish:'gratin',
    intro:[
      ['bwonion','흐흐흑… 슬퍼서 우는 게 아니다… 잡초대왕님을 위해… 너희를 눈물 바다에…'],
      ['bori','매콤 도사! 눈물 마법은 그렇게 쓰는 게 아니잖아!'],
      ['narr','눈물 방울이 떨어질 곳이 붉게 빛나요. 피하면서 쓰러뜨리면 세뇌가 풀려요!'],
    ],
    outro:[
      ['maekom','에취…! 흐윽… 정신이 드는군. 미안하다, 보리야.'],
      ['narr','마지막 재료 「양파 마법사」를 구출했어요! 콘 치즈 그라탕 레시피 페이지도 되찾았어요.'],
      ['weedking','흥… 본선 따위 통과해 봐야 소용없다. 8강에서 기다리마, 꼬마 농부!'],
      ['bori','좋아, 누가 이기나 해 보자! 할머니, 본선 요리 시작해요!'],
    ]}),
  // ================= 3탄 · 8강: 무지개 채소 김밥 =================
  mk(20, { title:'물안개 개울', pool:P21,
    intro:[
      ['narr','8강 무대는 물안개 개울 마을. 그런데 며칠째 비가 그치지 않아요.'],
      ['granny','8강 요리는 무지개 채소 김밥이란다. 시금치랑 오이가 꼭 있어야 하는데… 둘 다 사라졌대.'],
      ['frog','개굴개굴! 이 개울은 이제 개굴 선장님 거다!'],
      ['maekom','후후… 딱딱한 껍질 녀석들도 돌아왔군. 내 마법이면 녹일 수 있지. (🔮 마법 → 🛡 중갑에 강함)'],
    ],
    outro:[ ['frog','개, 개굴! 시금치는 선장님 뗏목에 묶어 뒀다고!'] ] }),
  mk(21, { title:'빗방울 오솔길', goal:{ type:'escort', what:'김밥 재료', goods:'kimbap', desc:'김밥 재료 수레를 둥지 앞까지 지키기' }, pool:P21,
    intro:[
      ['narr','김밥 재료를 실은 수레가 미끄러운 오솔길을 지나가요. 수레를 끝까지 지켜 주세요!'],
      ['narr','젖은 오솔길에 개구리 졸병들이 숨어 있어요. 앞줄을 폴짝 뛰어넘어 뒤를 노려요!'],
      ['deundeun','뛰어넘어 오면 뒤에서 막아야 해. 내가 둘이었으면 좋겠다…'],
    ],
    outro:[ ['kong','개구리들이 연못 쪽으로 도망가!'] ] }),
  mk(22, { title:'개구리 연못', pool:P23,
    intro:[
      ['frog','연못은 우리 안방이다! 개굴!'],
      ['bori','비켜! 김밥 재료를 찾으러 왔어!'],
    ],
    outro:[ ['narr','연못 건너편에 징검다리가 이어져요. 멀리 낡은 뗏목 돛대가 보여요.'] ] }),
  mk(23, { title:'징검다리', goal:{ type:'limit', party:4, desc:'4명만 데리고 둥지 부수기' }, pool:P23,
    intro:[
      ['narr','징검다리가 좁아서 4명만 건널 수 있어요. 누구를 데려갈지 잘 골라요!'],
      ['dangchan','돌이 미끄럽다. 한 줄로 차근차근 건너자.'],
      ['frogcap','거기 꼬마 농부! 내 뗏목에 발 들이면 혀로 낚아 주마! 개굴!'],
    ],
    outro:[ ['narr','뗏목 위에서 녹색 잎사귀 하나가 손을 흔들어요. 「살려 줘~!」'] ] }),
  mk(24, { title:'개굴 선장의 뗏목', pool:B25, boss:'frogcap',
    intro:[
      ['frogcap','이 시금치는 내 뗏목의 보물이다! 개굴개굴, 덤벼라!'],
      ['chorong','보리야! 나 여기 있어! 묶여서 주먹을 못 쓰겠어!'],
      ['narr','개굴 선장은 긴 혀로 맨 앞의 친구를 끌어가요. 앞줄이 끌려가도 당황하지 마세요!'],
    ],
    outro:[
      ['frogcap','개, 개구울… 내 뗏목이… 가져가라!'],
      ['chorong','휴, 살았다! 난 원래 약한데… 이상하게 맞을수록 힘이 나! 앞장은 나한테 맡겨!'],
      ['narr','다섯 번째 재료 「시금치 권투가」를 구출했어요! 때릴수록 힘이 붙어요.'],
      ['frogcap','오이는… 얼어붙은 폭포 동굴에 있다. 잡초대왕님이 직접 마법을 걸었지. 조심해라, 개굴.'],
    ]}),
  mk(25, { title:'모기떼 습지', pool:P26,
    intro:[
      ['narr','습지에 모기떼가 윙윙거려요. 물면 자기 체력을 회복해요!'],
      ['chorong','날아다니는 녀석들은 내 주먹이 딱이야! 달려들면 금방이라고! (🗡 보병 → 🏹 원거리에 강함)'],
    ],
    outro:[ ['kong','가려워… 그래도 다 쫓아냈다!'] ] }),
  mk(26, { title:'갈대밭 미로', goal:{ type:'harvest', n:5, item:'쌀 포대', col:'#f4f0e0', desc:'김밥용 쌀 포대 5개 줍기' }, pool:P26,
    intro:[
      ['narr','김밥에는 쌀이 꼭 필요해요! 갈대밭에 숨겨진 쌀 포대 5개를 찾아요.'],
      ['strider','쉿… 물 위에선 우리 소금쟁이 궁수가 최고지. 쏴라!'],
      ['pangpang','멀리서 쏘는 녀석들? 붙어 버리면 그만이야!'],
    ],
    outro:[ ['narr','갈대밭 끝에서 차가운 바람이 불어와요. 눈송이가 날리기 시작해요.'] ] }),
  mk(27, { title:'폭포 아래', pool:P28,
    intro:[
      ['narr','폭포가 반쯤 얼어붙었어요. 비가 눈으로 바뀌었어요.'],
      ['dungsil','추워… 이 냉기… 마법이다… 내가 세뇌됐을 때랑… 똑같은 느낌.'],
    ],
    outro:[ ['bori','동굴 입구가 보여! 오이가 저 안에 있어!'] ] }),
  mk(28, { title:'얼어붙은 동굴', pool:P28,
    intro:[
      ['weedking','또 왔나, 꼬마 농부. 이번 재료는 얼음처럼 차갑게 만들어 두었다.'],
      ['bori','쿨이는 원래 시원하고 착한 오이야! 돌려줘!'],
      ['weedking','흥… 그 할머니 손주라 그런가. 고집도 똑같군.'],
    ],
    outro:[ ['granny','…방금 그 목소리… 설마…'] ] }),
  mk(29, { title:'세뇌된 쿨이', pool:B30, boss:'bwcucumber', dish:'kimbap',
    intro:[
      ['bwcucumber','…가까이… 오지 마… 다 얼려 버릴 거야…'],
      ['chorong','쿨이! 나야, 초롱이! 같이 김밥 되기로 했잖아!'],
      ['narr','쿨이가 얼음 화살비를 쏘기 전에 바닥이 하얗게 빛나요. 맞으면 크게 느려지니 피하세요!'],
    ],
    outro:[
      ['kuli','…따뜻해… 나… 원래 이렇게 차가운 성격 아니야… 부끄러워.'],
      ['kuli','잡초대왕이 그랬어. 「그 할머니한테 보여 주겠다」고. 무슨 뜻일까…'],
      ['narr','여섯 번째 재료 「오이 궁수」를 구출했어요! 레시피 한 장도 되찾았어요.'],
      ['granny','무지개 채소 김밥 페이지구나. …얘들아, 8강 요리 시작하자.'],
      ['bori','할머니, 아까부터 표정이 이상해요. 괜찮아요?'],
      ['granny','…괜찮단다. 우선 김밥부터 말자꾸나!'],
    ]}),
];
