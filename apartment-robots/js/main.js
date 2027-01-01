(()=> {
 const progress=document.getElementById('progress');
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight; if(progress) progress.style.width=(max?scrollY/max*100:0)+'%'};
 addEventListener('scroll',update,{passive:true}); update();
 document.querySelectorAll('[data-carousel]').forEach(carousel=>{
   const figures=[...carousel.querySelectorAll('figure')], prev=carousel.querySelector('.carousel-prev'), next=carousel.querySelector('.carousel-next'), count=carousel.querySelector('.carousel-count');
   const step=()=>{const f=carousel.querySelector('figure');return f?f.getBoundingClientRect().width+18:500};
   const current=()=>Math.min(figures.length,Math.max(1,Math.round(carousel.scrollLeft/step())+1));
   const refresh=()=>{if(count)count.textContent=String(current()).padStart(2,'0')+' / '+String(figures.length).padStart(2,'0')};
   prev?.addEventListener('click',()=>carousel.scrollBy({left:-step(),behavior:'smooth'}));
   next?.addEventListener('click',()=>carousel.scrollBy({left:step(),behavior:'smooth'}));
   carousel.addEventListener('scroll',refresh,{passive:true}); refresh();
 });
})();

/* Isometric apartment delivery animation */
(()=>{
 const root=document.querySelector('#robot-simulation'); if(!root)return;
 const food=root.querySelector('#foodRoute'), parcel=root.querySelector('#parcelRoute'), marker=root.querySelector('#robotMarker');
 const play=root.querySelector('.sim-play'), status=root.querySelector('.sim-status'), step=root.querySelector('.sim-step');
 const tabs=[...root.querySelectorAll('.sim-tab')];
 let mode='food', path=food, progress=0, running=false, raf=0, previous=0, visible=false, manual=false, timer=0; const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stageMessages=['물품을 로봇에 싣고 출발합니다.','단지 내 지정 동선을 따라 이동합니다.','공용 배송 거점에서 다음 구간으로 이동합니다.','엘리베이터와 연동해 세대 현관 앞에 도착했습니다.'];
 function render(t){
   const len=path.getTotalLength(), p=path.getPointAtLength(Math.max(0,Math.min(1,t))*len);
   marker.setAttribute('transform',`translate(${p.x} ${p.y})`);
   const n=Math.min(3,Math.floor(t*4));
   status.textContent=stageMessages[n];
   step.textContent=`STEP 0${n+1} / 04`;
 }
 function pause(){running=false;cancelAnimationFrame(raf);play.textContent='▶ 다시 시작';}
 function tick(now){
   if(!running)return;
   if(!previous)previous=now;
   progress+=(now-previous)/1000/10; previous=now;
   if(progress>=1){progress=1;render(progress);pause();status.textContent='배송 완료! 세대 현관 앞에 도착했습니다.';step.textContent='DELIVERED'; if(visible&&!manual&&!reduced)timer=setTimeout(()=>{if(visible&&!manual){tabs.find(b=>b.dataset.route!==(mode)).click();}},1800);return;}
   render(progress);raf=requestAnimationFrame(tick);
 }
 function start(){if(progress>=1)progress=0;running=true;previous=0;play.textContent='Ⅱ 일시정지';raf=requestAnimationFrame(tick);}
 tabs.forEach(btn=>btn.addEventListener('click',()=>{
   pause();mode=btn.dataset.route;progress=0;previous=0;
   tabs.forEach(b=>b.classList.toggle('active',b===btn));
   food.style.display=mode==='food'?'':'none';parcel.style.display=mode==='parcel'?'':'none';
   path=mode==='food'?food:parcel;render(0);
   status.textContent=mode==='food'?'음식 배달 로봇이 상가에서 출발할 준비를 마쳤습니다.':'택배 배송 로봇이 지하 배송센터에서 출발할 준비를 마쳤습니다.';
   step.textContent='READY / 04';play.textContent='▶ 배송 시작'; if(visible&&!manual&&!reduced)start();
 }));
 play.addEventListener('click',()=>{manual=running;clearTimeout(timer);if(running){pause();status.textContent='배송이 일시정지됐습니다.';}else start();});
 root.querySelector('.sim-reset').addEventListener('click',()=>{manual=true;clearTimeout(timer);pause();progress=0;previous=0;render(0);step.textContent='READY / 04';play.textContent='▶ 배송 시작';status.textContent='출발 지점으로 돌아왔습니다. 배송을 시작해보세요.';});
 render(0);
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!manual&&!running&&!reduced){if(progress>=1)progress=0;start();}else if(!visible){clearTimeout(timer);if(running)pause();}},{threshold:0.12});io.observe(root.querySelector('.sim-shell'));
})();

/* Autoplay thumbnails, video lightbox, apartment hotspots and delivery floor cue */
(()=>{
 const vids=[...document.querySelectorAll('video.video-thumbnail')];
 const attempt=v=>{v.muted=true;const p=v.play();if(p?.catch)p.catch(()=>{});};
 if('IntersectionObserver'in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?attempt(e.target):e.target.pause()),{threshold:.18});
  vids.forEach(v=>io.observe(v));
 }else vids.forEach(attempt);
 const modal=document.getElementById('videoModal'), mv=modal?.querySelector('video');
 function openVideo(v){const src=v.querySelector('source')?.src||v.currentSrc;if(!src||!modal)return;mv.src=src;modal.classList.add('open');modal.setAttribute('aria-hidden','false');mv.play().catch(()=>{});}
 vids.forEach(v=>{v.addEventListener('click',()=>openVideo(v));v.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openVideo(v);}})});
 function close(){if(!modal)return;mv.pause();mv.removeAttribute('src');mv.load();modal.classList.remove('open');modal.setAttribute('aria-hidden','true');}
 modal?.querySelector('.video-modal-close')?.addEventListener('click',close);
 modal?.addEventListener('click',e=>{if(e.target===modal)close();});addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const sim=document.getElementById('robot-simulation');if(!sim)return;
 const status=sim.querySelector('.sim-status'),floor=sim.querySelector('#deliveryFloor'),door=sim.querySelector('#homeDoorAnim'),step=sim.querySelector('.sim-step');
 const info={
  shopHotspot:'단지 내 상가: 입주민 주문이 접수되면 상점에서 음식을 로봇 적재함에 싣습니다.',
  hubHotspot:'지하 배송센터: 택배 물품을 로봇에 인계하고 배송 목적지에 따라 분류합니다.',
  hub2Hotspot:'공용 배송 거점: 로봇이 물품을 인계받거나 다음 배송 구간으로 이동하는 중간 거점입니다.',
  liftHotspot:'엘리베이터: 로봇 호출·층 선택·문 열림 연동이 필요합니다. 이 화면은 연동 과정을 시각화한 개념 시뮬레이션입니다.',
  homeHotspot:'세대 현관: 로봇이 지정 층에 도착하면 세대 앞에서 배송 완료를 알립니다.'
 };
 sim.querySelectorAll('.model-hotspot').forEach(h=>{const fn=()=>status.textContent=info[h.id];h.addEventListener('click',fn);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});});

 const elevator=sim.querySelector('#elevatorCabin');
 const robot=sim.querySelector('#robotMarker');
 robot?.addEventListener('click',()=>{
   status.textContent='로봇은 공동현관과 승강기 연동을 거쳐 세대 현관까지 이동합니다. 이 모형은 배송 경로를 설명하는 개념도입니다.'; return;
   
   
 });
 const obs=new MutationObserver(()=>{if(step?.textContent==='DELIVERED'){door?.classList.add('open');elevator?.classList.add('moving');status.textContent=`${floor?.value||8}층 세대 현관 앞 배송 완료! 현관문 열림 연출입니다.`;}else {door?.classList.remove('open');elevator?.classList.remove('moving');}});
 if(step)obs.observe(step,{childList:true,subtree:true,characterData:true});
})();

