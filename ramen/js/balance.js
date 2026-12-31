/* 밸런스 숫자는 전부 여기. 게임과 모의실험기가 같은 파일을 읽는다.
 * unit : 그 줄 강화품 가격의 기준. 가격 = unit × c × grow^레벨
 * open : 그 기계 값. 한 번에 사고 바로 열린다
 * 판매대에 놓는 순간 전부 팔린다. 한계도 손님 수도 없다. 빨라지는 길은 나르기, 끓이기, 값(고명) 셋이다.
 * raw 는 봉지를 한 번에 드는 양, carry 는 완성품을 한 번에 드는 양(차가 생기면 통 크기)
 * crew 는 그것을 살 때마다 직원이 한 번에 드는 양이 몇 배가 되나
 */
(function (root) {
  root.BAL = {
    version: 8,
    tick: 0.05,
    mountain: 30000000,   // 끝까지 팔 라면(그릇 수). 다 팔면 끝
    first: 10000000, moreAt: 3000000, // 처음엔 이만큼만 쌓여 있다. 공장을 연 뒤 moreAt 그릇을 팔면 나머지가 더 온다
    partyAt: 0.7,        // 남은 양이 이 비율 아래면 마지막 잔치
    hiddenCap: 600,      // 탭을 숨겼다 돌아왔을 때 이어 계산해 주는 최대 시간(초)
    price: 2,            // 라면 한 그릇. 고명으로만 오른다
    serveGap: 0.14,      // 손님 한 명이 받아 가는 간격(초). 보이는 것일 뿐 돈은 놓을 때 이미 받았다

    stir: 0.5,           // 한 번 저을 때마다 당겨지는 끓는 시간(초). 누르고 있으면 0.2초마다

    // 한 동네. 화면의 위쪽(집 쪽)이 z 음수. yard 는 마당과 길, room 은 집 차고 안의 작업장
    map: {
      yard: [-14.6, 9.3, -1.3, 8.2], room: [-2.1, 2.1, -7.1, -1.3], road: [-13.2, 12.6, -0.6, 7.2],
      mountain: [-13.9, 1.6], stand: [9.0, -0.4], bay: [8.2, 3.7], bench: [0, -6.6], park: [3.2, 4.2],
      standBox: [9.9, 11.6, -2.6, 1.7], reach: 2.2
    },
    // 기계가 놓이는 자리: x, z, 간격, 다음 기계를 사면 물러나는 줄(back), 서는 곳(기계에서 z 로 얼마나 떨어져 서나)
    kinds: [null, { x: 5.6, z: -2.4, gap: 1.35, at: 1.5 }, { x: 5.75, z: -2.3, gap: 1.7, at: 1.6, deep: 1.5, lift: 0.36 }, { x: -7.4, z: 10.1, gap: 2.8, at: -2.1 }, null, { x: 3.6, z: 10.7, gap: 0, row: 2.4, at: -2.5 }],

    /* 직원은 짐을 들고 이 길을 걸어서 오간다. out 은 냄비에서 판매대로, in 은 산에서 냄비로. 좌표는 화면(x, y), sp 는 걷는 빠르기, load 는 내가 드는 양의 몇 배를 드나 */
    ways: { 2: { out: { sp: 4.9, load: 0.5, path: [[2.7, 0.9], [4.6, -1.2], [9.1, -1.3]] }, in: { sp: 6.6, load: 0.5, path: [[-12.6, -0.9], [-9, -0.5], [6.6, -0.6], [8.2, 0.6]] } },
      3: { out: { sp: 5.4, load: 0.32, path: [[-5.6, -8.4], [2, -7.6], [9.3, -1.8]] }, in: { sp: 6.2, load: 0.25, path: [[-13.4, -5.6], [-10.6, -6.7], [-4.4, -6.9], [-2.8, -8.2]] } } },
    crank: { x: 3.6, z: 9.25, r: 0.8, one: 0.09, down: 6 }, // 기어: 자리, 한 번 돌릴 때 차는 양, 다 풀리는 데 걸리는 초. 다 찼을 때 더해지는 속도는 crank(1 이면 두 배)
    plant: [-3.3, 8.3, 19.2], // 공장 안에서 걸을 수 있는 자리: x 왼쪽, x 오른쪽, z 안쪽 끝
    rest: 0.45,           // 직원이 짐을 싣고 내리는 데 걸리는 시간(초)

    stages: [
      null,
      { name: '라면 노점', tool: 'small', open: 0, unit: 4.3,
        raw: 2, carry: 2, speed: 6, slots: 1, portion: 2, cookT: 7, stir: 0.5 },
      { name: '냄비 분식집', tool: 'pot', open: 105, unit: 230,
        raw: 50, carry: 44, speed: 8.7, slots: 2, portion: 24, cookT: 11, stir: 0.8 },
      { name: '가마솥', tool: 'cauldron', open: 10500, unit: 20500,
        raw: 680, carry: 660, speed: 11.2, slots: 1, portion: 620, cookT: 15, stir: 1.2 },
      { name: '라면 레미콘', tool: 'mixer', open: 180000, unit: 360000,
        carry: 10800, speed: 11.2, cookT: 34, truck: 9.2, grab: 20, pour: 12, stir: 0.5 },
      { name: '라면 공장', tool: 'factory', open: 4600000, unit: 6500000,
        speed: 11.2, slots: 1, portion: 32000, cookT: 6, autoIn: 42000, autoOut: 42000, stir: 0.5, crank: 1 },
      { name: '라면 잔치', like: 5, boost: 1.3, fever: 11 } // fever 초마다 한 배씩 온 동네가 빨라진다
    ],

    upgrades: [
      // 1 라면 노점
      { id: 'hands',  st: 1, name: '장바구니', stat: 'raw', add: 4, less: 2, c: 0.515, grow: 1.75, max: 5 }, // 첫 단계는 2원에 두 봉지(2→4), 그 뒤로 네 봉지씩
      { id: 'tray',   st: 1, name: '쟁반',     stat: 'carry', add: 3, c: 1.1, grow: 1.75, max: 4 },
      { id: 'cup',    st: 1, name: '버너',     stat: 'slots', add: 1, c: 1.4, grow: 2.2, max: 2 },
      { id: 'shoes',  st: 1, name: '운동화',   stat: 'speed', mul: 1.2, c: 1.1, grow: 2, max: 2 },
      { id: 'big1',   st: 1, name: '깊은 냄비', stat: 'portion', add: 2, c: 1.8, grow: 2, max: 2 },
      { id: 'kettle', st: 1, name: '부채질',   stat: 'cookT', mul: 0.7, c: 1, grow: 1.9, max: 2 },
      { id: 'chop',   st: 1, name: '긴 젓가락', stat: 'stir', mul: 1.7, c: 1.1, grow: 1.9, max: 2 },
      { id: 'onion',  st: 1, name: '파',       price: 1, c: 1.4, grow: 1, max: 1 },
      { id: 'egg',    st: 1, name: '계란',     price: 1, c: 3.2, grow: 1, max: 1 },
      // 2 냄비 분식집
      { id: 'sack',   st: 2, name: '배낭',     stat: 'raw', add: 12, c: 0.8, grow: 1.7, max: 4 },
      { id: 'tray2',  st: 2, name: '층층 쟁반', stat: 'carry', add: 11, c: 1, grow: 1.75, max: 4 },
      { id: 'burner', st: 2, name: '화구',     stat: 'slots', add: 2, c: 1.8, grow: 1.9, crew: 1.25, max: 2 },
      { id: 'skate',  st: 2, name: '새 운동화', stat: 'speed', mul: 1.28, c: 1.2, grow: 1.9, max: 1 },
      { id: 'pot',    st: 2, name: '큰 냄비',  stat: 'portion', add: 5, c: 1.3, grow: 1.8, max: 3, late: { n: 3, mul: 2.6, c: 0.5, grow: 2.6 } },
      { id: 'fire',   st: 2, name: '센 불',    stat: 'cookT', mul: 0.7, c: 1.4, grow: 1.9, max: 4 },
      { id: 'ladle',  st: 2, name: '국자',     stat: 'stir', mul: 1.7, c: 1.1, grow: 1.9, max: 2 },
      { id: 'helper', st: 2, name: '알바 한 쌍',   stat: 'wOut', also: ['wIn'], add: 1, c: 3, grow: 1.7, max: 3 },
      { id: 'cheese', st: 2, name: '치즈',     price: 1, c: 1.6, grow: 2, max: 2 },
      // 3 가마솥
      { id: 'cart',   st: 3, name: '수레',     stat: 'raw', mul: 1.2, c: 0.5, grow: 1.8, max: 3 },
      { id: 'rack',   st: 3, name: '배식 수레', stat: 'carry', mul: 1.2, c: 0.8, grow: 1.8, max: 3 },
      { id: 'crewIn', st: 3, name: '가져오는 알바', stat: 'wIn', add: 1, c: 0.6, grow: 1.7, max: 3 },
      { id: 'crewOut', st: 3, name: '서빙 알바', stat: 'wOut', add: 2, c: 1.1, grow: 1.7, max: 3 },
      { id: 'kama',   st: 3, name: '솥 두 개 더', stat: 'slots', add: 2, c: 1.3, grow: 2, crew: 1.35, max: 1 },
      { id: 'wood',   st: 3, name: '장작',     stat: 'cookT', mul: 0.7, c: 0.7, grow: 1.9, max: 4 },
      { id: 'deep',   st: 3, name: '깊은 솥',  stat: 'portion', mul: 1.25, c: 1.2, grow: 1.9, max: 3, late: { n: 3, mul: 1.8, c: 2.2, grow: 2.6 } },
      { id: 'oar',    st: 3, name: '큰 주걱',  stat: 'stir', mul: 1.7, c: 0.9, grow: 1.9, max: 2 },
      { id: 'cake',   st: 3, name: '떡',       price: 1, c: 1.1, grow: 2, max: 2 },
      // 4 라면 레미콘
      { id: 'scoop',  st: 4, name: '큰 삽',    stat: 'grab', mul: 0.6, c: 0.3, grow: 1.8, max: 3 },
      { id: 'engine', st: 4, name: '엔진',     stat: 'truck', mul: 1.25, c: 0.35, grow: 2, max: 4 },
      { id: 'drum',   st: 4, name: '큰 통',    stat: 'carry', mul: 1.17, c: 0.42, grow: 1.58, max: 8 },
      { id: 'spin',   st: 4, name: '빠른 통',  stat: 'cookT', mul: 0.75, c: 0.6, grow: 1.85, max: 3 },
      { id: 'gear',   st: 4, name: '회전 톱니', stat: 'stir', mul: 1.8, c: 0.5, grow: 1.9, max: 2 },
      { id: 'hose',   st: 4, name: '넓은 배출구', stat: 'pour', mul: 0.5, c: 0.25, grow: 1.8, max: 2 },
      { id: 'mate',   st: 4, name: '동료 트럭', stat: 'mates', add: 1, c: 1.8, grow: 2, max: 2 },
      { id: 'drone',  st: 4, on: 3, name: '배달 드론', stat: 'autoIn', also: ['autoOut'], add: 110, c: 1.6, grow: 1.9, max: 2 },
      { id: 'kimchi', st: 4, name: '김치',     price: 2, c: 1.2, grow: 2, max: 2 },
      // 5 라면 공장
      // 공장: 무엇을 사도 1초에 만드는 양이 바로 는다(기어만 돌릴 때 듣는다)
      { id: 'lineIn', st: 5, name: '빠른 벨트', stat: 'portion', also: ['autoIn', 'autoOut'], mul: 1.1, c: 0.6, grow: 2, max: 5 },
      { id: 'digger', st: 5, name: '굴착기',   stat: 'portion', also: ['autoIn', 'autoOut'], mul: 1.15, c: 1.6, grow: 2, max: 3 },
      { id: 'pool',   st: 5, name: '생산 라인', stat: 'slots', add: 1, c: 1.5, grow: 2.6, max: 3 },
      { id: 'lake',   st: 5, name: '조리기 추가', stat: 'portion', also: ['autoIn', 'autoOut'], mul: 1.1, c: 0.8, grow: 2, max: 5 },
      { id: 'lava',   st: 5, name: '화산 불',  stat: 'cookT', mul: 0.87, c: 1.4, grow: 2.2, max: 3 },
      { id: 'cog',    st: 5, name: '큰 기어',  stat: 'crank', add: 0.5, c: 0.7, grow: 2.9, max: 3 },
      { id: 'cannon', st: 5, name: '라면 대포', stat: 'portion', also: ['autoIn', 'autoOut'], mul: 1.8, c: 1.2, grow: 1, max: 1 } // 공장을 연 뒤 바로 살 수 있다. 전에는 잔치에서만이라 쓸 틈이 없었다
    ],
    // 바라보면 뜨는 설명 한 줄
    desc: { '#1': '집 앞에서 라면을 끓여 팔아요', '#2': '큰 냄비로 한 번에 스무 개 넘게 끓여요', '#3': '오백 개도 한꺼번에 끓이는 커다란 솥이에요', '#4': '산 앞에서 퍼 담고 달리면서 끓이는 차예요', '#5': '봉지가 들어가면 끓어서 그릇에 담겨 계속 나와요',
      hands: '봉지를 한 번에 더 많이 들어요', tray: '완성된 라면을 한 번에 더 많이 들어요', cup: '냄비가 하나 더 생겨요', shoes: '더 빨리 걸어요', big1: '한 냄비에 더 많이 끓여요', kettle: '불이 세져서 라면이 빨리 끓어요', chop: '저을 때마다 더 빨리 끓어요', onion: '파를 송송 올려 더 비싸게 팔아요', egg: '계란을 올려 더 비싸게 팔아요',
      sack: '봉지를 한 번에 더 많이 들어요', tray2: '완성된 라면을 한 번에 더 많이 들어요', burner: '냄비가 두 개 더 생겨요. 알바도 그만큼 더 날라요', skate: '더 빨리 걸어요', pot: '한 냄비에 더 많이 끓여요. 레미콘을 열면 세 번 더 키울 수 있고, 알바도 그만큼 더 날라요', fire: '불이 세져서 라면이 빨리 끓어요', ladle: '저을 때마다 더 빨리 끓어요', helper: '두 명이 와요. 주황 옷은 산에서 봉지를 가져와 상자에 쌓고, 파란 옷은 끓여서 손님께 날라요.', cheese: '치즈를 올려 더 비싸게 팔아요. 한 번 더 사면 듬뿍 올려요',
      cart: '봉지를 더 많이 실어요. 알바도 더 많이 들어요', rack: '라면을 더 많이 실어요. 알바도 더 많이 들어요', crewIn: '주황 옷 알바가 산에서 봉지를 가져와 상자에 쌓아요', crewOut: '파란 옷 알바가 솥에 봉지를 넣고, 젓고, 손님께 날라요', kama: '가마솥이 두 개 더 생겨요. 알바도 그만큼 더 날라요', wood: '불이 세져서 라면이 빨리 끓어요', deep: '한 솥에 더 많이 끓여요. 레미콘을 열면 세 번 더 키울 수 있고, 알바도 그만큼 더 날라요', oar: '저을 때마다 더 빨리 끓어요', cake: '떡을 넣어 더 비싸게 팔아요. 한 번 더 사면 듬뿍 넣어요',
      scoop: '산에서 한 번에 더 많이 퍼 담아요', engine: '레미콘이 더 빨리 달려요', drum: '레미콘 통이 커져서 더 많이 담겨요', spin: '통 속 라면이 빨리 끓어요', gear: '통을 돌릴 때마다 더 빨리 끓어요', hose: '판매대에 더 빨리 쏟아요', mate: '스스로 오가는 트럭이 한 대 늘어요', drone: '가마솥에 봉지를 넣고 라면도 날라요', kimchi: '김치를 올려 더 비싸게 팔아요. 한 번 더 사면 듬뿍 올려요',
      lineIn: '모든 벨트가 더 빨리 돌아요', digger: '커다란 굴착기가 라면 산을 퍼서 벨트에 올려요', cog: '손으로 돌리는 기어가 커져서 공장이 더 빨리 돌아요', pool: '공장에 생산 라인이 한 줄 더 생겨요', lake: '모든 라인에 조리기가 한 대씩 더 붙어요', lava: '화산 불로 조리기가 빨리 끓어요', cannon: '라면을 대포로 쏘아 보내요' },
    // 예전 저장(한 그릇 1000원 판)에서 없어진 물건 값(지금 돈)
    gone: { sign1: 5, sign2: 29, bag: 53, sign3: 490, team: 980, horn: 7300, window: 29000, tv: 310000 }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
