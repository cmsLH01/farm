// ================= 스토리 / 스테이지 데이터 =================
const SPEAKERS = {
  narr:     { name:'',                  art:null },
  bori:     { name:'보리',              art:'hero',     side:'L', color:'#ffd24a' },
  granny:   { name:'할머니',            art:'granny',   side:'L', color:'#d8b8ff' },
  kong:     { name:'콩이',              art:'sprout',   side:'L', color:'#9be06a' },
  dangchan: { name:'당찬',              art:'carrot',   side:'L', color:'#ffa24a' },
  deundeun: { name:'든든',              art:'potato',   side:'L', color:'#e8c088' },
  pangpang: { name:'팡팡',              art:'corn',     side:'L', color:'#ffe06a' },
  maekom:   { name:'매콤 도사',         art:'onion',    side:'L', color:'#d8a8ff' },
  dungsil:  { name:'둥실',              art:'pumpkin',  side:'L', color:'#ffaa4a' },
  hopper:   { name:'메뚜기 도적',       art:'hopper',   side:'R', color:'#b8e070' },
  rat:      { name:'들쥐 도둑',         art:'rat',      side:'R', color:'#c8c8d8' },
  magpie:   { name:'까치 졸개',         art:'magpie',   side:'R', color:'#a8b8f0' },
  beetle:   { name:'장수풍뎅이 돌격대장', art:'beetle', side:'R', color:'#d0a080' },
  mole:     { name:'두더지 장군 굴파',  art:'mole',     side:'R', color:'#e0b0a0' },
  crow:     { name:'깍대장',            art:'crow',     side:'R', color:'#b8a0f0' },
  weedking: { name:'잡초대왕',          art:'weedking', side:'R', color:'#ff7a6a' },
};

const PROLOGUE = [
  ['narr','햇살마을 끝자락. 농장 소년 보리는 할머니와 함께 작은 텃밭을 가꾸며 살고 있었어요.'],
  ['granny','보리야, 내일이 수확 축제란다. 오늘은 일찍 자거라.'],
  ['bori','네! 올해는 우리 텃밭 당근이 마을에서 제일 클 거예요!'],
  ['narr','그날 밤, 밭 끝 수풀에서 검은 가시덩굴이 꿈틀거리기 시작했어요.'],
  ['weedking','흐흐흐… 햇빛도, 물도, 이 밭도. 전부 이 잡초대왕의 것이다!'],
  ['narr','아침이 밝자 텃밭은 반쯤 시들어 있었고, 할머니는 사라졌어요. 헛간 앞엔 가시덩굴 자국과 작은 씨앗 주머니만 남아 있었죠.'],
  ['bori','할머니! 할머니이—!'],
  ['narr','주머니 속에는 할머니의 쪽지가 들어 있었어요.'],
  ['granny','「씨앗은 믿어 주는 사람의 손에서 깨어난단다. 밭을 부탁한다, 우리 보리.」'],
  ['bori','…좋아. 내가 할머니를 꼭 찾을 거야!'],
  ['narr','보리가 씨앗 하나를 꾹 눌러 심자—'],
  ['kong','으라차! 드디어 바깥이다! 네가 날 깨운 거야? 난 새싹콩 콩이! 오늘부터 네 편이야!'],
];

const ENDING_EXTRA = [
  ['narr','다음 날, 햇살마을 수확 축제. 제일 큰 상은 보리네 텃밭이 받았어요.'],
  ['narr','밭 한쪽에는 작은 보랏빛 꽃밭이 새로 생겼고요.'],
  ['kong','보리야! 내년엔 더 크게 키우자!'],
  ['bori','응! 우리 모두 함께!'],
  ['narr','— 끝 —   끝까지 함께해 줘서 고마워요!'],
];

const CHAPTERS = [
  { name:'1장 · 아침 텃밭',      time:'morning' },
  { name:'2장 · 한낮의 옥수수밭', time:'noon' },
  { name:'3장 · 노을 진 호박밭',  time:'sunset' },
];