/* V6: natural scroll reveal, chapter index and reliable muted autoplay */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const revealNodes=[...document.querySelectorAll('.reveal')];
 if(!reduce && 'IntersectionObserver' in window){
   const revealIO=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add('is-visible');revealIO.unobserve(entry.target);}
   }),{threshold:.08,rootMargin:'0px 0px -8% 0px'});
   revealNodes.forEach(el=>revealIO.observe(el));
 }else revealNodes.forEach(el=>el.classList.add('is-visible'));
 // Stagger cards as they enter the viewport
 const cards=[...document.querySelectorAll('.reality-card,.film-card,.gallery figure')];
 if(!reduce && 'IntersectionObserver' in window){
   const cardIO=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting){e.target.classList.add('card-in');cardIO.unobserve(e.target);}
   }),{threshold:.12});
   cards.forEach((el,i)=>{el.style.transitionDelay=(i%4)*90+'ms';cardIO.observe(el);});
 }else cards.forEach(el=>el.classList.add('card-in'));
 // Muted autoplay on view; pause when far away to avoid excessive background playback.
 const videos=[...document.querySelectorAll('video[autoplay]')];
 const play=v=>{v.muted=true;v.defaultMuted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{});};
 if('IntersectionObserver' in window){
   const videoIO=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting)play(e.target);else e.target.pause();
   }),{rootMargin:'180px 0px',threshold:.05});
   videos.forEach(v=>videoIO.observe(v));
 }else videos.forEach(play);
 // Chapter rail follows the section currently on screen.
 const links=[...document.querySelectorAll('.side-index a')];
 const targets=links.map(a=>document.getElementById(a.dataset.target)).filter(Boolean);
 if('IntersectionObserver' in window){
   const navIO=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.dataset.target===e.target.id));}
   }),{rootMargin:'-38% 0px -48% 0px'});
   targets.forEach(t=>navIO.observe(t));
 }
 // Gentle reveal on hero content for first load.
 document.querySelector('.hero')?.classList.add('is-visible');
})();

/* Seoul district editorial tile map — no invented geographic boundaries */
(()=>{
 const root=document.getElementById('apartment-map');if(!root)return;
 const data={
  yeongdeungpo:{region:'서울 · 영등포구',title:'한화 포레나 영등포',desc:'한화건설이 2021년 7월 국내 아파트 최초로 실내 배달로봇 서비스를 시작했다고 발표한 단지입니다. 현재 운영 여부는 확인하지 못했습니다.',tags:['연혁','배송로봇'],chapter:'#timeline'},
  banpo:{region:'서울 · 서초구',title:'반포 래미안 트리니원',desc:'상가와 세대 현관을 연결하는 로봇 친화형 건축 구상.',tags:['R2I','미래 기술'],chapter:'#robot-simulation'},
  apgujeong:{region:'서울 · 강남구',title:'압구정2·3구역',desc:'현대건설이 재건축 사업에 주차로봇 도입을 제안한 곳입니다. 2구역은 단지 내 상가 주차장에 현대위아 발렛 주차로봇을 적용하는 안이 2025년 9월 발표됐으며, 상용화 시기는 정해지지 않았습니다.',tags:['주차로봇','도입 계획'],chapter:'#parking-robot-cases'},
  gocheok:{region:'서울 · 구로구',title:'고척 아이파크',desc:'단지 내·외 상가와 연계한 자율주행 음식 배송로봇. 실제 서비스 운행 및 이용을 취재한 아파트입니다.',tags:['배송로봇','운영 사례'],chapter:'#ch1'},
  raemian:{region:'서울 · 서초구',title:'래미안 리더스원',desc:'엘리베이터 연동 음식 배송이 소개됐지만 취재 당시 로봇을 확인하지 못했습니다. 서비스 현황은 관리 주체의 확인이 필요합니다.',tags:['배송로봇','현장 미확인'],chapter:'#ch2'},
  hoban:{region:'서울 · 서초구',title:'호반써밋 양재',desc:'입주민의 짐을 지하주차장부터 세대 앞까지 운반하는 자율주행 로봇 운영 현장을 취재했습니다.',tags:['화물 운송','현장 확인'],chapter:'#ch1'},
  dh:{region:'서울 · 강남구',title:'디에이치 대치 에델루이',desc:'모빈과 공동 개발한 D2D 자율주행 배송로봇을 적용한 단지다. 배송로봇과 별도로 사족보행 순찰로봇의 실증 기술도 공개됐다.',tags:['D2D 배송','순찰 실증'],chapter:'#ch2'},
  jangwi:{region:'서울 · 성북구',title:'래미안 장위 퍼스트하이',desc:'단지 커뮤니티에 들어선 로봇 바리스타 카페를 확인한 사례입니다.',tags:['로봇 바리스타','커뮤니티'],chapter:'#ch3'},
  songpa:{region:'서울 · 송파구',title:'송파한양2차 재건축',desc:'HL로보틱스와 HDC현대산업개발이 2025년 파키(PARKIE) 적용 업무협약을 발표했습니다. 최종 설계·설치 확정 여부는 미확인입니다.',tags:['주차로봇','MOU','확정 여부 확인 필요'],chapter:'#parking-robot-cases'}
 };
 const title=root.querySelector('#mapTitle'),desc=root.querySelector('#mapDesc'),region=root.querySelector('#mapRegion'),
       tags=root.querySelector('#mapTags'),go=root.querySelector('#mapGo'),results=root.querySelector('#district-result-list');
 const activeDistricts={
  '구로구':['gocheok'],'서초구':['hoban','raemian','banpo'],'강남구':['dh','apgujeong'],'영등포구':['yeongdeungpo'],
  '성북구':['jangwi'],'송파구':['songpa']
 };
 let lastPlace=null;
 function renderPlace(id){
  const d=data[id];if(!d)return;lastPlace=id;
  title.textContent=d.title;desc.textContent=d.desc;region.textContent=d.region;go.href=d.chapter;
  tags.replaceChildren();d.tags.forEach(t=>{const tag=document.createElement('span');tag.textContent=t;tags.append(tag);});
  root.querySelectorAll('.district-cell').forEach(b=>b.classList.toggle('selected',b.dataset.district===d.region.split(' · ').at(-1)));
 }
 function chooseDistrict(name){
  const ids=activeDistricts[name]||[];
  results.replaceChildren();
  if(!ids.length){
   title.textContent=name;region.textContent='SEOUL / 25 GU';
   desc.textContent='이번 기사에서는 이 자치구의 아파트 사례를 다루지 않습니다. 확인되지 않은 곳을 임의로 표시하지 않았습니다.';
   tags.replaceChildren();go.style.display='none';
  }else{
   go.style.display='inline-flex';
   ids.forEach((id,i)=>{
    const b=document.createElement('button');b.type='button';
    b.className='district-result-item'+(!i?' selected':'');
    b.textContent=data[id].title+' →';
    b.addEventListener('click',()=>{renderPlace(id);results.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));});
    results.append(b);
   });
   renderPlace(ids[0]);
  }
  root.querySelectorAll('.district-cell').forEach(b=>b.classList.toggle('selected',b.dataset.district===name));
 }
 root.querySelectorAll('.district-cell').forEach(b=>{b.addEventListener('click',()=>chooseDistrict(b.dataset.district));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseDistrict(b.dataset.district);}});});
 chooseDistrict('서초구');
})();

