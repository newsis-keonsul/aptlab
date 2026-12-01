/* 서울 달동네, 사라지는 풍경과 남겨진 사람들 — v5 (짧고 인터랙티브하게)
   구성: 표지 영상 · 01 비교(슬라이더) · 02 네 마을 카드뉴스 · 03 사진 지도(뷰어+촬영 위치) · 04 형성 배경(이주 경로·집 한 채) · 05 정비 단계 · 06 사람들
   내용 수정은 아래 데이터(VILLAGES, ORIGINS, ROUTES, PERIODS, MEDIA, EXPLORE, HOTSPOTS, STAGES, STATUS, TIMELINE, FACTORS, COMPARES)에서 합니다.
   현황 기준일 2026.11.18. <mark class="verify">는 사실 확인이 필요한 부분입니다. */
(function () {
  'use strict';
  var V = function (t) { return '<mark class="verify">' + t + '</mark>'; };
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= 데이터 ================= */
  var VILLAGES = {
    baeksa: { name: '백사마을', lat: 37.6443, lon: 127.0833, label: 'right', origin: '1967년 청계천·영등포·용산 등 도심 개발로 집이 철거된 주민들이 불암산 자락에 자리 잡으며 형성' },
    sanggye: { name: '희망촌', lat: 37.6715, lon: 127.0857, label: 'left', origin: '1960년대 도심 정비로 생긴 철거민들이 모여 형성. 청량리·왕십리 판자촌에서 옮겨 왔다는 기록과 청계천·마포에서 왔다는 기록이 함께 있다' },
    jeongneung: { name: '정릉골', lat: 37.6162, lon: 127.0031, label: 'right', origin: '1960~70년대 청계천·북아현동 일대 판자촌 철거로 옮겨 온 사람들이 모여 형성' },
    guryong: { name: '구룡마을', lat: 37.4769, lon: 127.0652, label: 'right', origin: '1980년대 강남 개발 과정에서 철거민 등이 구룡산 아래에 모여 형성한 무허가 주거지' },
  };
  var ORDER = ['baeksa', 'sanggye', 'jeongneung', 'guryong'];

  var ORIGINS = {
    cheonggye: { name: '청계천', lon: 126.990, lat: 37.5690, label: 'below' },
    yeongdeungpo: { name: '영등포', lon: 126.905, lat: 37.5170, label: 'below' },
    yongsan: { name: '용산', lon: 126.972, lat: 37.5390, label: 'right' },
    gaepo: { name: '강남 개발지', lon: 127.048, lat: 37.4920, label: 'left' }
  };
  var ROUTES = [
    { from: 'cheonggye', to: 'baeksa', p: ['1960'] }, { from: 'yeongdeungpo', to: 'baeksa', p: ['1960'] }, { from: 'yongsan', to: 'baeksa', p: ['1960'] },
    { from: 'cheonggye', to: 'jeongneung', p: ['1960', '1970'] },
    // 희망촌 경로(기록이 엇갈려 점선으로 그리던 것)는 지도에서 뺐다
    { from: 'gaepo', to: 'guryong', p: ['1988'] }
  ];
  var PERIODS = [
    { id: 'all', label: '전체', sub: '네 마을', villages: ORDER, routes: 'all', cap: '취재한 네 마을은 모두 도심 개발과 철거, 이주의 역사 속에서 형성됐다. 실선은 여러 기록에서, 점선은 일부 기록에만 나오는 경로다.' },
    { id: '1960', label: '1960년대', sub: '도심 개발', villages: ['baeksa', 'sanggye', 'jeongneung'], cap: '청계천·영등포·용산·청량리·왕십리 일대 판자촌이 철거되던 시기다. 이곳 주민들이 불암산과 북한산 자락으로 옮겨 가 마을을 이뤘다. 백사마을은 1967년 철거민 거주지로 조성됐다.' },
    { id: '1970', label: '1970년대', sub: '이주정착촌', villages: ['jeongneung', 'sanggye'], cap: '정릉골은 1960~70년대 청계천·북아현동 일대 판자촌 철거로 옮겨 온 사람들이 모여 형성됐다. 상계1구역도 철거민 이주정착촌으로, 정착 시기는 1960년대 말과 1970년대로 자료마다 다르다.' },
    { id: '1988', label: '1980년대', sub: '강남 개발', villages: ['guryong'], cap: '구룡마을은 1980년대 강남 개발 과정에서 철거민 등이 구룡산 아래에 모여 형성한 무허가 주거지다.' },
    { id: '2000', label: '2000년대', sub: '뉴타운', villages: ['sanggye'], routes: [], cap: '2005년 상계뉴타운이 출범하며 희망촌과 상계3구역도 함께 개발이 추진됐다. 2014년 뉴타운에서 해제됐고, 상계3구역은 2021년부터 공공재개발로 다시 추진됐다. 희망촌과의 연계 개발은 무산됐다.' },
    { id: 'now', label: '지금', sub: '다시 재개발', villages: ORDER, routes: [], cap: '철거와 이주 속에서 생겨난 마을들이 지금은 저마다 다른 길을 가고 있다. 재개발이 끝난 곳도, 사업이 정해지지 않은 채 생활이 이어지는 곳도 있다.' }
  ];
  var MOUNTS = [
    { name: '불암산', lon: 127.097, lat: 37.661, label: 'right' }, { name: '북한산', lon: 126.985, lat: 37.645, label: 'left' },
    { name: '구룡산', lon: 127.062, lat: 37.462, label: 'left' }
  ];
  var RIVER = [[126.86,37.575],[126.88,37.565],[126.90,37.545],[126.93,37.530],[126.96,37.522],[126.99,37.515],[127.02,37.517],[127.05,37.525],[127.08,37.527],[127.10,37.532],[127.12,37.542],[127.14,37.552]];

  // 사진·영상 묶음 (v: 영상). 사람이 사는 집을 특정할 수 있는 번지·연락처는 가리거나 뺐습니다.
  var MEDIA = {
    baeksa: [
      { f: 'baeksa-hero.jpg', c: '집들이 있던 불암산 자락은 흙과 방진막만 남았다.', a: '철거가 끝나 흙이 드러난 백사마을 부지와 공사 가설 건물' },
      { f: 'baeksa-0541.jpg', c: '공사 가림막: “2030년까지 사업이 완료됩니다.” 입주는 2030년으로 예상된다.', a: '불암산과 교회 첨탑을 배경으로 선 녹색 공사 가림막' },
      { f: 'baeksa-0499.jpg', c: '마을 입구의 주민대표회의 현수막. “104마을”이 “명품주거아파트로 재탄생”한다는 내용이다.', a: '104마을 재탄생 현수막' },
      { f: 'baeksa-0549.jpg', c: '중계본동 주택재개발 정비사업 4번 출입문.', a: '공사장 출입문 너머 민둥한 언덕' },
      { f: 'baeksa-0555.jpg', c: '굴착기가 옛 마을 터를 고르고 있다.', a: '흙이 드러난 부지에서 작업 중인 굴착기' },
      { f: 'baeksa-0514.jpg', c: '교회 첨탑 너머로 나무가 사라진 언덕.', a: '교회 첨탑 뒤 흙빛 언덕' },
      { f: 'baeksa-0506.jpg', c: '마을로 오르던 길은 공사장 진입로가 됐다.', a: '녹색 가림막이 늘어선 진입로' }
    ],
    jeongneung: [
      { f: 'jeongneung-0665.jpg', c: '북한산 자락 소나무 아래 낮은 지붕들. 주민 대부분이 이주했지만 집은 남아 있다.', a: '소나무 아래 낮은 지붕의 집들' },
      { f: 'jeongneung-hill.jpg', c: '언덕을 따라 기와와 슬레이트 지붕의 집들이 이어진다.', a: '언덕을 따라 붉은 기와지붕과 슬레이트 지붕 집들이 이어진 정릉골' },
      { f: 'jeongneung-0656.jpg', c: '마을 바로 뒤로 고층 아파트가 맞닿아 있다.', a: '단층 주택 골목 뒤로 솟은 고층 아파트' },
      { f: 'jeongneung-0668.jpg', c: '비탈을 따라 이어지는 골목.', a: '비탈길 양옆 낮은 집들' },
      { f: 'jeongneung-0711.jpg', c: '주민들이 오르내리던 계단.', a: '은행잎이 떨어진 좁은 계단' },
      { f: 'jeongneung-0640.jpg', c: '정비사업조합이 내건 ‘철거예정구역’ 현수막.', a: '철거예정구역 현수막' }
    ],
    sanggye1: [
      { f: 'sanggye1-0733.jpg', c: '분홍·연두로 칠한 집들이 이어진 비탈길.', a: '색을 칠한 집들이 이어진 비탈 골목' },
      { f: 'sanggye1-0745.jpg', c: '집과 집 사이로 난 돌계단.', a: '흰 벽 사이 좁은 돌계단' },
      { f: 'sanggye1-0737.jpg', c: '빈터를 검은 망으로 덮어 두었다.', a: '검은 망으로 덮인 빈터' },
      { f: 'sanggye1-0755.jpg', c: '골목 끝으로 보이는 아파트 단지.', a: '골목 끝에 보이는 아파트' }
    ],
    huimang: [
      { f: 'huimang-0784.jpg', c: '언덕에서 내려다본 희망촌. 방수포와 폐타이어, 태양광 패널이 지붕을 덮고 있다.', a: '방수포와 타이어가 얹힌 희망촌 지붕들' },
      { f: 'huimang-0779.jpg', c: '희망촌 골목. 지금도 사람들이 사는 동네다.', a: '흰 벽 집들 사이 골목' },
      { f: 'huimang-0776.jpg', c: '성암사 옆 계단길. 간판 연락처는 가렸다.', a: '그림이 그려진 흰 담을 따라 이어지는 계단길' },
      { f: 'huimang-0782.jpg', c: '“이곳 희망촌은 서울시 ‘골목길 가꾸기’ 사업으로 … 조성한 주민참여 시민녹화지역입니다.”', a: '골목길 가꾸기 사업 안내판' },
      { f: 'huimang-0783.jpg', c: '희망촌의 지붕들.', a: '파란 방수포와 태양광 패널이 덮인 지붕들' }
    ],
    guryong: [
      { f: 'guryong-24.jpg', c: '구룡산 아래 자리 잡은 마을.', a: '구룡산 아래 낮은 집들' },
      { f: 'guryong-door.jpg', c: '판자와 골함석으로 짓고 고쳐 온 집. 문 옆에 소화기함이 걸려 있다.', a: '판자와 골함석, 천막으로 지붕과 벽을 덧댄 구룡마을의 집' },
      { f: 'guryong-jars.jpg', c: '숲 가장자리의 집. 지붕을 방수포로 덮고 집 앞에 장독을 놓았다.', a: '방수포를 덮은 지붕과 장독이 놓인 구룡마을의 집' },
      { f: 'guryong-21.jpg', c: '천막과 판자로 지은 집들이 길을 따라 늘어서 있다. 벽에 적힌 번호는 가렸다.', a: '천막 지붕 집들이 이어진 길' },
      { f: 'guryong-path.jpg', c: '길가에 쌓인 연탄재.', a: '흙길 옆 연탄재와 판잣집' },
      { f: 'guryong-yeontan.jpg', c: '숲 가장자리에 모아 둔 연탄재.', a: '수북이 쌓인 연탄재' },
      { f: 'guryong-55.jpg', c: '마을 골목 너머로 보이는 고층 아파트.', a: '판잣집 골목 뒤 아파트 단지' },
      { f: 'guryong-13.jpg', c: '‘도시개발구역 공작물 설치시 처벌규정 안내’.', a: '판잣집 벽의 처벌규정 안내문' },
      { f: 'guryong-46.jpg', c: '불에 탄 터 너머의 아파트. 마을에서는 올해 1월 16일, 10월 27일, 11월 11일 불이 났다.', a: '불탄 빈터 뒤 고층 아파트' }
    ]
  };

  // 마을 탐험 (stage: 단계 축 번호, media: MEDIA 키, zones: 희망촌처럼 이웃 구역을 함께 볼 때)
  var EXPLORE = {
    baeksa: { name: '백사마을', stage: 4, stageName: '철거 완료', where: '노원구 중계본동 · 2026.11', media: 'baeksa',
      lead: '불암산 자락의 집들은 모두 헐렸고, 그 자리는 흙이 드러난 공사장이 됐다. 주민대표회의는 마을 입구에 새 아파트를 알리는 현수막을 내걸었다.',
      facts: [['형성', '1967년 · 청계천·영등포·용산 등의 철거민'], ['지금', '이주·철거 완료(2025년 여름 시작, 연말 마무리) · 토목공사 중'], ['계획', '3,178가구 아파트 · 2030년 입주 예상'], ['경과', '2009 정비구역 지정 → 2016 LH 철수(사업성 악화) → 2017 SH 인계']],
      src: '현장 2026.11 · 사업 현황 2026.11' },
    jeongneung: { name: '정릉골', stage: 3, stageName: '철거 대기', where: '성북구 정릉동 · 2026.11', media: 'jeongneung',
      lead: '주민 대부분이 이주했지만 집은 아직 남아 있다. 철거를 기다리는 마을이다.',
      facts: [['규모', '약 20만㎡ · 1,411세대 주택재개발(조합)'], ['지금', '대부분 이주 완료(2026.9 기준) · 철거신고 전 · ‘철거예정구역’ 현수막(2026.11 현장)'], ['경과', '2012 정비구역 지정 → 2017 조합설립인가 → 2021 사업시행인가 → 2024 관리처분인가·이주 시작 → 2026.9 학군단 부지 이주 합의']],
      src: '현장 2026.11 · 이주 현황 2026.9 · 사업 단계 2026.11.30' },
    sanggye: { name: '희망촌', stage: 1, stageName: '거주 중', where: '노원구 상계동 · 2026.11',
      lead: '지금도 사람들이 사는 마을이다. 지붕마다 방수포와 타이어, 태양광 패널을 얹어 손보며 살고 있다.',
      facts: [['구역', '상계4-1구역(희망촌)'], ['사업', '주거환경개선사업 추진이 건의된 상태(2024.8 노원구 → 서울시) · 확정된 정비사업 없음'], ['지명', '당고개역은 불암산역으로 이름이 바뀌었다']],
      src: '현장 2026.11 · 상계1구역 사업 단계 2026.11.30',
      zones: [
        { id: 'zh', t: '희망촌', s: 1, media: 'huimang', text: '상계3구역 공공재개발에서 빠진 채 남았다. 노원구가 2024년 8월 서울시에 ‘상계4-1구역(희망촌) 주거환경개선사업’ 추진을 위한 행정지원을 건의한 상태로, 정비사업이 확정된 것은 아니다.' },
        { id: 'z1', t: '길 건너 상계1구역', s: 2, media: 'sanggye1', text: '이주 진행 중. 상계1재정비촉진구역 주택재개발정비사업으로 2013년 조합설립인가, 2020년 사업시행인가, 2025년 12월 관리처분인가를 받았다. 철거신고는 아직이다.' }
      ] },
    guryong: { name: '구룡마을', stage: 2, stageName: '이주 중', where: '강남구 개포동 · 2026.11 · 사진 이소현 인턴기자', media: 'guryong',
      lead: '주민들이 판자와 패널, 천막으로 짓고 고쳐 온 집들이 남아 있다. 지금도 판자촌이라 부를 수 있는 곳으로, 이주가 진행 중이다.',
      facts: [['형성', '1980년대 · 강남 개발 과정의 철거민 등'], ['지금', '이주 진행 중 · 기존 거주 1,107세대 중 87세대 미이주(SH 자료) · 1월 16일·10월 27일·11월 11일 화재'], ['계획', '2016 도시개발구역 지정 · SH 시행 · 3,739세대(임대 2,798·분양 941) · M·B2 블록(2,120세대) 2027 착공·2031 준공 목표']],
      src: '현장 2026.11 · 이주 현황 2026.11' }
  };
  // 남은 곳 → 비워지는 곳 → 사라진 곳 순서. 철거가 끝난 백사마을을 마지막에 둡니다.
  var EX_ORDER = ['sanggye', 'guryong', 'jeongneung', 'baeksa'];

  // 집 한 채 해부도 (정릉골, x·y는 사진 위 %)
  // 집 한 채 (x·y는 사진 위 %, part: 부위, mat: 재료 — 사진으로 확인한 것만)
  var HOTSPOTS = [
    { x: 36, y: 9, t: '용마루 끝의 기와', part: '지붕 꼭대기', mat: '기와', what: '지붕 맨 위 용마루 끝에 기와 장식이 남아 있다. 아래쪽 지붕과 재료가 다르다.' },
    { x: 52, y: 19, t: '방수포와 타이어', part: '지붕 위', mat: '방수포·폐타이어', what: '지붕 위에 파란 방수포를 덮고 폐타이어를 얹어 눌러 놓았다.' },
    { x: 22, y: 29, t: '골함석 지붕', part: '앞쪽 지붕', mat: '골함석', what: '앞쪽 지붕은 골이 진 금속판으로 덮었다. 처마가 벽 밖으로 길게 나와 있다.' },
    { x: 46, y: 41, t: '천막 차양', part: '벽 윗부분', mat: '천막', what: '벽 윗부분을 따라 회색 천막을 둘러 달았다.' },
    { x: 61, y: 51, t: '창살 단 창', part: '창', mat: '쇠창살', what: '작은 창에 쇠창살을 달았다. 창 안쪽에 조합 경고문이 붙어 있다.' },
    { x: 11, y: 72, t: '덧칠한 벽', part: '벽', mat: '페인트 여러 겹', what: '벽은 회색 페인트로 칠했다. 벗겨진 자리로 아래의 다른 색 층이 드러난다.' },
    { x: 31, y: 72, t: '파란 X', part: '벽', mat: '스프레이 표식', what: '벽에 파란 X가 칠해져 있다. 문에는 조합이 붙인 ‘경고문’이 있다.' }
  ];

  // 남아 있는 곳(1) → 사라진 곳(4). 02 마을 탭 순서와 같다.
  var STAGES = [
    { s: 1, name: '거주 중', chips: [{ v: 'sanggye', z: 'zh', t: '희망촌', d: '상계3구역에서 제외' }] },
    { s: 2, name: '이주 중', chips: [{ v: 'guryong', t: '구룡마을', d: '이주 진행 중' }, { v: 'sanggye', z: 'z1', t: '상계1구역', d: '이주 진행 중' }] },
    { s: 3, name: '철거 대기', chips: [{ v: 'jeongneung', t: '정릉골', d: '대부분 이주·철거 예정' }] },
    { s: 4, name: '철거 완료', chips: [{ v: 'baeksa', t: '백사마을', d: '2025년 말 철거 완료' }] }
  ];

  // 마을별 현재 상태: 주민 이주 · 건물 철거 · 정비사업은 서로 다른 기준이다. '출처 확인 필요'는 근거를 찾지 못한 칸.
  var STATUS = [
    { v: 'sanggye', z: 'zh', t: '희망촌', s: 1, move: '주민이 살고 있다', demo: '철거 없음', biz: '주거환경개선사업 추진 건의 상태(2024.8) · 확정된 사업 없음', date: '2026.11 현장' },
    { v: 'sanggye', z: 'z1', t: '상계1구역', s: 2, move: '이주 진행 중', demo: '철거신고 전', biz: '조합 주택재개발 · 2025.12 관리처분인가', date: '2026.11 현장 · 2026.11.30 조회' },
    { v: 'guryong', t: '구룡마을', s: 2, move: '1,107세대 중 87세대 미이주', demo: '빈집 폐쇄 · 화재로 무너진 집 남음', biz: 'SH 도시개발사업 · 2027 착공 목표(M·B2 블록)', date: '2026.11 현장' },
    { v: 'jeongneung', t: '정릉골', s: 3, move: '대부분 이주 완료', demo: '철거신고 전 · 철거 예정(현장 현수막)', biz: '조합 주택재개발 · 2024.1 관리처분인가', date: '2026.9 기준 · 2026.11 현장' },
    { v: 'baeksa', t: '백사마을', s: 4, move: '이주 완료', demo: '철거 완료(2025년 말)', biz: 'SH 재개발 · 토목공사 중 · 2030 입주 예상', date: '2026.11 현장' }
  ];

  // 마을별 정비사업의 주요 시점과 현재 계획. f: 1 확정된 사실, 0 계획·목표, minor: 정비사업 착수가 아닌 일(건의 등)
  var TIMELINE = [
    { name: '백사마을', sub: '3,178가구 · SH 시행', src: '뉴시스 2026.11.24', ev: [
      { y: 2009, k: '구역 지정', t: '2009 정비구역 지정', d: '재개발 정비구역으로 지정됐다.', f: 1 },
      { y: 2017, k: '시행자 변경', t: '2017 LH→SH 인계', d: '사업시행자였던 LH가 2016년 사업성 악화를 이유로 손을 뗐고, 이듬해 SH가 시행을 넘겨받았다.', f: 1 },
      { y: 2025.9, k: '이주·철거', t: '2025 이주·철거 완료', d: '2025년 여름 시작된 철거가 연말 마무리됐다. 지금은 토목공사가 진행 중이다.', f: 1 },
      { y: 2030, k: '입주', t: '2030 입주 예상', d: '지하 4층~지상 35층, 26개 동, 3,178가구 규모로 지어질 예정이다.', f: 0 } ] },
    { name: '구룡마을', sub: '3,739세대 · SH 시행', src: '뉴시스 2026.11.22', ev: [
      { y: 2016, k: '구역 지정', t: '2016 도시개발구역 지정', d: '도시개발구역으로 지정된 뒤 SH가 사업을 추진하고 있다.', f: 1 },
      { y: 2026.85, k: '이주', t: '이주 진행 중 · 87세대 남음', d: 'SH에 따르면 기존 거주 1,107세대 가운데 87세대가 아직 이주하지 않았다(2026.11).', f: 1, pos: 'below right' },
      { y: 2027.95, k: '착공', t: '2027 착공 목표*', d: 'M·B2 블록(2,120세대) 기준 착공 목표다.', f: 0, pos: 'above' },
      { y: 2031, k: '준공', t: '2031 준공 목표*', d: '같은 블록 기준 준공 목표다. 전체 계획은 3,739세대(임대 2,798·분양 941)다.', f: 0, pos: 'below right' } ] },
    { name: '정릉골', sub: '1,411세대 · 조합 시행', src: '서울시 정비사업 정보몽땅 · 뉴시스 2026.9.18', ev: [
      { y: 2012.6, k: '구역 지정', t: '2012 정비구역 지정', d: '정비구역 지정 고시(2012.8).', f: 1, pos: 'above' },
      { y: 2017.4, k: '조합 인가', t: '2017 조합설립인가', d: '조합설립인가(2017.6).', f: 1, pos: 'above' },
      { y: 2022, k: '사업시행인가', t: '2021 사업시행인가', d: '사업시행인가(2021.12).', f: 1, pos: 'above' },
      { y: 2024.06, k: '관리처분인가·이주', t: '2024 관리처분인가 · 이주 시작', d: '관리처분인가(2024.1) 뒤 이주가 시작돼, 2026년 9월 기준 대부분 끝났다.', f: 1, pos: 'below right' },
      { y: null, k: '철거', t: '철거신고 전 · 일정 미정', d: '철거신고 전이다. 현장에는 ‘철거예정구역’ 현수막이 걸려 있다(2026.11 현장).', f: 0 } ] },
    { name: '상계1구역', sub: '조합 시행', src: '서울시 정비사업 정보몽땅', ev: [
      { y: 2005.95, k: '구역 지정', t: '2005 정비구역 지정', d: '정비구역 지정(2005.12).', f: 1 },
      { y: 2013.65, k: '조합 인가', t: '2013 조합설립인가', d: '조합설립인가(2013.8).', f: 1 },
      { y: 2020.8, k: '사업시행인가', t: '2020 사업시행인가', d: '사업시행인가(2020.10).', f: 1 },
      { y: 2025.97, k: '관리처분인가', t: '2025 관리처분인가 · 이주 중', d: '관리처분인가(2025.12). 이주가 진행 중이고 철거신고는 아직이다.', f: 1, pos: 'below right' } ] },
    { name: '희망촌', sub: '상계4-1구역 · 사업 미확정', src: '뉴시스 2024.8.18', ev: [
      { y: 2024.6, k: '건의', t: '2024 노원구, 서울시에 행정지원 건의', d: '노원구가 서울시에 주거환경개선사업 추진을 위한 행정지원을 건의했다. 정비사업이 확정된 것은 아니다.', f: 1, minor: true },
      { y: null, k: '', t: '확정된 정비사업 없음', d: '상계3구역 공공재개발에서 빠졌고, 아직 정해진 정비사업 일정은 없다.', f: 0, none: true } ] }
  ];
  var Y0 = 2004, Y1 = 2034, NOW = 2026.9;

  var FACTORS = [
    { t: '사업 방식', ic: '<svg viewBox="0 0 48 48"><path d="M10 42V8h4l18 6v4M14 8l8 34M10 14h30M34 14v10"/><path d="M31 24h6v6h-6z"/><path d="M6 42h36"/></svg>', q: '누가, 어떤 방식으로 개발하나', a: '구룡마을은 SH가 시행하는 도시개발사업, 정릉골과 상계2구역은 조합이 시행하는 재개발, 상계3구역은 LH가 참여하는 공공재개발이다. 희망촌은 상계3구역 공공재개발에서 빠진 채 주거환경개선사업 추진이 건의된 상태다.', v: ['guryong', 'jeongneung', 'sanggye'] },
    { t: '집의 권리', ic: '<svg viewBox="0 0 48 48"><path d="M6 22 24 8l18 14"/><path d="M11 19v21h26V19"/><path d="m18 30 4 4 8-9"/></svg>', q: '사는 집으로 인정받는가', a: '무허가 주거지에서는 실제 거주를 인정받는지가 보상을 가른다. 구룡마을에서는 SH의 비주거 판단과 이주비 지급을 두고 갈등이 이어지고 있다.', v: ['guryong'] },
    { t: '규제', ic: '<svg viewBox="0 0 48 48"><path d="M4 40 18 18l8 10 6-8 12 20z"/><path d="M4 11h40" stroke-dasharray="4 3"/><path d="M38 6v10M35 9l3-3 3 3"/></svg>', q: '무엇을 지을 수 있는 땅인가', a: '산자락 마을은 고도제한과 구릉지 지형이 사업을 묶는다. 노원구는 공원·녹지 확보 기준 완화 등을 국토교통부에 건의했다.', v: ['sanggye', 'baeksa'] },
    { t: '사업성', ic: '<svg viewBox="0 0 48 48"><ellipse cx="18" cy="34" rx="10" ry="4"/><path d="M8 34v-6c0 2.2 4.5 4 10 4s10-1.8 10-4v6"/><path d="M8 28v-6c0 2.2 4.5 4 10 4s10-1.8 10-4v6"/><ellipse cx="18" cy="22" rx="10" ry="4"/><path d="M32 20l6-8 4 4"/><path d="M34 12h4v4"/></svg>', q: '지어서 남는가', a: '백사마을은 2009년 정비구역으로 지정됐지만 2016년 사업성 악화로 LH가 손을 뗐고, 2017년 SH가 사업을 넘겨받았다.', v: ['baeksa'] }
  ];

  var COMPARES = [
    { tab: '빈집 ↔ 공사장', bv: 'jeongneung', av: 'baeksa', before: { f: 'jeongneung-hill.jpg', label: '정릉골 · 2026.11', alt: '언덕을 따라 붉은 기와지붕과 슬레이트 지붕 집들이 남아 있는 정릉골. 앞쪽으로 전신주와 녹슨 컨테이너가 보인다' },
      after: 'baeksa-0522.jpg', afterLabel: '백사마을 · 2026.11', afterAlt: '흙이 드러난 백사마을 부지',
      cap: '왼쪽 정릉골(3단계 · 철거 대기)은 주민 대부분이 이주했지만 집은 남아 있다. 오른쪽 백사마을(4단계 · 철거 완료)은 2025년 말 철거가 끝나 흙이 드러났다.' },
    { tab: '마을 길 ↔ 공사장 길', bv: 'jeongneung', av: 'baeksa', before: { f: 'jeongneung-0668.jpg', label: '정릉골 골목 · 2026.11', alt: '정릉골 비탈 골목' },
      after: 'baeksa-0506.jpg', afterLabel: '백사마을 진입로 · 2026.11', afterAlt: '가림막 사이 공사장 진입로',
      cap: '왼쪽은 집 사이로 난 정릉골(3단계 · 철거 대기)의 비탈길, 오른쪽은 마을이 헐린 뒤 가림막 사이로 난 백사마을(4단계 · 철거 완료)의 공사장 진입로다.' },
    { tab: '남은 지붕 ↔ 사라진 지붕', bv: 'sanggye', bz: 'zh', av: 'baeksa', before: { f: 'huimang-0784.jpg', label: '희망촌 · 2026.11', alt: '방수포와 타이어가 얹힌 희망촌 지붕들' },
      after: 'baeksa-0555.jpg', afterLabel: '백사마을 · 2026.11', afterAlt: '흙이 드러난 부지의 굴착기',
      cap: '왼쪽은 상계3구역 재개발에서 빠진 채 지붕마다 방수포와 타이어를 얹은 희망촌(1단계 · 거주 중), 오른쪽은 지붕이 모두 사라진 백사마을(4단계 · 철거 완료)이다.' },
    { tab: '판잣집 ↔ 빈 언덕', bv: 'guryong', av: 'baeksa', before: { f: 'guryong-door.jpg', label: '구룡마을', alt: '판자와 골함석, 천막으로 지붕과 벽을 덧댄 구룡마을의 집' },
      after: 'baeksa-0514.jpg', afterLabel: '백사마을 · 2026.11', afterAlt: '교회 첨탑 뒤 흙빛 언덕',
      cap: '왼쪽은 판자와 골함석으로 짓고 고쳐 온 구룡마을(2단계 · 이주 중)의 집, 오른쪽은 집들이 헐린 뒤 흙이 드러난 백사마을(4단계 · 철거 완료)의 언덕이다.' }
  ];

  // 02 네 마을의 현재: 카드뉴스 (사진 · 제목 · 짧은 문장 1~2개). 자세한 정보는 03 사진 지도에서.
  var CARDS = [
    { v: 'sanggye', z: 'zh', f: 'huimang-0779.jpg', s: 1, t: '희망촌', where: '노원구 상계동 · 2026.11', p: '지금도 사람들이 사는 마을이다. 상계3구역 공공재개발에서 빠졌고, 확정된 정비사업은 없다.' },
    { v: 'sanggye', z: 'z1', f: 'sanggye1-0733.jpg', s: 2, t: '상계1구역', where: '노원구 상계동 · 2026.11', p: '희망촌 길 건너편이다. 2025년 12월 관리처분인가를 받았고 이주가 진행 중이다.' },
    { v: 'guryong', f: 'guryong-21.jpg', s: 2, t: '구룡마을', where: '강남구 개포동 · 2026.11 · 사진 이소현 인턴기자', p: '판자와 패널, 천막으로 지은 집들이 남아 있다. 기존 거주 1,107세대 중 87세대가 아직 이주하지 않았다(SH 자료).' },
    { v: 'jeongneung', f: 'jeongneung-0665.jpg', s: 3, t: '정릉골', where: '성북구 정릉동 · 2026.11', p: '주민 대부분이 이주했지만 집은 아직 남아 있다. 철거를 기다리는 마을이다.' },
    { v: 'baeksa', f: 'baeksa-hero.jpg', s: 4, t: '백사마을', where: '노원구 중계본동 · 2026.11', p: '집들은 모두 헐리고 흙이 드러난 공사장이 됐다. 3,178가구 아파트는 2030년 입주 예상이다.' }
  ];

  /* ================= 공통 ================= */
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function h(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function goTo(id) { if (id === 'explore') id = 'v-' + lastV; var t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); }
  var STAGE_COLOR = { 1: 'var(--s1)', 2: 'var(--s2)', 3: 'var(--s3)', 4: 'var(--s4)', 5: 'var(--s5)', 6: 'var(--s6)' };

  /* ================= 표지 영상 ================= */
  function setupHeroVideo() {
    var v = document.getElementById('hero-video'), btn = document.getElementById('hero-toggle'); if (!v) return;
    function sync() { btn.textContent = v.paused ? '재생' : '일시정지'; btn.setAttribute('aria-pressed', String(v.paused)); }
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    btn.addEventListener('click', function () { v.dataset.user = '1'; if (v.paused) v.play(); else v.pause(); });
    if (!REDUCED && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (v.dataset.user === '1' && v.paused) return;
        if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      }, { threshold: 0.2 }).observe(v);
    }
    sync();
  }

  /* ================= 01 지도 ================= */
  var B = { west: 126.86, east: 127.14, north: 37.69, south: 37.45 }, W = 600, H = 650;
  function P(lon, lat) { return [(lon - B.west) / (B.east - B.west) * W, (B.north - lat) / (B.north - B.south) * H]; }
  var svg = document.getElementById('seoul-map'), markerEls = {}, originEls = {}, routeEls = [], periodBtns = {};
  function labelAt(p, side, gap) {
    gap = gap || 14;
    if (side === 'left') return { x: p[0] - gap, y: p[1] + 5, a: 'end' };
    if (side === 'below') return { x: p[0], y: p[1] + gap + 12, a: 'middle' };
    if (side === 'above') return { x: p[0], y: p[1] - gap, a: 'middle' };
    return { x: p[0] + gap, y: p[1] + 5, a: 'start' };
  }
  function drawMap() {
    if (!svg) return;
    el('polyline', { class: 'river', points: RIVER.map(function (c) { return P(c[0], c[1]).join(','); }).join(' ') }, svg);
    var rl = P(126.93, 37.522); el('text', { class: 'river-label', x: rl[0], y: rl[1] + 30 }, svg).textContent = '한강';
    MOUNTS.forEach(function (m) {
      var p = P(m.lon, m.lat);
      el('path', { class: 'mount', d: 'M' + (p[0] - 15) + ' ' + (p[1] + 8) + ' L' + p[0] + ' ' + (p[1] - 10) + ' L' + (p[0] + 15) + ' ' + (p[1] + 8) + ' Z' }, svg);
      var L = labelAt(p, m.label, 18);
      el('text', { class: 'mount-label', x: L.x, y: m.label === 'above' ? p[1] - 14 : L.y, 'text-anchor': L.a }, svg).textContent = m.name;
    });
    ROUTES.forEach(function (r) {
      var a = P(VILLAGES[r.to].lon, VILLAGES[r.to].lat), b = P(ORIGINS[r.from].lon, ORIGINS[r.from].lat);
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
      // 옛 판자촌(b)에서 마을(a)로 그린다.
      var cx = mx - dy * 0.22, cy = my + dx * 0.22;
      routeEls.push({ r: r, el: el('path', { class: 'route' + (r.dashed ? ' dashed' : ''), d: 'M' + b[0] + ' ' + b[1] + ' Q' + cx + ' ' + cy + ' ' + a[0] + ' ' + a[1] }, svg) });
    });
    Object.keys(ORIGINS).forEach(function (k) {
      var o = ORIGINS[k], p = P(o.lon, o.lat), g = el('g', { class: 'origin' }, svg);
      el('rect', { x: p[0] - 5, y: p[1] - 5, width: 10, height: 10 }, g);
      var L = labelAt(p, o.label, 10); el('text', { x: L.x, y: L.y, 'text-anchor': L.a }, g).textContent = o.name;
      originEls[k] = g;
    });
    ORDER.forEach(function (id) {
      var v = VILLAGES[id], p = P(v.lon, v.lat);
      var g = el('g', { class: 'marker' + (v.plan ? ' plan' : ''), tabindex: v.plan ? '-1' : '0', role: v.plan ? 'img' : 'button', 'aria-label': v.name + (v.plan ? ' (취재 예정)' : ' — 마을로 들어가기') }, svg);
      el('circle', { cx: p[0], cy: p[1], r: 20, fill: 'transparent' }, g);
      el('circle', { class: 'pin', cx: p[0], cy: p[1], r: 9 }, g);
      var L = labelAt(p, v.label); el('text', { x: L.x, y: L.y, 'text-anchor': L.a }, g).textContent = v.name + (v.plan ? ' (예정)' : '');
      if (!v.plan) {
        var go = function () { selectVillage(id); goTo('explore'); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      }
      markerEls[id] = g;
    });
  }
  var originRows = {}, curPeriod = -1;
  function drawOriginList() {
    var list = document.getElementById('origin-list'); if (!list) return;
    ORDER.forEach(function (id) {
      var d = h('div'), dt = h('dt'), btn = h('button', 'pv-link', VILLAGES[id].name); btn.type = 'button';
      btn.addEventListener('click', function () { selectVillage(id); goTo('explore'); });
      dt.appendChild(btn); d.appendChild(dt); d.appendChild(h('dd', null, VILLAGES[id].origin)); list.appendChild(d); originRows[id] = d;
    });
  }
  function drawPeriods() {
    var band = document.getElementById('period-band'); if (!band) return;
    PERIODS.forEach(function (p) {
      var b = h('button', null, p.label + '<small>' + p.sub + '</small>'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { setPeriod(p.id); }); band.appendChild(b); periodBtns[p.id] = b;
    });
  }
  // 설명이 옆으로 밀려나며 바뀝니다(다음 시기는 왼쪽으로, 이전 시기는 오른쪽으로).
  function slideCaption(p, idx) {
    var cap = document.getElementById('period-caption');
    var html = '<span class="pc-k">' + p.label + ' · ' + p.sub + '</span>' + p.cap;
    if (REDUCED || curPeriod < 0 || idx === curPeriod) { cap.innerHTML = html; return; }
    var dir = idx > curPeriod ? 'next' : 'prev';
    cap.className = 'period-caption out-' + dir;
    setTimeout(function () { cap.innerHTML = html; cap.className = 'period-caption in-' + dir; }, 190);
  }
  function setPeriod(id) {
    var p = PERIODS.filter(function (x) { return x.id === id; })[0];
    var idx = PERIODS.indexOf(p);
    Object.keys(periodBtns).forEach(function (k) { periodBtns[k].setAttribute('aria-pressed', String(k === id)); });
    slideCaption(p, idx); curPeriod = idx;
    var active = {};
    routeEls.forEach(function (o) {
      var on = Array.isArray(p.routes) ? false : (p.routes === 'all' || o.r.p.indexOf(p.id) > -1);
      o.el.classList.toggle('on', on);
      if (on) {
        active[o.r.from] = true;
        if (!REDUCED && !o.r.dashed) {
          var len = o.el.getTotalLength();
          o.el.style.transition = 'none'; o.el.style.strokeDasharray = len; o.el.style.strokeDashoffset = len; o.el.getBoundingClientRect();
          o.el.style.transition = 'stroke-dashoffset 1.1s ease, opacity .3s'; o.el.style.strokeDashoffset = 0;
        }
      }
    });
    Object.keys(originEls).forEach(function (k) { originEls[k].classList.toggle('on', !!active[k]); });
    ORDER.forEach(function (vid) { var on = p.villages.indexOf(vid) > -1; markerEls[vid].classList.toggle('dim', !on); originRows[vid].classList.toggle('dim', !on); });
  }
  function autoStartRoute() {
    setPeriod('all');
    var fig = document.querySelector('.map-figure'); if (!fig || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { setPeriod('1960'); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(fig);
  }

  /* ================= 03 사진 지도 (마을 탐험 뷰어 + 촬영 위치) ================= */
  var exTabs = document.getElementById('ex-tabs'), exMedia = document.getElementById('ex-media'), exInfo = document.getElementById('ex-info');
  var ex = { id: 'baeksa', zone: null, mode: 'photos', i: 0, spot: 0 }, tabBtns = {};
  function currentList() {
    var d = EXPLORE[ex.id];
    if (d.zones) { var z = zoneOf(); return z.media ? MEDIA[z.media] : []; }
    return MEDIA[d.media];
  }
  function zoneOf() { var d = EXPLORE[ex.id]; return d.zones.filter(function (z) { return z.id === ex.zone; })[0] || d.zones[0]; }
  function drawExTabs() {
    EX_ORDER.forEach(function (id) {
      var d = EXPLORE[id], first = d.zones ? MEDIA[d.zones[0].media][0] : MEDIA[d.media][0];
      var b = h('button', 'ex-tab', '<img src="image/' + first.f + '" alt="" loading="lazy" decoding="async"><span><b>' + d.name + '</b><small>' + d.stageName + '</small></span>');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'ex-tab-' + id; b.setAttribute('aria-controls', 'ex-media');
      b.addEventListener('click', function () { selectVillage(id); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); var k = EX_ORDER.indexOf(id) + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1);
        var nid = EX_ORDER[(k + EX_ORDER.length) % EX_ORDER.length]; selectVillage(nid); tabBtns[nid].focus();
      });
      exTabs.appendChild(b); tabBtns[id] = b;
    });
  }
  function selectVillageOld(id, zone) {
    if (!EXPLORE[id]) return;
    ex.id = id; ex.mode = 'photos'; ex.i = 0;
    ex.zone = EXPLORE[id].zones ? (zone || EXPLORE[id].zones[0].id) : null;
    Object.keys(tabBtns).forEach(function (k) { tabBtns[k].setAttribute('aria-selected', String(k === id)); tabBtns[k].tabIndex = k === id ? 0 : -1; });
    renderMedia(); renderInfo(); renderMap();
  }
  function renderMedia() {
    stopVideos();
    var list = currentList();
    if (!list.length) {
      var z = zoneOf();
      exMedia.innerHTML = '<div class="ex-empty"><p class="ex-empty-k">' + z.t + '</p><p>이 구역은 아직 사진이 없다.</p><p class="small">' + z.text.replace(/<[^>]+>/g, '') + '</p></div>';
      return;
    }
    var it = list[ex.i];
    var media = it.v
      ? '<video src="image/' + it.v + '" poster="image/' + it.poster + '" muted loop playsinline autoplay aria-label="' + it.a + '"></video>'
      : '<img src="image/' + it.f + '" alt="' + it.a + '" decoding="async"' + (it.tall ? ' class="contain"' : '') + '>';
    exMedia.innerHTML = '<div class="ex-frame">' + media + infoOverlay() +
      (list.length > 1 ? '<button type="button" class="ex-nav prev" aria-label="이전 사진">‹</button><button type="button" class="ex-nav next" aria-label="다음 사진">›</button>' : '') +
      '<span class="ex-count">' + (ex.i + 1) + ' / ' + list.length + (it.v ? ' · 영상' : '') + '</span>' + (it.v ? '' : '<button type="button" class="ex-zoom" aria-label="사진 크게 보기">⤢ 크게 보기</button>') + '</div>' +
      '<p class="ex-cap">' + it.c + '</p>' + locLine(it) +
      '<ol class="ex-dots" aria-label="사진 목록">' + list.map(function (x, k) { return '<li><button type="button" data-k="' + k + '" aria-label="' + (k + 1) + '번' + (x.v ? ' 영상' : ' 사진') + '"' + (k === ex.i ? ' aria-current="true"' : '') + '><img src="image/' + (x.v ? x.poster : x.f) + '" alt="" loading="lazy" decoding="async"></button></li>'; }).join('') + '</ol>';
    var zoomOpen = function () { var photos = list.filter(function (x) { return !x.v; }); openLightbox(photos.map(function (x) { return { src: 'image/' + x.f, cap: x.c, alt: x.a }; }), Math.max(0, photos.indexOf(it))); };
    var zb = exMedia.querySelector('.ex-zoom'); if (zb) zb.addEventListener('click', zoomOpen);
    var fimg = exMedia.querySelector('.ex-frame > img'); if (fimg) fimg.addEventListener('click', zoomOpen);
    exMedia.querySelectorAll('.zone-chips button').forEach(function (b) { b.addEventListener('click', function () { ex.zone = b.dataset.z; ex.i = 0; renderMedia(); renderInfo(); }); });
    var vid = exMedia.querySelector('video'); if (vid && REDUCED) { vid.removeAttribute('autoplay'); vid.controls = true; }
    if (vid && !REDUCED) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    var pv = exMedia.querySelector('.prev'), nx = exMedia.querySelector('.next');
    if (pv) pv.addEventListener('click', function () { step(-1); });
    if (nx) nx.addEventListener('click', function () { step(1); });
    exMedia.querySelectorAll('.ex-dots button').forEach(function (b) { b.addEventListener('click', function () { ex.i = Number(b.dataset.k); renderMedia(); }); });
    // 썸네일 줄만 가로로 맞춘다(페이지 전체가 이 위치로 내려가지 않게)
    var cur = exMedia.querySelector('.ex-dots [aria-current="true"]'), strip = exMedia.querySelector('.ex-dots');
    if (cur && strip) {
      var li = cur.parentNode, l = li.offsetLeft - strip.offsetLeft, r = l + li.offsetWidth;
      if (l < strip.scrollLeft) strip.scrollLeft = l; else if (r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = r - strip.clientWidth;
    }
  }
  function step(d) { var list = currentList(); if (list.length < 2) return; ex.i = (ex.i + d + list.length) % list.length; renderMedia(); }
  function stopVideos() { exMedia.querySelectorAll('video').forEach(function (v) { v.pause(); }); }
  // 사진 위에 얹는 마을 이름·단계·설명(구역 선택 포함)
  function infoOverlay() {
    var d = EXPLORE[ex.id];
    var badge = d.stage ? '<span class="ex-stage' + (d.stage <= 2 ? ' light' : '') + '" style="background:' + STAGE_COLOR[d.stage] + '">' + d.stage + '단계 · ' + d.stageName + '</span>' : '';
    var html = '<div class="ex-ov">' + badge + '<h3>' + d.name + '</h3><p class="ex-where">' + d.where + '</p>';
    if (d.zones) {
      var z = zoneOf();
      html += '<div class="zone-chips" role="group" aria-label="구역 선택">' + d.zones.map(function (x) { return '<button type="button" data-z="' + x.id + '" aria-pressed="' + (x.id === z.id) + '"><i style="background:' + STAGE_COLOR[x.s] + '"></i>' + x.t + '</button>'; }).join('') + '</div>';
    }
    return html + '</div>';
  }
  // 사진 아래 '마을 정보 보기'(규모·경과·기준일)
  function renderInfo() {
    if (exInfo) { exInfo.innerHTML = ''; return; } // 설명을 걷어내 '마을 정보 보기'는 쓰지 않는다
    var d = EXPLORE[ex.id], more = '';
    if (d.zones) { var z = zoneOf(); more += '<p class="zone-text"><b>' + z.t + ' · ' + z.s + '단계</b> ' + z.text + '</p>'; }
    more += '<dl class="ex-facts">' + d.facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>';
    if (d.src) more += '<p class="ex-src">기준: ' + d.src + '</p>';
    var wasOpen = exInfo.querySelector('.ex-more') && exInfo.querySelector('.ex-more').open && exInfo.dataset.v === ex.id;
    exInfo.innerHTML = '<details class="mfold fold-all ex-more"' + (wasOpen ? ' open' : '') + '><summary>' + d.name + ' 정보 보기 (규모·경과·기준일)</summary>' + more + '</details>';
    exInfo.dataset.v = ex.id;
  }
  function isNarrow() { return window.matchMedia('(max-width:700px)').matches; }

  /* ---------- 03 지도: 서울 전체 → 마을 확대(촬영 위치 핀) ---------- */
  var exMap = document.getElementById('ex-map');
  function photoCount(id) {
    var d = EXPLORE[id];
    return d.zones ? d.zones.reduce(function (n, z) { return n + (z.media ? MEDIA[z.media].length : 0); }, 0) : MEDIA[d.media].length;
  }
  function locLine() { return ''; }
  // 서울 전체 지도(경계·한강: OpenStreetMap). 마을 점은 VILLAGES 좌표(대략적 위치). 마을을 누르면 그 마을 사진을 보여 준다.
  function seoulHTML() {
    var SM = window.PHOTO_MAPS_SEOUL; if (!SM) return '';
    var Q = function (lon, lat) { return [(lon - SM.b.west) / (SM.b.east - SM.b.west) * SM.w, (SM.b.north - lat) / (SM.b.north - SM.b.south) * SM.h]; };
    var mounts = MOUNTS.map(function (m) { var p = Q(m.lon, m.lat); return '<path class="mount" d="M' + (p[0] - 11) + ' ' + (p[1] + 6) + ' L' + p[0] + ' ' + (p[1] - 8) + ' L' + (p[0] + 11) + ' ' + (p[1] + 6) + ' Z"/>'; }).join('');
    var rl = Q(126.90, 37.528);
    var svg = '<svg viewBox="0 0 ' + SM.w + ' ' + SM.h + '" aria-hidden="true" focusable="false"><path class="xm-city" d="' + SM.outline + '"/><path class="xm-river" d="' + SM.river + '"/>' +
      '<text class="river-label" x="' + rl[0] + '" y="' + rl[1] + '">한강</text>' + mounts + '<text class="xm-seoul-k" x="18" y="34">서울</text></svg>';
    var marks = EX_ORDER.map(function (id) {
      var v = VILLAGES[id], p = Q(v.lon, v.lat), d = EXPLORE[id];
      return '<button type="button" class="xm-v v-' + id + (id === ex.id ? ' on' : '') + ' to-left' + '" data-v="' + id + '" aria-pressed="' + (id === ex.id) + '" style="left:' + (p[0] / SM.w * 100) + '%;top:' + (p[1] / SM.h * 100) + '%">' +
        '<i></i><span><b>' + d.name + '</b><small>' + d.stage + '단계 · 사진 ' + photoCount(id) + '장</small></span></button>';
    }).join('');
    return '<div class="xm xm-seoul"><div class="xm-stage" style="aspect-ratio:' + SM.w + '/' + SM.h + '">' + svg + marks + '<span class="xm-attr">© OpenStreetMap</span></div></div>';
  }
  function renderMap() {
    if (!exMap) return;
    exMap.innerHTML = seoulHTML();
    exMap.querySelectorAll('.xm-v').forEach(function (b) { b.addEventListener('click', function () { selectVillage(b.dataset.v); }); });
  }

  /* ---------- 02 네 마을: 마을별 챕터(글 + 사진 슬라이더) ---------- */
  // 남아 있는 곳(1) → 사라진 곳(4). groups: 슬라이더에 넣을 MEDIA 묶음(place: 사진 아래 장소 이름, z: 05 단계 축의 구역 id)
  var CHAPTERS = [
    { v: 'sanggye', name: '희망촌', s: 1, h: '지금도 사람이 사는<br>산비탈 마을',
      lead: '상계3구역 공공재개발에서 빠졌고, 확정된 정비사업은 없다. 길 건너 상계1구역은 이주가 진행 중이다.',
      stats: [{ n: '1960', u: '년대', l: '형성' }, { n: '2024.8', l: '주거환경개선사업 건의(노원구 → 서울시)' }],
      where: '노원구 상계동 · 2026.11',
      groups: [{ m: 'huimang', place: '희망촌', z: 'zh', s: 1 }, { m: 'sanggye1', place: '길 건너 상계1구역', z: 'z1', s: 2 }] },
    { v: 'guryong', name: '구룡마을', s: 2, h: '판자와 천막으로<br>지은 집들',
      lead: '지금도 판자촌이라 부를 수 있는 곳이다. 이주가 진행 중이다.',
      stats: [{ n: '1,107', l: '기존 거주 세대', count: true }, { n: '87', l: '아직 이주하지 않은 세대(SH 자료)', count: true }],
      where: '강남구 개포동 · 2026.11',
      groups: [{ m: 'guryong', place: '구룡마을' }] },
    { v: 'jeongneung', name: '정릉골', s: 3, h: '사람은 떠나고<br>집만 남았다',
      lead: '주민 대부분이 이주했지만 집은 아직 남아 있다. 철거를 기다리는 마을이다.',
      stats: [{ n: '2012', l: '정비구역 지정' }, { n: '1,411', u: '세대', l: '주택재개발 계획', count: true }],
      where: '성북구 정릉동 · 2026.11',
      groups: [{ m: 'jeongneung', place: '정릉골' }] },
    { v: 'baeksa', name: '백사마을', s: 4, h: '집이 있던 자리에<br>흙만 남았다',
      lead: '2025년 말 철거가 끝났고, 지금은 토목공사가 진행 중이다.',
      stats: [{ n: '1967', l: '철거민 이주로 형성' }, { n: '3,178', u: '가구', l: '새 아파트 · 2030 입주 예상', count: true }],
      where: '노원구 중계본동 · 2026.11',
      groups: [{ m: 'baeksa', place: '백사마을' }] }
  ];
  var CH = {}, lastV = 'sanggye';
  function buildChapters() {
    var box = document.getElementById('chapters'), idx = document.getElementById('ch-index'); if (!box) return;
    // 목차: 화면에 들어오면 사진이 차례로 펼쳐진다
    if (idx) onView(idx, function () { idx.classList.add('in'); }, 0.25);
    CHAPTERS.forEach(function (c, ci) {
      var list = [];
      c.groups.forEach(function (g) { MEDIA[g.m].forEach(function (x) { list.push({ f: x.f, c: x.c, a: x.a, place: g.place, z: g.z }); }); });
      var num = String(ci + 1).padStart(2, '0'), st = STAGES[c.s - 1];
      if (idx) idx.insertAdjacentHTML('beforeend', '<li><a href="#v-' + c.v + '"><span class="ci-ph"><img src="image/' + list[0].f + '" alt="" loading="lazy" decoding="async"></span><span class="ci-n">' + num + '</span><b>' + c.name + '</b><small><i style="background:' + STAGE_COLOR[c.s] + '"></i>' + st.name + '</small><span class="ci-go" aria-hidden="true">→</span></a></li>');
      var sec = h('section', 'ch ' + (ci % 2 ? 'far-section ch-rev' : 'near-section'));
      sec.id = 'v-' + c.v; sec.setAttribute('aria-labelledby', 'ch-t-' + c.v);
      sec.innerHTML = '<div class="ch-text">' +
        '<p class="ch-k"><span>' + num + '</span>' + c.name + '<em><i style="background:' + STAGE_COLOR[c.s] + '"></i>' + c.s + '단계 · ' + st.name + '</em></p>' +
        '<h2 id="ch-t-' + c.v + '">' + c.h + '</h2><p class="ch-lead">' + c.lead + '</p>' +
        '<dl class="ch-stats">' + c.stats.map(function (x) { return '<div><dt>' + x.l + '</dt><dd><b' + (x.count ? ' data-n="' + x.n.replace(/,/g, '') + '"' : '') + '>' + x.n + '</b>' + (x.u ? '<small>' + x.u + '</small>' : '') + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="ch-where">' + c.where + '</p><a class="ch-back" href="#map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>지도로 돌아가기<span aria-hidden="true">↑</span></a></div>' +
        '<div class="ch-media">' + (c.groups.length > 1 ? '<div class="ch-zones" role="group" aria-label="' + c.name + ' 구역 선택">' + c.groups.map(function (g) { return '<button type="button" data-z="' + g.z + '" aria-pressed="false"><i style="background:' + STAGE_COLOR[g.s] + '"></i>' + g.place + '<small>' + STAGES[g.s - 1].name + '</small></button>'; }).join('') + '</div>' : '') + '<div class="ch-frame"><img alt="" decoding="async"></div>' +
        '<div class="ch-bar"><p class="ch-cap" aria-live="polite"></p><div class="ch-ctrl"><button type="button" class="ch-prev" aria-label="' + c.name + ' 이전 사진">←</button><span class="ch-count"></span><button type="button" class="ch-next" aria-label="' + c.name + ' 다음 사진">→</button></div></div></div>';
      box.appendChild(sec);
      var img = sec.querySelector('.ch-frame img'), cap = sec.querySelector('.ch-cap'), cnt = sec.querySelector('.ch-count'), cur = 0;
      function show(i) {
        cur = (i + list.length) % list.length; var it = list[cur];
        img.classList.add('out');
        var pre = new Image(); pre.onload = pre.onerror = function () { img.src = pre.src; img.alt = it.a; img.classList.remove('out'); };
        pre.src = 'image/' + it.f;
        cap.innerHTML = '<b>' + it.place + '</b>' + it.c;
        cnt.innerHTML = '<b>' + String(cur + 1).padStart(2, '0') + '</b> / ' + String(list.length).padStart(2, '0');
        sec.querySelectorAll('.ch-zones button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.z === it.z)); });
        new Image().src = 'image/' + list[(cur + 1) % list.length].f;
      }
      sec.querySelectorAll('.ch-zones button').forEach(function (b) { b.addEventListener('click', function () { var k = -1; list.forEach(function (x, i) { if (k < 0 && x.z === b.dataset.z) k = i; }); if (k > -1) show(k); }); });
      sec.querySelector('.ch-prev').addEventListener('click', function () { show(cur - 1); });
      sec.querySelector('.ch-next').addEventListener('click', function () { show(cur + 1); });
      var media = sec.querySelector('.ch-media');
      media.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); } });
      var x0 = null;
      media.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      media.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
      img.classList.add('zoomable'); img.tabIndex = 0; img.setAttribute('role', 'button');
      var zoom = function () { openLightbox(list.map(function (x) { return { src: 'image/' + x.f, alt: x.a, cap: x.place + ' · ' + x.c }; }), cur); };
      img.addEventListener('click', zoom);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(); } });
      CH[c.v] = { show: show, list: list };
      show(0);
      // 숫자: 화면에 들어오면 0부터 올라간다
      onView(sec, function () {
        sec.classList.add('in');
        if (REDUCED) return;
        sec.querySelectorAll('[data-n]').forEach(function (b) {
          var to = Number(b.dataset.n), t0 = performance.now();
          (function f(now) { var q = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - q, 3); b.textContent = Math.round(to * e).toLocaleString('ko-KR'); if (q < 1) requestAnimationFrame(f); })(t0);
        });
      }, 0.2);
    });
  }
  // 다른 섹션에서 마을을 누르면 그 마을 챕터로(구역·사진이 있으면 그 사진부터)
  function selectVillage(id, zone) {
    var c = CH[id]; if (!c) return; lastV = id;
    if (zone) { var k = -1; c.list.forEach(function (x, i) { if (k < 0 && x.z === zone) k = i; }); if (k > -1) c.show(k); }
  }
  function openVillagePhoto(v, z, f) {
    var c = CH[v]; if (!c) return; lastV = v;
    var k = -1; c.list.forEach(function (x, i) { if (k < 0 && x.f === f) k = i; });
    if (k > -1) c.show(k); else selectVillage(v, z);
    goTo('explore');
  }

  /* ---------- 02 지도: 서울 25개 자치구 → 마을을 누르면 그 구로 확대 ---------- */
  // 자치구·행정동 경계: js/seoul-geo.js(통계청 SGIS 가공) · 서울 경계·한강: js/seoul-outline.js(OSM). 마을 점은 VILLAGES 좌표(대략적 위치)
  var VIL_GU = { baeksa: '노원구', sanggye: '노원구', jeongneung: '성북구', guryong: '강남구' };
  var GU_LAB = { '노원구': [127.113, 37.655], '성북구': [127.035, 37.603], '강남구': [127.078, 37.507] }; // 마을 라벨과 겹치지 않게 옮긴 구 이름
  var REF_PEAKS = { '노원구': [['불암산', 127.0952, 37.6636], ['수락산', 127.0814, 37.6993]], '성북구': [['북한산 형제봉', 126.9825, 37.6198], ['개운산', 127.0274, 37.5963]], '강남구': [['구룡산', 127.0612, 37.4689], ['대모산', 127.0790, 37.4748]] };
  var MAP_ORDER = ['sanggye', 'guryong', 'jeongneung', 'baeksa'];
  var AT = { vb: null, gu: null, raf: 0, full: null, sel: null };
  function vAddr(id) { return EXPLORE[id].where.split(' · ')[0]; }
  function aq(lon, lat) { var SM = window.PHOTO_MAPS_SEOUL; return [(lon - SM.b.west) / (SM.b.east - SM.b.west) * SM.w, (SM.b.north - lat) / (SM.b.north - SM.b.south) * SM.h]; }
  function buildAtlas() {
    var box = document.getElementById('atlas-map'), SM = window.PHOTO_MAPS_SEOUL, G = window.SEOUL_GEO; if (!box || !SM || !G) return;
    AT.full = [0, 0, SM.w, SM.h]; AT.vb = AT.full.slice();
    var HL = { '노원구': 1, '성북구': 1, '강남구': 1 };
    var t = function (cls, x, y, txt, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + '>' + txt + '</text>'; };
    var vil = '';
    MAP_ORDER.forEach(function (id) {
      if (G.vil[id]) vil += '<path class="at-vil" data-v="' + id + '" d="' + G.vil[id].d + '"/>';
      else { var p = aq(VILLAGES[id].lon, VILLAGES[id].lat); vil += '<circle class="at-vil approx" data-v="' + id + '" cx="' + p[0].toFixed(2) + '" cy="' + p[1].toFixed(2) + '" r="2.6"/>'; }
    });
    var peaks = '';
    Object.keys(REF_PEAKS).forEach(function (gn) { REF_PEAKS[gn].forEach(function (pk) { var p = aq(pk[1], pk[2]); peaks += t('at-pk', p[0].toFixed(2), p[1].toFixed(2), '▲ ' + pk[0], ' data-gu="' + gn + '"'); }); });
    var rl = aq(126.90, 37.528);
    var svg = '<svg class="at-svg" viewBox="' + AT.vb.join(' ') + '" aria-hidden="true" focusable="false">' +
      '<g class="at-gu">' + G.gu.map(function (g) { return '<path class="' + (HL[g.n] ? 'hl' : '') + '" data-gu="' + g.n + '" d="' + g.d + '"/>'; }).join('') + '</g>' +
      '<path class="at-river" d="' + SM.river + '"/>' +
      '<g class="at-dong">' + G.dong.map(function (d) { return '<path data-gu="' + d.g + '" d="' + d.d + '"/>'; }).join('') + '</g>' +
      '<path class="at-gusel" d=""/>' + vil +
      '<g class="at-lab">' + G.gu.map(function (g) { var c = GU_LAB[g.n] ? aq(GU_LAB[g.n][0], GU_LAB[g.n][1]).map(function (n) { return n.toFixed(1); }) : g.c; return t('at-gl' + (HL[g.n] ? ' hl' : ''), c[0], c[1], g.n, ' data-gu="' + g.n + '"'); }).join('') +
      G.dong.map(function (d) { return t('at-dl', d.c[0], d.c[1], d.n, ' data-gu="' + d.g + '"'); }).join('') +
      peaks + t('at-river-l', rl[0].toFixed(1), rl[1].toFixed(1), '한강') + '</g></svg>';
    var marks = MAP_ORDER.map(function (id) {
      var e = EXPLORE[id];
      return '<button type="button" class="xm-v v-' + id + '" data-v="' + id + '" aria-pressed="false" aria-label="' + e.name + ', ' + vAddr(id) + '. 누르면 ' + VIL_GU[id] + '로 확대합니다">' +
        '<i></i><span><b>' + e.name + '</b><small>' + vAddr(id) + '</small></span></button>';
    }).join('');
    box.innerHTML = '<div class="at-stage" style="aspect-ratio:' + SM.w + '/' + SM.h + '">' + svg + marks +
      '<button type="button" class="at-back" hidden>← 서울 전체</button><p class="at-hint">마을을 눌러 보세요</p>' +
      '<span class="at-scale" aria-hidden="true"><i></i><b></b></span><span class="at-attr">© OpenStreetMap · 경계 통계청 SGIS</span></div>';
    AT.stage = box.querySelector('.at-stage'); AT.svg = box.querySelector('.at-svg');
    box.querySelectorAll('.xm-v').forEach(function (b) { b.addEventListener('click', function () { atlasSelect(b.dataset.v); }); });
    AT.stage.querySelector('.at-back').addEventListener('click', function () { atlasOut(true); });
    // 옆 목록: 네 마을(이름 · 주소 · 단계)
    var side = document.getElementById('atlas-list');
    if (side) {
      side.innerHTML = MAP_ORDER.map(function (id) {
        var e = EXPLORE[id], c = CHAPTERS.filter(function (x) { return x.v === id; })[0];
        return '<li style="--c:' + STAGE_COLOR[e.stage] + '"><button type="button" class="al-btn" data-v="' + id + '" aria-pressed="false"><span class="al-arrow" aria-hidden="true">→</span><span class="al-n"><i style="background:' + STAGE_COLOR[e.stage] + '"></i>' + e.stage + '단계 · ' + STAGES[e.stage - 1].name + '</span><b>' + e.name + '</b><small>' + vAddr(id) + '</small></button>' +
          '<div class="al-more" hidden><p>' + (c ? c.h.replace('<br>', ' ') : '') + '</p><a href="#v-' + id + '" class="al-go">사진으로 보기 →</a></div></li>';
      }).join('');
      onView(side, function () { side.classList.add('in'); }, 0.2);
      side.querySelectorAll('.al-btn').forEach(function (b) { b.addEventListener('click', function () { if (AT.sel === b.dataset.v && AT.gu) atlasOut(false); else atlasSelect(b.dataset.v); }); });
      side.querySelectorAll('.al-go').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); lastV = a.getAttribute('href').slice(3); goTo('explore'); }); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !AT.gu || (lb && !lb.hidden)) return;
      var r = AT.stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      atlasOut(true);
    });
    window.addEventListener('resize', function () { setVB(AT.vb); });
    setVB(AT.vb);
  }
  function setVB(v) {
    if (!AT.svg) return;
    AT.vb = v; AT.svg.setAttribute('viewBox', v.map(function (n) { return n.toFixed(2); }).join(' '));
    var pw = AT.stage.clientWidth || 1, k = v[2] / pw;
    AT.svg.style.setProperty('--k', k);
    AT.stage.querySelectorAll('.xm-v').forEach(function (b) {
      var p = aq(VILLAGES[b.dataset.v].lon, VILLAGES[b.dataset.v].lat), x = (p[0] - v[0]) / v[2], y = (p[1] - v[1]) / v[3];
      b.style.left = (x * 100) + '%'; b.style.top = (y * 100) + '%'; b.hidden = (AT.gu && VIL_GU[b.dataset.v] !== AT.gu) || x < -0.02 || x > 1.02 || y < -0.02 || y > 1.02;
    });
    var mpp = k * 65.17, len = [500, 1000, 2000, 5000].filter(function (m) { return m / mpp >= 56; })[0] || 5000;
    var sb = AT.stage.querySelector('.at-scale'); sb.querySelector('i').style.width = (len / mpp) + 'px'; sb.querySelector('b').textContent = len >= 1000 ? (len / 1000) + 'km' : len + 'm';
  }
  function fitBox(bb) {
    var w = (bb[2] - bb[0]) * 1.18, hh = (bb[3] - bb[1]) * 1.18, cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, A = AT.full[2] / AT.full[3];
    if (w / hh > A) hh = w / A; else w = hh * A;
    return [cx - w / 2, cy - hh / 2, w, hh];
  }
  function animateVB(to) {
    cancelAnimationFrame(AT.raf);
    var from = AT.vb.slice();
    if (REDUCED) { setVB(to); return; }
    var t0 = performance.now(), dur = 600;
    AT.stage.classList.add('moving');
    (function f(now) {
      var q = Math.min(1, (now - t0) / dur), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      setVB(from.map(function (a, i) { return a + (to[i] - a) * e; }));
      if (q < 1) AT.raf = requestAnimationFrame(f); else AT.stage.classList.remove('moving');
    })(t0);
  }
  function markSel(id) {
    AT.sel = id;
    AT.stage.querySelectorAll('.xm-v').forEach(function (b) { var on = b.dataset.v === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    AT.svg.querySelectorAll('.at-vil').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-v') === id); });
    document.querySelectorAll('#atlas-list li').forEach(function (li) { var b = li.querySelector('.al-btn'), on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); li.classList.toggle('on', on); li.querySelector('.al-more').hidden = !on; });
  }
  function atlasSelect(id) {
    if (!AT.stage) return;
    markSel(id);
    var gn = VIL_GU[id], g = window.SEOUL_GEO.gu.filter(function (x) { return x.n === gn; })[0];
    var changed = AT.gu !== gn;
    AT.gu = gn; AT.stage.classList.add('zoomed');
    AT.svg.querySelector('.at-gusel').setAttribute('d', g.d);
    AT.svg.querySelectorAll('[data-gu]').forEach(function (n) { n.classList.toggle('cur', n.getAttribute('data-gu') === gn); });
    AT.stage.querySelector('.at-back').hidden = false;
    if (changed) animateVB(fitBox(g.bb)); else setVB(AT.vb);
    var live = document.getElementById('atlas-live'); if (live) live.textContent = EXPLORE[id].name + ', ' + vAddr(id) + '. ' + gn + ' 지도로 확대했습니다.';
  }
  function atlasOut(focusBack) {
    if (!AT.gu) return;
    AT.gu = null; AT.stage.classList.remove('zoomed');
    AT.svg.querySelectorAll('[data-gu].cur').forEach(function (n) { n.classList.remove('cur'); });
    AT.svg.querySelector('.at-gusel').setAttribute('d', '');
    AT.stage.querySelector('.at-back').hidden = true;
    var keep = AT.sel; markSel(null);
    animateVB(AT.full);
    var live = document.getElementById('atlas-live'); if (live) live.textContent = '서울 전체 지도로 돌아왔습니다.';
    if (focusBack && keep) { var m = AT.stage.querySelector('.xm-v.v-' + keep); if (m) m.focus(); }
  }

  /* ---------- 02 카드뉴스 ---------- */
  // 표지 아래 용어 상자: 화면에 들어오면 카드·화살표가 차례로 나타난다. 마을 이름을 누르면 03 사진 지도로
  function setupDefine() {
    var band = document.getElementById('define'); if (!band) return;
    band.querySelectorAll('.db-chips button').forEach(function (b) { b.addEventListener('click', function () { selectVillage(b.dataset.v); goTo('explore'); }); });
    // 등장 애니메이션(달동네 상자 1초 지연)이 끝나면 지연을 지워 두 상자가 똑같이 반응하게 한다
    onView(band, function () { band.classList.add('in'); setTimeout(function () { band.classList.add('done'); }, REDUCED ? 0 : 1700); }, 0.3);
  }
  /* ---------- 사진 크게 보기 ---------- */
  var lb = null, lbList = [], lbI = 0, lbBack = null;
  function buildLightbox() {
    lb = h('div', 'lb'); lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', '사진 크게 보기'); lb.hidden = true;
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="닫기">×</button>' +
      '<button type="button" class="lb-nav lb-prev" aria-label="이전 사진">‹</button>' +
      '<figure class="lb-fig"><img alt=""><figcaption><span class="lb-cap"></span><span class="lb-count"></span></figcaption></figure>' +
      '<button type="button" class="lb-nav lb-next" aria-label="다음 사진">›</button>';
    document.body.appendChild(lb);
    lb.querySelector('.lb-close').addEventListener('click', closeLightbox);
    lb.querySelector('.lb-prev').addEventListener('click', function () { lbStep(-1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { lbStep(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lb || lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') lbStep(1);
      else if (e.key === 'ArrowLeft') lbStep(-1);
      else if (e.key === 'Tab') { var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return b.offsetParent; }); var k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) lbStep(dx < 0 ? 1 : -1); x0 = null; });
  }
  function lbShow() {
    var it = lbList[lbI], img = lb.querySelector('img');
    img.src = it.src; img.alt = it.alt || '';
    lb.querySelector('.lb-cap').textContent = it.cap ? it.cap.replace(/<[^>]+>/g, '') : '';
    lb.querySelector('.lb-count').textContent = lbList.length > 1 ? (lbI + 1) + ' / ' + lbList.length : '';
    lb.querySelectorAll('.lb-nav').forEach(function (b) { b.hidden = lbList.length < 2; });
  }
  function lbStep(d) { if (lbList.length < 2) return; lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); }
  function openLightbox(list, i) {
    if (!list.length) return;
    if (!lb) buildLightbox();
    lbList = list; lbI = i || 0; lbBack = document.activeElement;
    lbShow(); lb.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(function () { lb.classList.add('on'); });
    lb.querySelector('.lb-close').focus();
  }
  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.classList.remove('on'); lb.hidden = true; document.documentElement.classList.remove('lb-open');
    if (lbBack && lbBack.focus) lbBack.focus();
  }
  // 본문의 전폭 사진·카드 사진도 눌러서 크게 본다
  function setupZoomables() {
    document.querySelectorAll('.photo-band img, .mosaic img, .closing-bg, .house-figure img').forEach(function (img) {
      if (img.closest('.house-stage')) return;
      var fig = img.closest('.mosaic li, figure, section'), cap = fig && fig.querySelector('.mosaic li span, figcaption, .closing-cap');
      img.classList.add('zoomable'); img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button'); img.setAttribute('aria-label', '사진 크게 보기: ' + (img.alt || ''));
      var go = function () { openLightbox([{ src: img.getAttribute('src'), alt: img.alt, cap: cap ? cap.textContent.trim() : '' }], 0); };
      img.addEventListener('click', go);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    document.querySelectorAll('.card-ph img').forEach(function (img, i) {
      var c = CARDS[i]; if (!c) return;
      img.classList.add('zoomable');
      img.addEventListener('click', function () { openLightbox([{ src: img.getAttribute('src'), alt: img.alt, cap: c.t + ' · ' + c.where }], 0); });
    });
  }
  function setupCards() {
    var track = document.getElementById('cards-track'); if (!track) return;
    track.innerHTML = CARDS.map(function (c, i) {
      return '<li class="card" aria-roledescription="slide" aria-label="' + (i + 1) + ' / ' + CARDS.length + '">' +
        '<div class="card-ph"><img src="image/' + c.f + '" alt="" loading="lazy" decoding="async"><span class="card-stage s' + c.s + '">' + c.s + '단계 · ' + STAGES[c.s - 1].name + '</span></div>' +
        '<div class="card-body"><h3>' + c.t + '</h3><p class="card-where">' + c.where + '</p>' +
        '<button type="button" class="card-go" data-k="' + i + '">사진 더 보기 →</button></div></li>';
    }).join('');
    track.querySelectorAll('.card-go').forEach(function (b) { b.addEventListener('click', function () { var c = CARDS[Number(b.dataset.k)]; selectVillage(c.v, c.z); goTo('explore'); }); });
    var cards = Array.prototype.slice.call(track.querySelectorAll('.card')), prev = document.getElementById('cards-prev'), next = document.getElementById('cards-next'), count = document.getElementById('cards-count');
    function idx() { var best = 0, d = Infinity; cards.forEach(function (c, i) { var x = Math.abs(c.offsetLeft - cards[0].offsetLeft - track.scrollLeft); if (x < d) { d = x; best = i; } }); return best; }
    function update() { var i = idx(); if (count) count.textContent = (i + 1) + ' / ' + cards.length; prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    var target = 0, lastGo = 0;
    function go(d) { var base = Date.now() - lastGo < 700 ? target : idx(); var i = Math.max(0, Math.min(cards.length - 1, base + d)); target = i; lastGo = Date.now(); track.scrollTo({ left: Math.min(cards[i].offsetLeft - cards[0].offsetLeft, track.scrollWidth - track.clientWidth), behavior: REDUCED ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    track.tabIndex = 0; update(); window.addEventListener('resize', update);
  }
  /* ================= 03 덧댄 흔적 (집 한 채 해부도, 사진은 정릉골) ================= */
  // 점(또는 재료 이름)을 누르면 사진 위 말풍선에 설명이 뜹니다. 모바일에서는 사진 바로 아래에 펼쳐집니다.
  var curSpot = -1;
  function setupHouse() {
    var stage = document.getElementById('house-stage'); if (!stage) return;
    HOTSPOTS.forEach(function (sp, i) {
      var b = h('button', 'hotspot', String(i + 1)); b.type = 'button';
      b.style.left = sp.x + '%'; b.style.top = sp.y + '%';
      b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', (i + 1) + '. ' + sp.t);
      b.setAttribute('aria-controls', 'house-bubble');
      b.addEventListener('click', function () { if (curSpot === i) closeSpot(true); else showSpot(i); });
      stage.insertBefore(b, document.getElementById('house-bubble'));
    });
    var list = document.getElementById('hp-layers');
    HOTSPOTS.forEach(function (sp, i) {
      var li = h('li'), b = h('button', null, sp.mat); b.type = 'button'; b.dataset.k = i;
      b.addEventListener('click', function () { showSpot(i); });
      li.appendChild(b); list.appendChild(li);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && curSpot > -1) closeSpot(true); });
  }
  function showSpot(i) {
    var sp = HOTSPOTS[i], bub = document.getElementById('house-bubble'); if (!bub) return;
    curSpot = i;
    document.querySelectorAll('#house-stage .hotspot').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    document.querySelectorAll('#hp-layers button').forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    bub.innerHTML = '<button type="button" class="hb-close" aria-label="설명 닫기">×</button>' +
      '<p class="hp-num">' + String(i + 1).padStart(2, '0') + ' / ' + String(HOTSPOTS.length).padStart(2, '0') + '</p><h3>' + sp.t + '</h3>' +
      '<p class="hp-tags"><span>' + sp.part + '</span><span class="mat">' + sp.mat + '</span></p>' +
      '<p class="hp-what">' + sp.what + '</p>' +
      '<div class="hp-nav"><button type="button" data-d="-1">← 이전</button><button type="button" data-d="1">다음 →</button></div>';
    // 좁은 화면: 사진 아래로 옮겨 점 위치가 흔들리지 않게 / 넓은 화면: 사진 위에 띄움
    var stage = document.getElementById('house-stage'), narrow = matchMedia('(max-width:760px)').matches;
    if (narrow && bub.parentNode === stage) stage.parentNode.insertBefore(bub, stage.nextSibling);
    if (!narrow && bub.parentNode !== stage) stage.appendChild(bub);
    // 점 위치에 따라 말풍선 방향을 바꿔 사진 밖으로 나가지 않게
    bub.style.left = sp.x + '%'; bub.style.top = sp.y + '%';
    bub.className = 'house-bubble ' + (sp.x > 55 ? 'to-left' : 'to-right') + ' ' + (sp.y > 50 ? 'to-up' : 'to-down');
    bub.hidden = false;
    bub.querySelector('.hb-close').addEventListener('click', function () { closeSpot(true); });
    bub.querySelectorAll('.hp-nav button').forEach(function (b) { b.addEventListener('click', function () { showSpot((i + Number(b.dataset.d) + HOTSPOTS.length) % HOTSPOTS.length); }); });
  }
  function closeSpot(returnFocus) {
    var bub = document.getElementById('house-bubble'), i = curSpot; if (!bub) return;
    bub.hidden = true; curSpot = -1;
    document.querySelectorAll('#house-stage .hotspot').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    document.querySelectorAll('#hp-layers button').forEach(function (b) { b.removeAttribute('aria-current'); });
    if (returnFocus && i > -1) { var hb = document.querySelectorAll('#house-stage .hotspot')[i]; if (hb) hb.focus(); }
  }
  function setupExplorer() {
    if (!exTabs) return;
    drawExTabs(); selectVillage(EX_ORDER[0]);
    // 키보드 ← → · 스와이프
    document.getElementById('explorer').addEventListener('keydown', function (e) {
      if (e.target.closest('.ex-tabs')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    var x0 = null;
    exMedia.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    exMedia.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); x0 = null; });
    // 화면 밖이면 영상 멈춤
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var v = exMedia.querySelector('video'); if (!v || REDUCED) return; if (es[0].isIntersecting) v.play().catch(function () {}); else v.pause(); }, { threshold: 0.2 }).observe(exMedia);
  }

  /* ================= 03 탭 · 단계 축 · 시간표 · 네 가지 ================= */
  // 단계 픽토그램: 1 사람이 사는 집 · 2 떠나는 중 · 3 빈집 · 4 철거·공사
  var STAGE_IC = { 1: '<svg viewBox="0 0 48 48"><path d="M8 22 24 9l16 13"/><path d="M12 19v20h24V19"/><path d="M20 39V29h8v10"/><path d="M33 13v-4"/><path d="M31 5c2 1 4 0 4-2"/></svg>', 2: '<svg viewBox="0 0 48 48"><path d="M6 22 20 10l14 12"/><path d="M10 19v20h14"/><path d="M28 31h14M36 25l6 6-6 6"/></svg>', 3: '<svg viewBox="0 0 48 48"><path d="M8 22 24 9l16 13"/><path d="M12 19v20h24V19" stroke-dasharray="4 3"/><path d="M20 30l8 0" /></svg>', 4: '<svg viewBox="0 0 48 48"><path d="M6 40h36"/><path d="M12 40V12h4l18 6"/><path d="M16 12l6 28"/><path d="M12 18h26"/><path d="M34 18v8"/><path d="M31 26h6v5h-6z"/></svg>'};
  function drawAxis() {
    var axis = document.getElementById('stage-axis'); if (!axis) return;
    STAGES.forEach(function (st) {
      var col = h('div', 'stage-col'); col.dataset.s = st.s;
      col.appendChild(h('span', 'st-ic', STAGE_IC[st.s] || ''));
      col.appendChild(h('p', 'stage-head', '<b>0' + st.s + '</b>' + st.name));
      st.chips.forEach(function (c) {
        var plan = VILLAGES[c.v] && VILLAGES[c.v].plan;
        var b = h('button', 'chip' + (plan ? ' ghost' : ''), c.t + '<small>' + c.d + '</small>'); b.type = 'button';
        if (plan) b.disabled = true;
        else if (c.z && !EXPLORE[c.v].zones.some(function (z) { return z.id === c.z; })) { b.disabled = true; b.classList.add('static'); }
        else b.addEventListener('click', function () { selectVillage(c.v, c.z); goTo('explore'); });
        col.appendChild(b);
      });
      axis.appendChild(col);
    });
  }
  // 단계 축 자동 시범: 화면에 들어오면 손잡이가 01 → 04로 한 번 지나가며, 지나간 단계의 마을 카드를 띄운다(끄는 기능은 없음)
  function axisDemo() {
    var axis = document.getElementById('stage-axis'); if (!axis || REDUCED || !('IntersectionObserver' in window)) return;
    var cols = Array.prototype.slice.call(axis.querySelectorAll('.stage-col'));
    var hd = h('span', 'ax-handle'); hd.setAttribute('aria-hidden', 'true'); axis.appendChild(hd);
    axis.classList.add('ax-demo'); axis.style.setProperty('--p', 0);
    onView(axis, function () {
      var narrow = matchMedia('(max-width:700px)').matches, t0 = performance.now(), dur = 2800;
      (function f(now) {
        var q = Math.min(1, (now - t0) / dur), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
        axis.style.setProperty('--p', e);
        cols.forEach(function (c, i) { var x = narrow ? i / cols.length : c.offsetLeft / axis.clientWidth; if (e >= x - 0.001) c.classList.add('shown'); });
        if (q < 1) requestAnimationFrame(f); else axis.classList.add('ax-done');
      })(t0);
    }, 0.4);
  }
  // 시간표 픽토그램: 축 위 글자 대신 쓰는 그림(e.k 분류별). 범례는 index.html의 pc-ic-legend
  var PC_IC = {
    flag: '<path d="M6 21V4"/><path d="M6 4h11l-2.5 4L17 12H6"/>',
    swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    people: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20c.5-4 2.8-6 5.5-6s5 2 5.5 6M13.5 14.5c.9-.6 1.9-1 3-1 2.3 0 4 1.7 4.5 5"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="m9 14 2 2 4-4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/>',
    move: '<path d="M3 10h9v9H3z"/><path d="M3 10l4.5-3 4.5 3"/><path d="M14 14h7M18 11l3 3-3 3"/>',
    demo: '<path d="M3 20h18"/><path d="M5 20v-4h7v4"/><path d="M9 16l4-8 6 3"/><path d="m19 11-1 4h-3"/>',
    crane: '<path d="M6 21V3"/><path d="M3 21h8"/><path d="M6 5h15M6 5l4 4"/><path d="M18 5v6"/><path d="M16 11h4v3h-4z"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v11h14V10"/><path d="M10 21v-6h4v6"/>',
    done: '<path d="M4 21V9l8-5 8 5v12z"/><path d="m8.5 13 2.5 2.5 4.5-5"/>',
    talk: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'
  };
  function pcIcon(k) {
    var m = { '구역 지정': 'flag', '시행자 변경': 'swap', '조합 인가': 'people', '사업시행인가': 'doc', '관리처분인가': 'key', '관리처분인가·이주': 'key', '이주': 'move', '이주·철거': 'demo', '철거': 'demo', '착공': 'crane', '입주': 'home', '준공': 'done', '건의': 'talk' };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (PC_IC[m[k]] || PC_IC.flag) + '</svg>';
  }
  function drawPromises() {
    var box = document.getElementById('promise-chart'); if (!box) return;
    var narrow = matchMedia('(max-width:700px)').matches;
    box.style.setProperty('--pc-label', narrow ? '88px' : '150px');
    var pct = function (y) { return ((y - Y0) / (Y1 - Y0) * 100) + '%'; };
    var axisEl = h('div', 'pc-axis');
    [2005, 2010, 2015, 2020, 2025, 2030].forEach(function (y) { var s = h('span', 'y' + y, y); s.style.left = pct(y); axisEl.appendChild(s); });
    box.appendChild(axisEl);
    TIMELINE.forEach(function (row, i) {
      var r = h('div', 'pc-row'); r.appendChild(h('div', 'pc-name', row.name + '<small>' + row.sub + '</small>'));
      var tr = h('div', 'pc-track'), nl = h('div', 'pc-now-line'); nl.style.left = pct(NOW); tr.appendChild(nl);
      if (i === 0) { var lab = h('span', 'pc-now-label', '지금'); lab.style.left = pct(NOW); tr.appendChild(lab); }
      var dated = row.ev.filter(function (e) { return e.y != null && !e.minor; });
      var facts = dated.filter(function (e) { return e.f; }), plans = dated.filter(function (e) { return !e.f; });
      var seg = function (a, b, cls) { var g = h('div', 'pc-gap ' + cls); g.style.setProperty('--d', (i * 0.18 + (cls === 'fact' ? 0.2 : 0.9)) + 's'); g.style.left = pct(a); g.style.width = 'calc(' + pct(b) + ' - ' + pct(a) + ')'; tr.appendChild(g); };
      var lastFact = facts.length ? facts[facts.length - 1].y : null;
      if (facts.length > 1) seg(facts[0].y, lastFact, 'fact');
      if (lastFact != null && plans.length) seg(lastFact, plans[plans.length - 1].y, 'open');
      var openEnd = row.ev.filter(function (e) { return e.y == null; })[0];
      if (openEnd && lastFact != null && !openEnd.none) seg(lastFact, Y1 - 0.3, 'open');
      var k = 0;
      row.ev.forEach(function (e) {
        var lbl = e.t; // 작은 분류 글자(e.k)는 빼고 큰 글자만. 분류는 점을 누르면 뜨는 설명에 남는다
        if (e.y == null) { var t = h('span', 'pc-tag ' + (e.none ? 'none' : 'plan-t') + ' right below', lbl + ' →'); t.style.left = pct(Y1); t.style.setProperty('--d', (i * 0.18 + 1.1) + 's'); tr.appendChild(t); return; }
        var d = h('button', 'pc-dot ' + (e.minor ? 'minor' : e.f ? 'fact' : 'goal')); d.type = 'button'; d.style.left = pct(e.y);
        d.style.setProperty('--d', (i * 0.18 + k * 0.22 + 0.3) + 's');
        d.setAttribute('aria-label', row.name + ' · ' + e.t + ' · ' + (e.minor ? '정비사업 착수 아님' : e.f ? '확정된 사실' : '계획·목표'));
        bindTip(d, row, e, tr); tr.appendChild(d);
        // 픽토그램은 점(원) 안에 넣는다
        d.innerHTML = pcIcon(e.k); d.classList.add('has-ic');
        // 바로 앞 점과 1년 안쪽이면 원이 겹치므로 위로 살짝 올린다
        if (row._prevY != null && e.y - row._prevY < 1) d.classList.add('nudge'); row._prevY = e.y;
        k++;
      });
      r.appendChild(tr);
      // 좁은 화면용 목록(같은 내용): 트랙 위 글자 대신 보인다
      r.appendChild(h('ol', 'pc-list', row.ev.map(function (e) {
        var cls = e.none ? 'none' : e.minor ? 'minor' : e.f ? 'fact' : 'goal';
        return '<li class="' + cls + '"><span class="pdot ' + (cls === 'none' ? 'goal' : cls) + '"></span>' + (e.k ? '<i>' + e.k + '</i>' : '') + e.t + '</li>';
      }).join('')));
      box.appendChild(r);
    });
  }
  // 시간표: 점을 누르거나 가리키면 설명 카드가 뜬다
  var openTip = null;
  function bindTip(btn, row, e, tr) {
    var show = function () {
      if (openTip && openTip.btn === btn) return;
      hideTip();

      var tip = h('div', 'pc-tip' + (e.f ? '' : ' goal') + (e.minor ? ' minor' : ''), '<span class="pc-tip-k">' + (e.minor ? '정비사업 착수 아님' : e.f ? '확정된 사실' : '계획·목표') + (e.k ? ' · ' + e.k : '') + '</span><b>' + row.name + ' · ' + e.t.replace('*', '') + '</b>' + (e.d ? '<p>' + e.d + '</p>' : ''));
      tip.setAttribute('role', 'tooltip'); tip.id = 'pc-tip';
      if (matchMedia('(max-width:700px)').matches) {
        // 좁은 화면: 카드를 줄 안에 끼워 넣어 아래 목록을 가리지 않는다
        tip.classList.add('inline'); tr.parentNode.insertBefore(tip, tr.nextSibling);
      } else {
        // 원 위, 같은 줄의 빈 공간에 띄워 다른 줄의 원을 가리지 않는다
        var x = parseFloat(btn.style.left); tip.style.left = btn.style.left; tip.classList.add('above');
        if (x > 62) tip.classList.add('to-left'); else if (x < 25) tip.classList.add('to-right');
        tr.appendChild(tip);
      } btn.setAttribute('aria-describedby', 'pc-tip'); btn.classList.add('on');
      tr.closest('.pc-row').classList.add('focus');
      openTip = { tip: tip, btn: btn };
    };
    // 데스크톱: 가리키면(키보드는 포커스하면) 설명 카드가 뜨고, 누르는 동작은 없다
    // 좁은 화면(마우스 없음): 누르면 줄 안에 설명이 펼쳐지고 다시 누르면 닫힌다
    var narrow = function () { return matchMedia('(max-width:700px)').matches; };
    btn.addEventListener('mouseenter', function () { if (!narrow()) show(); });
    btn.addEventListener('focus', function () { if (!narrow()) show(); });
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (!narrow()) return;
      if (openTip && openTip.btn === btn && openTip.pinned) { hideTip(); return; }
      show(); if (openTip) openTip.pinned = true;
    });
    btn.addEventListener('mouseleave', function () { if (openTip && openTip.btn === btn && !openTip.pinned && document.activeElement !== btn) hideTip(); });
    btn.addEventListener('blur', function () { if (openTip && openTip.btn === btn && !openTip.pinned) hideTip(); });
  }
  // 눌러서 고정한 설명은 아래 줄을 가리지 않도록 그 줄 바로 밑에 끼워 넣어 줄을 벌린다(데스크톱)
  function pinInline(tip, btn, tr) {
    if (tip.classList.contains('inline')) return;
    tip.classList.remove('to-left', 'to-right'); tip.classList.add('inline', 'pin'); tip.style.left = '';
    var x = parseFloat(btn.style.left) || 0;
    tip.style.marginLeft = 'max(0px, min(calc(' + x + '% - 32px), calc(100% - 360px)))';
    tr.parentNode.insertBefore(tip, tr.nextSibling);
    var b = btn.getBoundingClientRect(), t = tip.getBoundingClientRect();
    tip.style.setProperty('--ax', Math.max(12, Math.min(t.width - 12, b.left + b.width / 2 - t.left)) + 'px');
  }
  function hideTip() {
    if (!openTip) return;
    openTip.tip.remove(); openTip.btn.removeAttribute('aria-describedby'); openTip.btn.classList.remove('on');
    document.querySelectorAll('.pc-row.focus').forEach(function (r) { r.classList.remove('focus'); });
    openTip = null;
  }
  document.addEventListener('click', hideTip);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });
  function setupPromiseUI() {
    document.querySelectorAll('.pc-ic-legend [data-ic]').forEach(function (i) { i.innerHTML = '<svg viewBox="0 0 24 24">' + PC_IC[i.dataset.ic] + '</svg>'; });
    var box = document.getElementById('promise-chart'), bar = document.getElementById('pc-filter'); if (!box) return;
    if (bar) bar.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        box.dataset.f = b.dataset.f; hideTip();
      });
    });
    onView(box, function () { box.classList.add('in'); }, 0.25);
  }
  // 화면에 들어오면 한 번 실행
  function onView(el, cb, th) {
    if (!el) return;
    if (REDUCED || !('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { cb(); io.disconnect(); } }, { threshold: th || 0.15 });
    io.observe(el);
  }
  // 목록·카드가 차례로 나타난다
  function stagger(sel, step) {
    document.querySelectorAll(sel).forEach(function (box) {
      box.classList.add('stg');
      Array.prototype.forEach.call(box.children, function (c, n) { c.style.setProperty('--sd', Math.min(n * (step || 0.08), 0.8) + 's'); });
      onView(box, function () { box.classList.add('stg-in'); }, 0.1);
    });
  }
  function setupMotion() {
    stagger('.status-tbl tbody', 0.08); stagger('#factor-cards', 0.1);
    stagger('.people-box ul', 0.15); stagger('#origin-list', 0.08); stagger('.rel-strip', 0.07); stagger('#hp-layers', 0.06); stagger('#cards-track', 0.08);
    document.querySelectorAll('.photo-band, .mosaic, .closing-section').forEach(function (b) { onView(b, function () { b.classList.add('in'); }, 0.2); });
    var hero = document.querySelector('.hero-copy'); if (hero) requestAnimationFrame(function () { hero.classList.add('in'); });
  }
  // 모바일(700px 이하)에서는 세부 설명을 접고, 데스크톱에서는 항상 펼쳐 둔다
  function setupFolds() {
    var mq = window.matchMedia('(max-width:700px)');
    // mfold: 모바일에서만 접는다 / fold-all: 모든 화면에서 접어 두고 눌러서 펼친다
    function apply() { document.querySelectorAll('details.mfold:not(.fold-all)').forEach(function (d) { if (mq.matches) d.removeAttribute('open'); else d.setAttribute('open', ''); }); }
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply);
    document.addEventListener('click', function (e) { var sm = e.target.closest && e.target.closest('details.mfold:not(.fold-all) > summary'); if (sm && !mq.matches) e.preventDefault(); });
  }
  function drawStatus() {
    var box = document.getElementById('status-table'); if (!box) return;
    var head = '<thead><tr><th scope="col">마을·구역</th><th scope="col">단계</th><th scope="col">주민 이주</th><th scope="col">건물 철거</th><th scope="col">정비사업</th><th scope="col">기준일</th></tr></thead>';
    var need = function (x) { return /출처 확인 필요/.test(x) ? x.replace('출처 확인 필요', '<em class="need">출처 확인 필요</em>') : x; };
    var body = STATUS.map(function (r) {
      return '<tr><th scope="row"><button type="button" class="st-go" data-v="' + r.v + '"' + (r.z ? ' data-z="' + r.z + '"' : '') + '>' + r.t + '</button></th>' +
        '<td data-k="단계"><span><span class="st-badge s' + r.s + '">' + r.s + ' · ' + STAGES[r.s - 1].name + '</span></span></td>' +
        '<td data-k="주민 이주"><span>' + need(r.move) + '</span></td><td data-k="건물 철거"><span>' + need(r.demo) + '</span></td><td data-k="정비사업"><span>' + need(r.biz) + '</span></td>' +
        '<td data-k="기준일" class="st-src"><span>' + r.date + '</span></td></tr>';
    }).join('');
    box.innerHTML = '<table class="status-tbl">' + head + '<tbody>' + body + '</tbody></table>';
    box.querySelectorAll('.st-go').forEach(function (b) { b.addEventListener('click', function () { selectVillage(b.dataset.v, b.dataset.z); goTo('explore'); }); });
  }
  function drawFactors() {
    var box = document.getElementById('factor-cards'); if (!box) return;
    FACTORS.forEach(function (f, i) {
      var card = h('div', 'factor');
      var btn = h('button', 'factor-q', '<span class="f-ic" aria-hidden="true">' + (f.ic || '') + '</span><b>' + f.t + '</b><span class="f-q">' + f.q + '</span><span class="f-plus" aria-hidden="true">+</span>');
      btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'factor-a-' + i);
      var ans = h('div', 'factor-a', '<p>' + f.a + '</p><p class="f-links">' + f.v.map(function (v) { return '<button type="button" data-v="' + v + '">' + EXPLORE[v].name + ' 보기 →</button>'; }).join('') + '</p>');
      ans.id = 'factor-a-' + i; ans.hidden = true;
      btn.addEventListener('click', function () { var open = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!open)); ans.hidden = open; card.classList.toggle('open', !open); });
      ans.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { selectVillage(b.dataset.v); goTo('explore'); }); });
      card.appendChild(btn); card.appendChild(ans); box.appendChild(card);
    });
  }

  /* ================= 04 나란히 보기 ================= */
  function drawCompare() {
    var stage = document.getElementById('compare-stage'); if (!stage) return;
    var tabs = document.getElementById('compare-tabs'), range = document.getElementById('cmp-range');
    COMPARES.forEach(function (c, i) {
      var b = h('button', null, c.tab); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', function () { tabs.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); showCompare(i); });
      tabs.appendChild(b);
    });
    var setPos = function (v) { stage.style.setProperty('--pos', v + '%'); range.setAttribute('aria-valuetext', '왼쪽 ' + v + '%, 오른쪽 ' + (100 - v) + '%'); };
    range.addEventListener('input', function () { setPos(range.value); });
    showCompare(0); setPos(50);
  }
  // 비교 사진의 마을 이름을 누르면 03 사진 지도에서 그 마을(가능하면 같은 사진)을 연다
  function openVillagePhotoOld(v, z, f) {
    if (!EXPLORE[v]) return;
    selectVillage(v, z);
    var list = currentList(), k = -1;
    list.forEach(function (it, i) { if (k < 0 && it.f === f) k = i; });
    if (k > -1) { ex.i = k; renderMedia(); }
    goTo('explore');
  }
  function showCompare(i) {
    var c = COMPARES[i];
    var after = document.getElementById('cmp-after'); after.src = 'image/' + c.after; after.alt = c.afterAlt;
    document.getElementById('cmp-before').innerHTML = '<img src="image/' + c.before.f + '" alt="' + c.before.alt + '" decoding="async">';
    var lb = function (id, label, v, z, f) {
      var el2 = document.getElementById(id); el2.innerHTML = '';
      var b = h('button', 'cmp-go', '<b>' + label + '</b><span>사진 더 보기 →</span>'); b.type = 'button';
      b.addEventListener('click', function () { openVillagePhoto(v, z, f); });
      el2.appendChild(b);
    };
    lb('cmp-before-label', c.before.label, c.bv, c.bz, c.before.f);
    lb('cmp-after-label', c.afterLabel, c.av, c.az, c.after);
    document.getElementById('cmp-caption').textContent = c.cap;
  }

  /* ================= 스크롤 ================= */
  function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (n) { io.observe(n); });
  }
  function progressAndNav() {
    var bar = document.getElementById('reading-progress'), links = Array.prototype.slice.call(document.querySelectorAll('.zoom-nav a'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }), tick = false;
    function update() {
      var hgt = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.width = (hgt > 0 ? scrollY / hgt * 100 : 0) + '%';
      var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === cur); }); tick = false;
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // 페이지는 항상 표지(맨 위)에서 연다: 주소에 #map 같은 꼬리가 남아 있어도 지우고 맨 위로
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  var userMoved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { once: true, passive: true }); });
  window.addEventListener('load', function () { if (!userMoved) window.scrollTo(0, 0); });
  // 본문 안 이동 링크(#map, #v-…, 메뉴 등)는 주소에 #를 남기지 않고 부드럽게 이동
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip-link')) return;
    var id = a.getAttribute('href').slice(1); if (!id || !document.getElementById(id)) return;
    e.preventDefault(); goTo(id);
  });
  setupHeroVideo();
  drawMap(); drawOriginList(); drawPeriods(); autoStartRoute();
  buildChapters(); buildAtlas();
  setupHouse();
  drawAxis(); axisDemo(); drawStatus(); drawPromises(); setupPromiseUI(); drawFactors(); setupFolds(); setupCards(); setupDefine(); setupZoomables(); setupMotion();
  drawCompare();
  reveal(); progressAndNav();
})();