const STAGES = [
  { ch:0, title:'깨어난 씨앗', time:'morning', nestHp:700, mult:1.0, iv:[3.0,2.0], ramp:120, pool:{aphid:1}, unlock:'sprout',
    intro:[
      ['kong','저기 봐! 진딧물들이 몰려와!'],
      ['kong','햇빛이 모이면 내 콩 친구들을 더 불러낼 수 있어. 그리고 네 곁에 있으면 우리가 훨씬 힘이 나!'],
      ['bori','그럼 내가 앞장설게. 다들 따라와!'],
      ['narr','◀ ▶로 보리를 움직이고, 아래 카드를 눌러 채소 친구를 불러내세요. 밭 끝의 가시덩굴 둥지를 부수면 승리예요!'],
    ],
    outro:[
      ['kong','해냈다! 근데… 둥지가 하나가 아닌가 봐.'],
      ['bori','가시덩굴 자국이 당근밭 쪽으로 이어져 있어. 가 보자!'],
    ]},
  { ch:0, title:'당근밭의 창병', time:'morning', nestHp:1000, mult:1.05, iv:[2.6,1.7], ramp:140, pool:{aphid:5,hopper:3}, unlock:'carrot',
    intro:[
      ['narr','당근밭은 메뚜기 도적단에게 짓밟히고 있었어요.'],
      ['dangchan','물러서라, 메뚜기 놈들! 이 당찬 님의 창 맛을 보여 주마!'],
      ['hopper','킥킥, 당근 한 뿌리가 뭘 하겠다고?'],
      ['bori','한 뿌리가 아니야! 우리가 같이 싸울게!'],
      ['dangchan','…농부의 아이인가. 좋다, 당근 창병대가 힘을 보태지!'],
      ['narr','새 친구 「당근 창병」 합류! 긴 창으로 조금 떨어진 적도 찔러요.'],
    ],
    outro:[
      ['dangchan','메뚜기들이 「장군님」께 보고하러 간다고 떠들더군. 땅 밑에서 쿵쿵 울리는 소리, 들리나?'],
      ['kong','으으, 땅이 흔들려…!'],
    ]},
  { ch:0, title:'두더지 장군 굴파', time:'morning', nestHp:1300, mult:1.1, iv:[3.0,1.8], ramp:140, pool:{aphid:4,hopper:4}, boss:'mole', bossAt:0.65, bossTime:80,
    intro:[
      ['mole','흙냄새 나는 꼬맹이들이 감히 내 땅굴 위를 걸어? 이 굴파 장군이 땅째로 뒤집어 주지!'],
      ['bori','여긴 할머니 텃밭이야! 너희 땅이 아니라고!'],
      ['mole','흥! 잡초대왕님이 그러셨다. 돌보지 않는 땅은 먼저 차지하는 놈이 임자라고!'],
      ['narr','둥지가 약해지면 굴파 장군이 나타나고, 장군이 있는 동안 둥지는 가시 방벽으로 보호돼요. 장군은 땅속으로 숨었다가 튀어나오니 조심하세요!'],
    ],
    outro:[
      ['mole','끄응… 내 굴이… 알았다, 알았어! 항복이다!'],
      ['bori','우리 할머니 어디 있어?'],
      ['mole','노을 지는 호박밭 너머 가시덩굴 성이다. 잡초대왕님이 「햇빛을 주는 손」이 필요하다며 데려가셨지.'],
      ['kong','햇빛을 주는 손…? 할머니를 왜?'],
      ['mole','나도 몰라! 그 전에 옥수수밭의 깍대장을 지나야 할걸. 그 녀석은 반짝이는 건 뭐든 훔쳐 가거든.'],
      ['narr','그때, 땅굴 속에서 감자 하나가 데굴데굴 굴러 나왔어요.'],
      ['deundeun','하암… 시끄러워서 깼네. 막는 거라면 나한테 맡겨.'],
      ['narr','새 친구 「감자 방패병」 합류! 튼튼한 몸으로 적을 막아 줘요.'],
    ]},
  { ch:1, title:'쨍쨍한 한낮', time:'noon', nestHp:1500, mult:1.15, iv:[2.9,1.6], ramp:150, pool:{aphid:3,hopper:3,snail:2,rat:2}, unlock:'potato',
    intro:[
      ['narr','뜨거운 한낮, 옥수수밭에는 철갑 달팽이와 들쥐 도둑들이 득실거렸어요.'],
      ['rat','찍찍! 여기 옥수수는 이제 전부 우리 거야!'],
      ['deundeun','달팽이는 느리지만 딱딱해. 내가 앞을 막을 테니 당근들이 찔러.'],
      ['bori','좋아, 작전 개시!'],
    ],
    outro:[
      ['narr','옥수수 잎 사이에서 「팡!」 소리가 났어요.'],
      ['pangpang','에헤이, 쏘는 건 내 전문이지! 팝콘 포탄 맛 좀 볼래?'],
      ['narr','새 친구 「옥수수 포병」 합류! 멀리서 팝콘 포탄을 쏴요.'],
    ]},
  { ch:1, title:'하늘의 도둑들', time:'noon', nestHp:1700, mult:1.2, iv:[2.7,1.5], ramp:150, pool:{aphid:3,hopper:3,snail:2,rat:2,magpie:3}, unlock:'corn',
    intro:[
      ['magpie','깍깍! 반짝이는 건 전부 깍대장님께 바친다!'],
      ['pangpang','하늘에서 도토리를 던지는 녀석들이군. 내 포탄이면 떨어뜨릴 수 있어!'],
      ['kong','저 녀석들, 할머니 은비녀도 훔쳐 갔을지 몰라!'],
    ],
    outro:[
      ['narr','까치들이 떨어뜨린 보따리에서 매캐한 냄새가 났어요.'],
      ['maekom','에취! 흐윽… 슬퍼서 우는 거 아니다. 양파라서 그래. 나는 매콤 도사. 눈물 마법으로 도와주마.'],
      ['narr','새 친구 「양파 마법사」 합류! 눈물 방울로 여러 적을 한꺼번에 공격해요.'],
    ]},
  { ch:1, title:'깍대장의 보물창고', time:'noon', nestHp:2000, mult:1.25, iv:[2.7,1.5], ramp:150, pool:{aphid:3,hopper:3,snail:2,rat:3,magpie:3}, unlock:'onion', boss:'crow', bossAt:0.65, bossTime:90,
    intro:[
      ['crow','깍깍깍! 내 보물창고에 들어온 꼬마 농부라니! 그 반짝이는 쇠스랑, 내가 가져가 주마!'],
      ['bori','할머니 은비녀도 네가 가져갔지? 돌려줘!'],
      ['crow','보물은 먼저 줍는 놈이 임자다! 얘들아, 덤벼라!'],
      ['narr','깍대장은 부하 까치들을 계속 불러내요. 옥수수 포병과 양파 마법사로 하늘을 정리하세요!'],
    ],
    outro:[
      ['crow','깍… 내 보물… 가져가라, 가져가! 이 은비녀도!'],
      ['bori','할머니 거다…!'],
      ['crow','잡초대왕이 그러더군. 너희 할머니 밭이 햇빛이 제일 잘 드는 땅이라고. 그 비밀을 캐내려고 데려간 거야.'],
      ['dangchan','노을이 지기 전에 호박밭으로 가자.'],
    ]},
  { ch:2, title:'장수풍뎅이 돌격대', time:'sunset', nestHp:2000, mult:1.3, iv:[2.6,1.4], ramp:160, pool:{aphid:3,hopper:3,snail:2,rat:3,magpie:2,beetle:1},
    intro:[
      ['narr','호박밭으로 가는 길, 묵직한 발소리가 울렸어요.'],
      ['beetle','우오오! 잡초대왕님의 성에는 아무도 못 지나간다!'],
      ['deundeun','저 뿔… 정면으로 받으면 아프겠는데. 그래도 막아 볼게.'],
    ],
    outro:[
      ['narr','쓰러진 풍뎅이 너머로, 커다란 호박 하나가 덩굴에 칭칭 감겨 있었어요.'],
      ['bori','잠깐, 이 호박… 숨을 쉬고 있어!'],
    ]},
  { ch:2, title:'호박밭의 거인', time:'sunset', nestHp:2200, mult:1.38, iv:[2.6,1.4], ramp:160, pool:{aphid:3,hopper:3,snail:2,rat:3,magpie:3,beetle:1}, unlock:'pumpkin',
    intro:[
      ['dungsil','…누가… 덩굴을… 풀어 줬나… 고맙다… 작은 농부…'],
      ['bori','할머니가 키운 호박이야! 축제 때마다 제일 컸던!'],
      ['dungsil','할머니… 기억한다… 따뜻한 손… 나도… 싸운다…'],
      ['narr','새 친구 「호박 골렘」 합류! 비싸지만 엄청나게 튼튼하고 강해요.'],
    ],
    outro:[
      ['narr','해가 지고, 가시덩굴 성이 붉은 눈을 번뜩였어요.'],
      ['weedking','여기까지 왔느냐, 꼬마 농부. 좋다. 이 땅이 어떻게 내 것이 되는지 똑똑히 봐라!'],
    ]},
  { ch:2, title:'잡초대왕', time:'night', nestHp:2400, mult:1.38, iv:[3.0,1.7], ramp:160, pool:{aphid:3,hopper:3,snail:2,rat:3,magpie:3,beetle:2}, boss:'weedking', bossAt:0.7, bossTime:70,
    intro:[
      ['granny','보리야! 오지 마라, 위험해!', 'R'],
      ['bori','할머니! 조금만 기다려요!'],
      ['weedking','아무도 나를 심어 주지 않았다. 아무도 물을 주지 않았다. 밭 구석에서 뽑히고, 밟히고…'],
      ['weedking','그래서 내가 직접 이 밭을 전부 가지기로 했다!'],
      ['kong','…너도 원래는 씨앗이었구나.'],
      ['weedking','시끄럽다! 가시덩굴이여, 저 녀석들을 삼켜라!'],
      ['narr','잡초대왕은 땅에서 가시 뿌리를 솟구치게 해요. 바닥이 붉게 빛나면 피하세요!'],
    ],
    outro:[
      ['weedking','크윽… 왜… 왜 끝까지 날 뽑지 않는 거냐…'],
      ['bori','할머니가 그랬어. 씨앗은 믿어 주는 사람 손에서 깨어난다고. 너한테도 자리를 줄게.'],
      ['granny','그래. 밭 한쪽은 원래 들꽃 자리란다. 거기서 마음껏 햇빛을 받으렴.'],
      ['narr','보리가 물뿌리개로 물을 주자, 잡초대왕의 가시가 하나둘 떨어지고… 그 자리에 보랏빛 엉겅퀴 꽃이 피어났어요.'],
      ['weedking','…따뜻하군. 이게… 햇빛이었나.', null, 'happy'],
      ...ENDING_EXTRA,
    ]},
];