/* Click-to-explore future apartment cutaway */
(()=>{
 const root=document.getElementById('future-cutaway');if(!root)return;
 const data={
  parking:{status:'실증·시범운영',color:'pilot',eyebrow:'01 / PARKING ROBOT',title:'주차로봇 · AI 주차관제',desc:'운전자가 입차 구역에서 내리면 얇은 로봇 두 대가 차량 하부로 들어가 바퀴를 들어 올리고 빈 주차면으로 옮긴다. 출차는 키오스크나 세대 월패드로 호출하는 방식이다.',tags:['힐스테이트 더웨이브시티','시흥 공동주택 실증','차량 리프팅·자동 이송','AI 관제'],source:'자료: 현대자동차그룹 공식 보도자료·저널(2026.10.30, 11.06). 아파트 내 로봇 운영은 2026.9.7~10.30 진행된 실증으로, 상시 서비스 운영과 구분.',link:'https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-group-apartment-parking-robot-demonstration',video:''},
  delivery:{status:'도입 사례 확인',color:'live',eyebrow:'02 / DELIVERY & BUILDING LINK',title:'공동현관·복도·엘리베이터',desc:'로봇이 공동현관 자동문과 연동한 뒤 승강기를 호출하고 목적층으로 이동해 세대 현관 앞에 도착한다. 현대건설은 모빈과 공동 개발한 D2D 배송로봇에 무인 승하차·자동 호출 기능을 적용했다.',tags:['고척 아이파크','래미안 리더스원','디에이치 대치 에델루이','승강기·자동문 연동'],source:'자료: 현대건설 2025.01.14 D2D 배송 공식 발표. 아래 그림은 이동 원리를 단순화한 개념도이며 실제 단지 배치와는 다르다.',link:'https://newsroom.hdec.kr/kr/newsroom/news_view.aspx?NewsListType=news_list&NewsSeq=1199&NewsType=BRAND',video:'<div class="lift-explain" role="img" aria-label="공동현관 자동문 통과, 승강기 호출 및 탑승, 세대 현관 도착 순서"><div class="lift-scene"><div class="lift-door"><i></i><i></i></div><div class="lift-shaft"><div class="lift-cab"><i></i><i></i></div></div><div class="lift-home"><i></i></div><div class="lift-bot"><i></i></div></div><ol><li>공동현관 통과</li><li>승강기 호출·이동</li><li>세대 현관 도착</li></ol><small>승강기 연동 배송 원리 · 개념 애니메이션</small></div>'},
  community:{status:'도입 발표 확인',color:'live',eyebrow:'03 / COMMUNITY & SMART FARM',title:'로봇 바리스타 · AI 스마트팜',desc:'커뮤니티에서는 로봇 바리스타가 음료를 만들고, 스마트팜은 빛·온도·습도 등 재배 환경을 제어해 작물을 기른다. AI 체형 분석·동작 인식 운동 코칭도 주거 서비스로 확장되고 있다. 스마트팜과 헬스케어는 로봇 자체라기보다 AI·자동화 설비에 해당한다.',tags:['래미안 장위 퍼스트하이','힐스테이트 봉담 H 클린팜','H 헬시플레져','커뮤니티 생활서비스'],source:'자료: 현대건설 H 시리즈 공식 발표(2024.11.04). 힐스테이트 봉담 적용 발표 기준이며 현재 가동 여부는 별도 확인 필요.',link:'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000163966',video:'<video autoplay muted loop playsinline controls poster="image/coffee-selected-poster.jpg"><source src="video/coffee-selected.mp4" type="video/mp4"></video>'},
  smartfarm:{status:'공식 도입 발표 확인 · 현재 가동 여부 별도 확인',color:'live',eyebrow:'03B / SMART FARM & WELLNESS',title:'AI 스마트팜 · 헬스케어 미러',desc:'스마트팜은 센서와 자동제어를 이용해 빛·온도·습도 등 재배 환경을 관리하는 설비다. AI 헬스케어 미러와 운동 코칭 시스템은 거주자의 신체 상태·동작을 분석해 건강관리 정보를 제공하는 방향으로 확장될 수 있다. 이들 기술은 로봇과 구분되는 AI·스마트 설비다.',tags:['힐스테이트 봉담 H 클린팜','AI 재배환경 제어','스마트 헬스케어 미러','AI 운동 코칭'],source:'자료: 현대건설 H 시리즈 공식 발표 및 LH 스마트건설 엑스포 전시 취재. H 클린팜은 도입 발표 사례이며 현재 가동 여부는 별도 확인 필요. 스마트 헬스케어 미러는 전시 기술로 실제 단지 운영과 구분.',link:'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000163966',video:'<div class="motion-smartfarm"><div class="smartfarm-rack"><i></i><i></i><i></i><i></i></div><div class="health-mirror"><b>WELLNESS AI</b><span>POSTURE · HEART · MOTION</span><em>●</em></div><small>재배환경 자동 제어 · AI 건강정보 시각화 / 개념 애니메이션</small></div>'},

  outdoor:{status:'운영 사례·미래 후보 혼재',color:'future',eyebrow:'04 / OUTDOOR & MOBILITY',title:'단지 외부 · 조경 · DRT',desc:'단지 외부에서는 자율주행 배송·순찰·화물 운송로봇이 이동할 수 있다. DRT는 이용자가 호출하면 수요에 맞춰 이동 서비스를 제공하는 교통체계로, 논문은 공동주택 내 호출형 이동 서비스와 승하차 공간·이동 동선을 제안한다. 조경 관리로봇은 추가 검토가 필요한 확장 후보이다.',tags:['호반써밋 양재 화물운송','뉴비 순찰로봇','DRT 연구 제안','조경 관리로봇은 후보 기술'],source:'자료: 2026년 대한건축학회 추계학술발표대회 논문집 「서비스 로봇 운영을 고려한 공동주택 공간 설계 제안」 표 3·4 및 본 기사 취재.',link:'https://www.hyundaimotorgroup.com/ko/news/CONT0000000000163966',video:'<video autoplay muted loop playsinline controls poster="image/hoban-selected-poster.jpg"><source src="video/hoban-selected.mp4" type="video/mp4"></video>'},
  recycle:{status:'설치 발표·현장 확인',color:'live',eyebrow:'05 / RESOURCE CIRCULATION',title:'재활용 회수기·스마트 의류 수거함',desc:'힐스테이트 봉담의 H 업사이클링은 페트병을 판별하고 앱 포인트를 적립한다. 디에이치 대치 에델루이의 오터리는 의류 수거와 검수 후 보상을 연결한다.',tags:['힐스테이트 봉담','디에이치 대치 에델루이','AI 재활용품 회수','IoT 의류 수거'],source:'자료: 현대건설 공식 발표(2024.11.03), 현장 취재 및 페이옷 공식 자료.',link:'https://m.hdec.kr/kr/newsroom/news_view.aspx?NewsListType=news_clist&NewsSeq=1160&NewsType=LATEST',video:'<div class="motion-recycle"><div class="recycle-bin">H 업사이클링<span>AI RECYCLE</span></div><div class="recycle-item">♻</div><small>페트병 투입 → AI 인식·회수 / 개념 애니메이션</small></div>'},
  home:{status:'미래·연구·개념',color:'future',eyebrow:'06 / IN-HOME AI',title:'세대 내부 AI 홈서비스',desc:'AI 홈 어시스턴트와 돌봄로봇, 에너지 관리, 냉난방·환기 제어가 하나의 스마트홈 체계로 연결될 수 있다. 가정용 휴머노이드 로봇은 가사 보조 가능성이 거론되는 확장 후보이며, 아파트 보편적 운영 사례로 확인된 것은 아니다. 에너지·공조 제어는 로봇이 아니라 스마트 설비다.',tags:['AI 홈 어시스턴트','AI 돌봄로봇','에너지·공조 제어','가정용 휴머노이드(미래 후보)'],source:'미래 주거 기술의 가능성을 설명하는 개념 분류. 개별 제품·단지의 실제 도입을 의미하지 않음.',link:'https://www.hyundaimotorgroup.com/ko/news/human-centric-ai-robotics-ecosystem-strategy',video:'<div class="motion-home"><div class="home-panel">HOME AI <b>22.0°</b><span>실내 환경 자동 조절</span></div><div class="home-bot">●</div><small>홈 어시스턴트·스마트 설비 연동 / 개념 애니메이션</small></div>'},
  control:{status:'전시·개발·미래 기술',color:'future',eyebrow:'07 / PHYSICAL AI CONTROL',title:'관리사무소 · 피지컬 AI 통합관제',desc:'여러 로봇의 위치·배터리·작업 상태를 한곳에서 관리하고, AI CCTV 이상행동·화재 감지와 시설물 예지보전을 연결하는 통합관제 구상이다. LH가 소개한 레미·아르고스와 피지컬 AI 관제 기술은 전시·개발 기술로, 실제 단지 상용 운영과 구분한다.',tags:['LH 레미 · AI 홈로봇','아르고스 · 자율순찰','다중 로봇 관제','AI CCTV·화재·예지보전'],source:'자료: LH 미래 주거기술 전시 취재 및 본 기사 현장 촬영. 세부 기능의 단지 적용은 확인되지 않음.',link:'https://www.lh.or.kr/',video:'<video autoplay muted loop playsinline controls poster="image/lh-control-selected-poster.jpg"><source src="video/lh-control-selected.mp4" type="video/mp4"></video>'}
 };
 const $=id=>root.querySelector('#'+id);
 function select(key){const d=data[key];if(!d)return;
  root.querySelectorAll('.cutaway-pin').forEach(b=>b.classList.toggle('active',b.dataset.tech===key));
  $('techStatusDot').className='key '+d.color;$('techStatus').textContent=d.status;$('techEyebrow').textContent=d.eyebrow;$('techTitle').textContent=d.title;$('techDescription').textContent=d.desc;$('techSource').textContent=d.source;$('techLink').href=d.link;
  $('techList').innerHTML='';d.tags.forEach(t=>{const el=document.createElement('span');el.textContent=t;$('techList').append(el)});
  $('techVideo').innerHTML=d.video||'';$('techVideo').hidden=!d.video;$('techMotion').style.display=d.video?'none':'flex';
  $('techLink').textContent='공식 자료·관련 사례 보기 ↗';
 }
 root.querySelectorAll('.cutaway-pin').forEach(b=>b.addEventListener('click',()=>select(b.dataset.tech)));
 select('parking');
})();



/* Gocheok: one-way robot route, one-way elevator rise, automatic replay. */
(()=>{
 const root=document.getElementById('gocheok-delivery-model');if(!root)return;
 const route=root.querySelector('#gocheokRoute'),robot=root.querySelector('#gocheokRobot'),
 status=root.querySelector('.gocheok-status-text'),step=root.querySelector('.gocheok-step'),
 replay=root.querySelector('.gocheok-replay');
 if(!route||!robot||!status||!step)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const messages=[
  '아이파크몰에서 음식 픽업 · 로봇이 출발 준비를 마쳤습니다.',
  '단지 내 보행 동선을 따라 아파트로 이동 중입니다.',
  '공동현관 앞에 도착했습니다. 자동문을 통과합니다.',
  '승강기 탑승 완료 · 목적 층까지 한 방향으로 상승합니다.',
  '세대 현관 앞 도착 · 입주민에게 배송 완료 알림을 보냅니다.'
 ];
 const phase=[...root.querySelectorAll('[data-phase]')];
 let raf=0,timer=0,prev=0,progress=0,visible=false;
 const length=route.getTotalLength();
 function draw(p){
  const point=route.getPointAtLength(Math.min(1,Math.max(0,p))*length);
  robot.setAttribute('transform',`translate(${point.x} ${point.y})`);
  let idx=p<.07?0:p<.68?1:p<.76?2:p<.91?3:4;
  status.textContent=messages[idx];
  step.textContent=p>=1?'DELIVERED':`STEP 0${idx+1} / 05`;
  phase.forEach((el,i)=>el.classList.toggle('current',idx===i));
 }
 function stop(){cancelAnimationFrame(raf);clearTimeout(timer);raf=0;timer=0;prev=0;}
 function tick(now){
  if(!visible)return;
  if(!prev)prev=now;
  progress+=(now-prev)/12500;
  prev=now;
  draw(Math.min(progress,1));
  if(progress>=1){timer=setTimeout(()=>{if(visible)start()},2300);return;}
  raf=requestAnimationFrame(tick);
 }
 function start(){stop();progress=0;draw(0);if(reduced){draw(1);return;}raf=requestAnimationFrame(tick);}
 replay?.addEventListener('click',()=>{visible=true;start()});
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting&&!visible){visible=true;start();}
   else if(!e.isIntersecting&&visible){visible=false;stop();}
  }),{threshold:.15}).observe(root);
 }else{visible=true;start();}
})();
 document.querySelectorAll('[data-rail]').forEach(b=>b.addEventListener('click',()=>{const t=b.closest('.timeline-section').querySelector('.history-rail');t.scrollBy({left:Number(b.dataset.rail)*t.firstElementChild.offsetWidth,behavior:'smooth'});}));document.querySelectorAll('[data-slide]').forEach(b=>b.addEventListener('click',()=>{const t=b.closest('.v20-gallery').querySelector('.v20-track');t.scrollBy({left:Number(b.dataset.slide)*(t.clientWidth+18),behavior:'smooth'});}));

/* V22 scroll-triggered motion, reliable silent auto video, responsive carousel labels */
(()=>{
  const ready=()=> {
    const targets=[...document.querySelectorAll('.rail-year,.chapter .case,.chapter .complex-card,.future-tech-block,.future-collection-card,.robot-sim,.gocheok-model-wrap,.cutaway-layout')];
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      targets.forEach(el=>el.classList.add('motion-reveal'));
      document.documentElement.classList.add('motion-enabled');
      if('IntersectionObserver' in window){
        const io=new IntersectionObserver(entries=>entries.forEach(e=>{
          if(e.isIntersecting){e.target.classList.add('motion-visible');io.unobserve(e.target);}
        }),{threshold:.06,rootMargin:'0px 0px -5% 0px'});
        targets.forEach(el=>io.observe(el));
      }else targets.forEach(el=>el.classList.add('motion-visible'));
    }else targets.forEach(el=>el.classList.add('motion-visible'));
    document.querySelectorAll('video').forEach(v=>{
      v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');
      const start=()=>{const promise=v.play();if(promise&&promise.catch)promise.catch(()=>{});};
      if('IntersectionObserver' in window){
        const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
          if(e.isIntersecting)start();else v.pause();
        }),{threshold:.08,rootMargin:'100px 0px'});
        obs.observe(v);
      }else start();
    });
    document.querySelectorAll('.v20-gallery').forEach(g=>{
      const track=g.querySelector('.v20-track'),label=g.querySelector('.v20-controls span');
      if(!track||!label)return;
      const total=track.children.length;
      const set=()=>{const children=[...track.children];const left=track.scrollLeft;let index=0,best=Infinity;children.forEach((el,i)=>{const d=Math.abs(el.offsetLeft-left);if(d<best){best=d;index=i;}});index=Math.min(total-1,Math.max(0,index));label.textContent=`${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')} · 좌우로 넘겨 보기`;};
      track.addEventListener('scroll',set,{passive:true});set();
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();


/* V22 first revision: reveal text as the reader scrolls and auto-advance the DH Daechi robot gallery. */
(()=>{
 const init=()=>{
   const textNodes=[...document.querySelectorAll(
     '.chapter .section > .label,.chapter .section > h2,.chapter .chapter-dek,'+
     '.chapter .case-copy > .eyebrow,.chapter .case-copy > h3,.chapter .case-copy > p,'+
     '.chapter .case-copy > .status,.chapter .case-copy > .note,.chapter .robot-facts,'+
     '.cutaway-heading > *,.cutaway-legend,.cutaway-detail > *,.cutaway-caveat,'+
     '.parking-feature-intro > *,.parking-complex-card .complex-meta > *,'+
     '.sejong-model-head > *,.sejong-route-legend,.sejong-patrol-model .model-disclaimer,'+
     '.chapter .complex-meta,.chapter .v20-track figcaption'
   )];
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!reduced && 'IntersectionObserver' in window){
     const io=new IntersectionObserver(entries=>entries.forEach(e=>{
       if(e.isIntersecting){e.target.classList.add('text-visible');io.unobserve(e.target);}
     }),{threshold:.08,rootMargin:'0px 0px -3% 0px'});
     textNodes.forEach((el,i)=>{el.classList.add('text-reveal');el.style.transitionDelay=`${Math.min(i%4,3)*70}ms`;io.observe(el);});
   }else textNodes.forEach(el=>el.classList.add('text-visible'));
   document.querySelectorAll('.unified-dh').forEach(g=>{
     const track=g.querySelector('.v20-track');
     if(!track || track.children.length<2) return;
     let index=0, timer=null, inView=false, paused=false;
     const step=()=>{if(paused||!inView)return;index=(index+1)%track.children.length;track.scrollTo({left:index*(track.clientWidth+18),behavior:'smooth'});};
     const sync=()=>{index=Math.min(track.children.length-1,Math.max(0,Math.round(track.scrollLeft/(track.clientWidth+18))));};
     const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
     const start=()=>{stop();if(inView&&!paused&&!reduced)timer=setInterval(step,5200);};
     track.addEventListener('scroll',()=>{sync();},{passive:true});
     g.addEventListener('pointerenter',()=>{paused=true;stop();});
     g.addEventListener('pointerleave',()=>{paused=false;start();});
     g.addEventListener('focusin',()=>{paused=true;stop();});
     g.addEventListener('focusout',()=>{paused=false;start();});
     g.querySelectorAll('[data-slide]').forEach(btn=>btn.addEventListener('click',()=>{paused=true;stop();setTimeout(()=>{paused=false;sync();start();},6500);}));
     if('IntersectionObserver' in window){
       const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)start();else stop();},{threshold:.2});
       observer.observe(g);
     }else{inView=true;start();}
   });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* Geographic Seoul 25 district map. Government KOSTAT 2013 boundaries
   (open geodata transcription). Fail-safe: retain built-in offline map. */
(()=>{
 const root=document.getElementById('apartment-map');
 if(!root)return;
 const original=root.querySelector('svg.seoul-geography');
 if(!original)return;
 const source='data/seoul-districts.json';
 const pins={
  '성북구':['래미안 장위 퍼스트하이'],
  '구로구':['고척 아이파크'],
  '서초구':['호반써밋 양재','래미안 리더스원','반포 래미안 트리니원'],
  '강남구':['디에이치 대치 에델루이','압구정 재건축'],
  '영등포구':['한화 포레나 영등포'],
  '송파구':['송파한양2차 · 도입 제안']
 };
 const ns='http://www.w3.org/2000/svg';
 const make=(tag,attributes={})=>{
   const el=document.createElementNS(ns,tag);
   Object.entries(attributes).forEach(([k,v])=>el.setAttribute(k,String(v)));
   return el;
 };
 function render(data){
  if(!data?.features||data.features.length!==25)return;
  const rings=data.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates[0]]:f.geometry.coordinates.map(p=>p[0]));
  const points=rings.flat();
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const screenX=x=>45+(x-minX)/(maxX-minX)*890;
  const screenY=y=>45+(maxY-y)/(maxY-minY)*670;
  const map=make('svg',{viewBox:'0 0 980 760',class:'seoul-real-map',role:'img','aria-label':'서울 25개 자치구 경계 지도 및 아파트 취재 위치'});
  map.append(make('rect',{x:0,y:0,width:980,height:760,rx:20,fill:'#eae9dd'}));
  const shapeGroup=make('g',{class:'real-map-shapes'});
  const pinGroup=make('g',{class:'real-map-pins'});
  data.features.forEach((f,i)=>{
    const name=f.properties.name;
    const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
    let d='', pts=[];
    for(const poly of polys){
     for(const ring of poly){
      if(!ring.length)continue;
      d+=ring.map((p,i)=>(i?'L':'M')+screenX(p[0]).toFixed(1)+' '+screenY(p[1]).toFixed(1)).join(' ')+' Z ';
      pts.push(...ring);
     }
    }
    const active=Boolean(pins[name]);
    const group=make('g',{class:'real-district'+(active?' has-story':''),'data-district':name,tabindex:0,role:'button','aria-label':name+(active?' · 취재 사례 있음':'')});
    group.append(make('path',{d}));
    const cx=pts.reduce((a,p)=>a+p[0],0)/pts.length;
    const cy=pts.reduce((a,p)=>a+p[1],0)/pts.length;
    const tx=screenX(cx),ty=screenY(cy);
    const label=make('text',{x:tx,y:ty,'text-anchor':'middle',class:'real-district-name'});label.textContent=name;group.append(label);
    const click=()=>{
      original.querySelectorAll('.district-cell').forEach(cell=>{
       if(cell.dataset.district===name){cell.dispatchEvent(new MouseEvent('click',{bubbles:true}));}
      });
      map.querySelectorAll('.real-district').forEach(cell=>cell.classList.toggle('selected',cell===group));
    };
    group.addEventListener('click',click);
    group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click();}});
    shapeGroup.append(group);
    if(active){
     const pinOffsets={
      '성북구':[34,-42],
      '영등포구':[34,-38],
      '구로구':[34,-36],
      '서초구':[34,-36],
      '강남구':[32,-42],
      '송파구':[34,-38]
     };
     const [dx,dy]=pinOffsets[name]||[30,-36];
     const px=tx+dx, py=ty+dy;
     const ring=make('g',{class:'map-place-pin',role:'button',tabindex:0,'aria-label':name+' · '+pins[name].length+'곳 · '+pins[name].join(', ')});
     ring.append(make('circle',{cx:px,cy:py,r:18,class:'pin-halo'}));
     ring.append(make('circle',{cx:px,cy:py,r:13,class:'pin-middle'}));
     const count=make('text',{x:px,y:py+4,'text-anchor':'middle',class:'pin-count'});
     count.textContent=String(pins[name].length);ring.append(count);
     const title=make('title');title.textContent=pins[name].join(' · ');ring.append(title);
     ring.addEventListener('click',e=>{e.stopPropagation();click();});
     ring.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click();}});
     pinGroup.append(ring);
    }
  });
  map.append(shapeGroup,pinGroup);
  // Build a clear editorial pin key outside the geographic drawing.
  const box=document.createElement('div');box.className='real-map-wrap';box.append(map);
  const legend=document.createElement('div');legend.className='real-map-legend';legend.innerHTML='<span><i></i> 취재·발표 단지 위치</span><span>동그라미를 누르면 오른쪽에 아파트와 로봇 정보가 표시됩니다.</span>';
  box.append(legend);
  original.before(box);
  original.classList.add('replaced-map-offline');
  const stamp=root.querySelector('.district-board-header>span:first-child');
  if(stamp)stamp.textContent='SEOUL · 25 DISTRICTS / GEOGRAPHIC MAP';
 }
 fetch(source).then(r=>{if(!r.ok)throw Error('map fetch');return r.json()}).then(render).catch(()=>{original.classList.add('offline-map-visible');});
})();


// Sejong smart-city patrol route view: day / night / combined route toggles.
(function(){
  const models=document.querySelectorAll('.sejong-patrol-model');
  models.forEach(model=>{
    const scene=model.querySelector('.sejong-3d-scene');
    const buttons=model.querySelectorAll('[data-patrol-mode]');
    if(!scene||!buttons.length)return;
    buttons.forEach(button=>{
      button.addEventListener('click',()=>{
        const mode=button.dataset.patrolMode||'day';
        scene.dataset.mode=mode;
        buttons.forEach(item=>{
          const active=item===button;
          item.classList.toggle('active',active);
          item.setAttribute('aria-pressed',active?'true':'false');
        });
      });
    });
    const initial=Array.from(buttons).find(button=>button.dataset.patrolMode===scene.dataset.mode)||buttons[0];
    buttons.forEach(button=>button.setAttribute('aria-pressed',button===initial?'true':'false'));
  });
})();


// Mobility integrated route model: filter medium-speed and low-speed shuttle routes.
(function(){
  document.querySelectorAll('.mobility-network-model').forEach(model=>{
    const scene=model.querySelector('.mobility-network-scene');
    const buttons=model.querySelectorAll('button[data-mobility-mode]');
    if(!scene||!buttons.length)return;
    buttons.forEach(button=>{
      button.addEventListener('click',()=>{
        const mode=button.dataset.mobilityMode||'both';
        scene.dataset.mobilityMode=mode;
        buttons.forEach(item=>{
          const active=item===button;
          item.classList.toggle('active',active);
          item.setAttribute('aria-pressed',active?'true':'false');
        });
      });
    });
    const initial=Array.from(buttons).find(button=>button.dataset.mobilityMode===scene.dataset.mobilityMode)||buttons[0];
    buttons.forEach(button=>button.setAttribute('aria-pressed',button===initial?'true':'false'));
  });
})();

(function(){
 const nodes=document.querySelectorAll('#siheung-parking-field .parkie-head,#siheung-parking-field .parkie-videos>div,#siheung-parking-field .parkie-field,#siheung-parking-field .parkie-facts,#siheung-parking-field .parkie-guide,.sejong-official-reference,.sejong-mobility-reference');
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:.25,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,easing:'ease-out'});io.unobserve(e.target);}}),{threshold:.08});
 nodes.forEach(n=>io.observe(n));
})();

/* V22 10th revision: visible-by-default scroll animation for new sections. */
(()=>{
 const start=()=>{
   if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const once=new IntersectionObserver(es=>es.forEach(e=>{
     if(!e.isIntersecting)return;
     e.target.classList.add('h-enter');once.unobserve(e.target);
   }),{threshold:.1});
   document.querySelectorAll('#ch5 .smartfarm-heading > *,#ch5 .h-farm-copy > *,#ch5 .h-farm-process h5,#ch5 .h-resource-story .future-section-heading > *,#ch5 .h-resource-copy > *,#ch5 .h-real-photo figcaption,#ch5 .h-resource-note').forEach(e=>once.observe(e));
   const loop=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('h-flow-active',e.isIntersecting)),{threshold:.1});
   document.querySelectorAll('#ch5 .h-flow').forEach(e=>loop.observe(e));
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* V22 11: keep LH text visible by default, reveal on scroll. */
(()=>{
 const start=()=>{
  if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(es=>es.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('h-enter');observer.unobserve(e.target);}
  }),{threshold:.08});
  document.querySelectorAll('.lh-exp-head > *, .lh-exp-copy > *, .lh-exp-secondary h4, .lh-exp-secondary p, .lh-modular-note h4, .lh-modular-note p').forEach(el=>observer.observe(el));
 };if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* Animated history stage. Text and links come from the .rail-year articles in index.html. */
(()=>{
 const section=document.getElementById('timeline');
 const cards=[...(section?.querySelectorAll('.history-rail .rail-year')||[])];
 if(!cards.length)return;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const bot=(x,y,s=1,cls='')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><rect x="-26" y="-46" width="52" height="38" rx="9" fill="#fff" stroke="#385345" stroke-width="3"/><rect x="-19" y="-38" width="38" height="14" rx="7" fill="#26342b"/><circle cx="-8" cy="-31" r="3" fill="#c9ee7b"/><circle cx="8" cy="-31" r="3" fill="#c9ee7b"/><circle cx="-14" cy="-6" r="7" fill="#26342b"/><circle cx="14" cy="-6" r="7" fill="#26342b"/></g></g>`;
 const tower=(x,y,w,h,c='#fff')=>{let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#8ea392" stroke-width="2"/>`;for(let r=y+16;r<y+h-28;r+=28)for(let q=x+14;q<x+w-20;q+=26)s+=`<rect x="${q}" y="${r}" width="13" height="15" rx="2" fill="#bdd0c0"/>`;return s};
 const ground='<rect y="300" width="520" height="60" fill="#c6d3c1"/>';
 const wrap=s=>`<svg viewBox="0 0 520 360" aria-hidden="true">${s}</svg>`;
 const scenes=[
  // 2020: a proposal, so everything is drawn as a dashed plan
  `${ground}<g fill="none" stroke="#6d8a75" stroke-width="3" class="a a-dash"><rect x="70" y="90" width="380" height="210" rx="10"/><path d="M330 300V170h80v130"/></g><g class="a a-blink" opacity=".8">${bot(210,300,1.7)}</g><g class="a a-pop"><path d="M232 112h112a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12h-78l-22 20v-20h-12a12 12 0 0 1-12-12v-44a12 12 0 0 1 12-12z" fill="#385345"/><g fill="#fff"><circle cx="262" cy="146" r="6"/><circle cx="288" cy="146" r="6"/><circle cx="314" cy="146" r="6"/></g></g>`,
  // 2021: indoor delivery by lift
  `${ground}<rect x="90" y="44" width="340" height="256" rx="8" fill="#f8faf5" stroke="#8ea392" stroke-width="2"/><path d="M90 182H300M390 182h40" stroke="#8ea392" stroke-width="3"/><rect x="300" y="44" width="90" height="256" fill="#d3dfd2"/><path d="M345 44v256" stroke="#9db2a1" stroke-width="2"/><rect x="130" y="102" width="52" height="80" rx="3" fill="#8aa891"/><circle cx="172" cy="144" r="3" fill="#fff"/><rect x="130" y="220" width="52" height="80" rx="3" fill="#b9cbb9"/><g class="a a-lift"><rect x="306" y="210" width="78" height="90" rx="4" fill="#fbfff4" stroke="#385345" stroke-width="3"/>${bot(345,297,1.15)}</g>`,
  // 2023: outdoor sidewalk travel
  `<circle cx="430" cy="70" r="26" fill="#f0dfa0"/>${tower(330,110,110,190,'#eef3ea')}${ground}<rect y="312" width="520" height="22" fill="#eef1e9"/><g fill="#7f9f82"><circle cx="80" cy="236" r="34"/><circle cx="270" cy="246" r="26"/><rect x="76" y="260" width="8" height="42" fill="#7d6b55"/><rect x="267" y="264" width="7" height="38" fill="#7d6b55"/></g><g transform="translate(40 0)"><rect x="118" y="196" width="6" height="106" fill="#5d7465"/><circle cx="121" cy="184" r="25" fill="#2f6db0"/>${bot(121,197,.5)}</g>${bot(130,322,1.35,'a a-walk')}`,
  // 2024: shop to apartment
  `${ground}<rect x="44" y="190" width="130" height="110" rx="5" fill="#fff" stroke="#8ea392" stroke-width="2"/><path d="M36 190h146l-12-34H48z" fill="#d59a4b"/><rect x="62" y="216" width="50" height="40" rx="3" fill="#bdd0c0"/><rect x="124" y="222" width="34" height="78" rx="3" fill="#8aa891"/>${tower(370,70,112,230)}<path d="M120 326H430" stroke="#385345" stroke-width="4" fill="none" class="a a-dash"/>${bot(160,326,1.3,'a a-walk')}`,
  // 2025: to the household door
  `${ground}<rect x="60" y="50" width="400" height="250" rx="8" fill="#f8faf5" stroke="#8ea392" stroke-width="2"/><rect x="316" y="104" width="96" height="196" fill="#f3dd9a"/><g class="a a-door"><rect x="316" y="104" width="96" height="196" rx="3" fill="#4d7a5f"/><circle cx="398" cy="208" r="5" fill="#fff"/></g><rect x="316" y="104" width="96" height="196" fill="none" stroke="#385345" stroke-width="4"/><rect x="428" y="180" width="16" height="26" rx="3" fill="#385345"/>${bot(150,300,1.6,'a a-arrive')}`,
  // 2026: parking robot lifts the car
  `<rect width="520" height="300" fill="#dbe4d8"/>${ground}<g fill="#b9c8b8"><rect x="40" y="0" width="34" height="300"/><rect x="446" y="0" width="34" height="300"/></g><rect x="20" y="60" width="480" height="10" fill="#c9d5c7"/><path d="M100 330H420" stroke="#f3f7ee" stroke-width="5"/><g class="a a-car"><path d="M118 262c0-22 14-30 44-34l42-38c8-7 16-9 28-9h72c14 0 22 4 31 13l32 34c30 4 42 12 42 34v18H118z" fill="#fff" stroke="#385345" stroke-width="3"/><path d="M190 226l28-26c5-4 9-5 16-5h22v31zM268 195h34c9 0 14 2 20 8l22 23h-76z" fill="#a9c1c6"/><circle cx="184" cy="280" r="25" fill="#26342b"/><circle cx="184" cy="280" r="10" fill="#cfd8cb"/><circle cx="352" cy="280" r="25" fill="#26342b"/><circle cx="352" cy="280" r="10" fill="#cfd8cb"/></g><g class="a a-under"><rect x="146" y="294" width="244" height="13" rx="6" fill="#385345"/><g fill="#c9ee7b"><rect x="156" y="298" width="20" height="4" rx="2"/><rect x="360" y="298" width="20" height="4" rx="2"/></g></g>`
 ];
 const el=(t,c,h='')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
 const root=el('div','hs');root.style.setProperty('--n',cards.length);root.setAttribute('role','group');root.setAttribute('aria-label',section.querySelector('.history-rail').getAttribute('aria-label'));
 const track=el('div','hs-track',`<div class="hs-line"><div class="hs-fill"></div><div class="hs-bot"><svg viewBox="-30 -50 60 52" aria-hidden="true"><rect x="-26" y="-46" width="52" height="36" rx="9" fill="#fff" stroke="#385345" stroke-width="3"/><rect x="-19" y="-38" width="38" height="14" rx="7" fill="#26342b"/><circle cx="-8" cy="-31" r="3" fill="#c9ee7b"/><circle cx="8" cy="-31" r="3" fill="#c9ee7b"/><g class="hs-wheel"><circle cx="-14" cy="-6" r="7" fill="#26342b"/><path d="M-19-6h10" stroke="#cfd8cb" stroke-width="2"/></g><g class="hs-wheel"><circle cx="14" cy="-6" r="7" fill="#26342b"/><path d="M9-6h10" stroke="#cfd8cb" stroke-width="2"/></g></svg></div></div>`);
 const panels=el('div','hs-panels'),botEl=track.querySelector('.hs-bot');
 const years=[],views=[];
 cards.forEach((c,i)=>{
  const year=c.querySelector('.rail-date').textContent,y=el('button','hs-year',year);y.type='button';y.addEventListener('click',()=>{stop();show(i)});track.append(y);years.push(y);
  const v=el('div','hs-panel',`<div class="hs-art">${wrap(scenes[i]||'')}</div>`),copy=el('div','hs-copy'),num=el('div','hs-num',`${year}<span>${c.querySelector('.rail-label').textContent}</span>`);
  copy.append(num,c.querySelector('h3').cloneNode(true),c.querySelector('.rail-detail p').cloneNode(true),c.querySelector('.rail-detail a').cloneNode(true));
  [...copy.children].forEach((e,k)=>e.style.setProperty('--i',k));v.append(copy);panels.append(v);views.push(v);
 });
 const bar=el('div','hs-controls','<button class="hs-play" type="button"></button><button class="hs-prev" type="button" aria-label="이전 연도로 이동">←</button><button class="hs-next" type="button" aria-label="다음 연도로 이동">→</button>'),play=bar.querySelector('.hs-play');
 root.append(track,panels,bar);section.querySelector('.history-rail').after(root);section.classList.add('has-stage');
 let now=0,timer=0,moving=0,playing=false,seen=false,visible=false;const HOLD=6500,last=cards.length-1;
 const label=()=>{play.textContent=playing?'❚❚ 멈춤':now===last?'↻ 처음부터 보기':'▶ 자동으로 보기'};
 function show(i){
  if(i!==now){botEl.classList.add('is-moving');clearTimeout(moving);moving=setTimeout(()=>botEl.classList.remove('is-moving'),1100)}
  now=i;track.style.setProperty('--p',i/last);
  years.forEach((y,k)=>{y.classList.toggle('is-on',k===i);y.classList.toggle('is-past',k<i);k===i?y.setAttribute('aria-current','step'):y.removeAttribute('aria-current')});
  views.forEach((v,k)=>v.classList.toggle('is-on',k===i));label();
 }
 function queue(){clearTimeout(timer);if(playing&&visible)timer=setTimeout(()=>{show(now+1);if(now===last)stop();else queue()},HOLD)}
 function stop(){playing=false;clearTimeout(timer);panels.setAttribute('aria-live','polite');label()}
 function start(){if(now===last)show(0);playing=true;panels.setAttribute('aria-live','off');label();queue()}
 play.addEventListener('click',()=>playing?stop():start());
 bar.querySelector('.hs-prev').addEventListener('click',()=>{stop();show(Math.max(0,now-1))});
 bar.querySelector('.hs-next').addEventListener('click',()=>{stop();show(Math.min(last,now+1))});
 panels.addEventListener('focusin',()=>{if(playing)stop()});
 show(0);stop();
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!seen&&!reduce){seen=true;start()}else queue()},{threshold:.35}).observe(panels);else visible=true;
})();
