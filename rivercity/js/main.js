/* 수락리버시티 인터랙션. 외부 라이브러리 없음 */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const G = window.RC_GEO, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const U = '#D9682B', S = '#2A5CAA';

/* ---------- 움직임 공통 ---------- */
if (!calm) document.documentElement.classList.add('anim');
const won = v => (v >= 10000 ? Math.floor(v / 10000) + '억' : '') + (v % 10000 || '') + '만원';
const clamp01 = v => Math.max(0, Math.min(1, v));
/* 같은 대상에 새로 걸면 앞의 움직임은 멈춘다. f(0~1), 끝에서 done */
const runs = new WeakMap();
function play(key, ms, f, done) {
  const id = {}; runs.set(key, id);
  if (calm) { f(1); done?.(); return; }
  const t0 = performance.now();
  const go = now => { if (runs.get(key) !== id) return; const t = clamp01((now - t0) / ms); f(t); t < 1 ? requestAnimationFrame(go) : done?.(); };
  f(0); requestAnimationFrame(go);
}
const count = (el, a, b, fmt, ms = 900) => play(el, ms, t => { el.textContent = fmt(Math.round(a + (b - a) * (1 - (1 - t) ** 3))); });
/* 화면에 들어오면 한 번 */
function enter(el, f, at = .25) {
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting || e.boundingClientRect.bottom < 0) { io.disconnect(); el.classList.add('in'); f?.(); } }, { threshold: at });
  io.observe(el);
}

const rise = (el, delay = 0) => calm || el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });

/* ---------- 걷는 길 ---------- */
const walks = (() => {
  const L = $$('.walk').map(el => {
    const d = el.dataset, [a, b, nm] = d.mark.split(',');
    el.innerHTML = `<i class="wl"></i><i class="wf"></i><i class="wm" style="left:${a}%;width:${b - a}%"></i><b>${d.from}</b><b>${d.to}</b>${nm ? `<em style="left:${(+a + +b) / 2}%">${nm}</em>` : ''}
      <span class="walker"><small></small><svg viewBox="0 0 26 40"><circle cx="13" cy="5" r="5"/><path d="M13 13v12"/><path class="lg" d="M13 25v13"/><path class="lg" d="M13 25v13"/><path class="lg" d="M13 14v10"/><path class="lg" d="M13 14v10"/></svg></span>`;
    return { el, min: +d.min, len: +el.style.getPropertyValue('--len'), at: d.at.split(',').map(v => v / 100), figs: $$('figure', el.nextElementSibling), legs: $$('.lg', el), tx: $('small', el), p: -1 };
  });
  const top = Math.max(...L.filter(w => w.el.closest('.schools')).map(w => w.min));
  return () => { for (const w of L) {
    const r = w.el.getBoundingClientRect(); if (w.p >= 0 && (r.top > innerHeight * 1.2 || r.bottom < -innerHeight)) continue;
    let p = calm ? 1 : clamp01((innerHeight * .8 - r.top) / (innerHeight * .45));
    if (w.el.closest('.schools')) p = Math.min(1, p * top / w.min); // 두 학교는 같은 시계로 걷는다
    if (p === w.p) continue; w.p = p;
    w.el.style.setProperty('--p', p); w.tx.textContent = Math.round(p * w.min) + '분';
    const sw = p === 0 || p === 1 ? 10 : Math.sin(p * w.min * 5) * 30;
    w.legs.forEach((g, i) => g.setAttribute('transform', `rotate(${(i % 2 ? -1 : 1) * (i < 2 ? 1 : -1) * sw} 13 ${i < 2 ? 25 : 14})`));
    w.figs.forEach((f, i) => f.classList.toggle('lit', p >= w.at[i]));
  } };
})();

/* ---------- 지하철 노선도 ---------- */
(() => {
  const svg = $('#metro-map'), box = svg.parentElement, out = $('#metro-min'), END = 47;
  const LN = [{ n: 1, c: '#0052A4', s: [['창동', 7, ['4']], ['종로3가', 37, ['3', '5']], ['종각', 39], ['시청', 42, ['2']], ['서울역', 44, ['4', '공항'], ['경의중앙', 'GTX-A']]] },
              { n: 7, c: '#697215', s: [['노원', 7, ['4']], ['건대입구', 33, ['2']], ['강남구청', 40, ['수인분당']], ['고속터미널', 47, ['3', '9']]] }];
  /* 갈아타는 노선: 바탕색, 글자색, 너비 */
  const TR = { 2: ['#00A84D', '#fff', 22], 3: ['#EF7C1C', '#fff', 22], 4: ['#00A5DE', '#fff', 22], 5: ['#996CAC', '#fff', 22], 9: ['#BDB092', '#1D2528', 22],
    공항: ['#0079B0', '#fff', 40], 경의중앙: ['#77C4A3', '#1D2528', 62], 'GTX-A': ['#8A5283', '#fff', 54], 수인분당: ['#F5A200', '#1D2528', 62] };
  const badges = (L, x, y, mid) => { x -= mid ? (L.reduce((a, n) => a + TR[n][2] + 4, -4)) / 2 : 0;
    return L.map(n => { const [c, f, w] = TR[n], o = `<rect x="${x}" y="${y - 11}" width="${w}" height="22" rx="11" fill="${c}"/><text class="tr" x="${x + w / 2}" y="${y + 4.5}" style="fill:${f}">${n}</text>`; x += w + 4; return o; }).join(''); };
  let W = 0, now = calm ? END : 0;
  function build() {
    W = svg.clientWidth; const tall = W < 640, H = tall ? 540 : 300; let o = '';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    LN.forEach((l, i) => {
      const n = l.s.length; let d, P;
      if (tall) { const x = i ? W * .56 : 18, x0 = W / 2, y0 = 34, y1 = 96; d = `M${x0} ${y0}V56L${x} ${y1}V${H - 36}`; P = l.s.map((_, k) => [x, y1 + 34 + (H - 70 - y1 - 14) * k / (n - 1)]); }
      else { const y = i ? 226 : 74, x1 = 250; d = `M70 150H${x1 - 100}L${x1 - 24} ${y}H${W - 40}`; P = l.s.map((_, k) => [x1 + 50 + (W - 90 - x1 - 50) * k / (n - 1), y]); }
      o += `<path class="base" d="${d}"/><path class="run" d="${d}" stroke="${l.c}"/>`;
      l.s.forEach(([nm, m, ...tr], k) => { const [x, y] = P[k];
        o += `<g class="stop" style="--k:${l.c}"><circle cx="${x}" cy="${y}" r="9"/>` + (tall ? `<text x="${x + 22}" y="${y - 3}">${nm}</text><text class="t" x="${x + 22}" y="${y + 19}">${m}분</text>` : `<text text-anchor="middle" x="${x}" y="${y + (i ? 34 : -44)}">${nm}</text><text class="t" text-anchor="middle" x="${x}" y="${y + (i ? 58 : -20)}">${m}분</text>`)
          + (tr.length ? `<g class="trs">${tr.map((L, r) => tall ? badges(L, r ? x + 22 : x + 70, y + 13 + r * 26) : badges(L, x, y + (i ? -1 : 1) * (32 + r * 26), true)).join('')}</g>` : '') + '</g>'; });
      o += `<g class="train">${[0, 1, 2, 3].map(() => `<rect x="-11" y="-9" width="22" height="18" rx="4" fill="${l.c}" stroke="#fff" stroke-width="2"/>`).join('')}<text class="no" dy="5">${l.n}</text></g>`; l.P = P;
    });
    o += tall ? `<g class="hub"><rect x="${W / 2 - 46}" y="4" width="92" height="36"/><text x="${W / 2}" y="28">도봉산역</text></g>` : '<g class="hub"><rect x="6" y="130" width="92" height="40"/><text x="52" y="156">도봉산역</text></g>';
    svg.innerHTML = o;
    const runs = $$('.run', svg), trains = $$('.train', svg), stops = $$('.stop', svg); let k0 = 0;
    LN.forEach((l, i) => {
      l.path = runs[i]; l.L = l.path.getTotalLength(); l.path.style.strokeDasharray = l.L; l.train = trains[i]; l.stops = stops.slice(k0, k0 += l.s.length);
      const end = l.L, last = l.P.at(-1), tail = l.path.getPointAtLength(end); // 직선 구간이어서 끝에서 거꾸로 잰다
      const e = Math.hypot(tail.x - last[0], tail.y - last[1]);
      l.at = l.P.map(p => end - e - Math.hypot(last[0] - p[0], last[1] - p[1]));
    });
    draw(now);
  }
  function draw(m) {
    now = m; out.textContent = Math.round(m) + '분';
    for (const l of LN) {
      let a = 0, b = l.at[0], u = 0, v = l.s[0][1], q = l.s.length;
      for (let k = 0; k < q; k++) { if (m <= l.s[k][1]) { b = l.at[k]; v = l.s[k][1]; a = k ? l.at[k - 1] : 0; u = k ? l.s[k - 1][1] : 0; break; } if (k === q - 1) { a = b = l.at[k]; u = 0; v = 1; } }
      const s = a + (b - a) * clamp01((m - u) / (v - u));
      l.path.style.strokeDashoffset = l.L - s;
      l.train.style.display = s < 60 ? 'none' : ''; // 역 이름표 뒤에서 나온다
      [...l.train.children].forEach((r, k) => { const z = Math.max(0, s - Math.min(k, 3) * 24 * (k < 4 ? 1 : 0)), p = l.path.getPointAtLength(z), g = l.path.getPointAtLength(z + 1), f = z + 1 > l.L ? l.path.getPointAtLength(z - 1) : null;
        const an = Math.atan2(f ? p.y - f.y : g.y - p.y, f ? p.x - f.x : g.x - p.x) * 57.3; if (r.tagName === 'text') { const h = l.path.getPointAtLength(s); r.setAttribute('transform', `translate(${h.x} ${h.y})`); } else r.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${an})`); });
      l.stops.forEach((e, k) => e.classList.toggle('on', m >= l.s[k][1] - .01));
    }
  }
  const start = () => play(svg, 7000, t => draw(t * END));
  new ResizeObserver(() => { if (svg.clientWidth && svg.clientWidth !== W) build(); }).observe(box);
  build(); if (!calm) enter(box, start, .5);
  $('#metro-again').addEventListener('click', start);
})();

/* ---------- 자동차 ---------- */
(() => {
  const box = $('.drive'), ul = $('.roads'), li = $$('li', ul), MAX = 70; let t = 'am';
  const say = m => m < 60 ? m + '분' : '1시간' + (m > 60 ? ` ${m - 60}분` : '');
  const draw = m => li.forEach(e => { const v = Math.min(m, +e.dataset[t]); e.style.setProperty('--w', Math.max(v / MAX, 0)); $('span', e).textContent = say(Math.round(v)); });
  const start = () => { ul.setAttribute('aria-busy', 'true'); const top = Math.max(...li.map(e => +e.dataset[t])); play(ul, top * 55, k => draw(k * top), () => ul.removeAttribute('aria-busy')); };
  if (!calm) { draw(0); enter(box, start, .4); }
  $('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; t = b.dataset.t; $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b)); start(); });
})();

/* ---------- 들어올 때 ---------- */
if (!calm) {
  $$('.part-head').forEach(e => enter(e)); $$('.cautions article').forEach(e => enter(e, () => $$('[data-n]', e).forEach(n => count(n, 0, +n.dataset.n, v => v, 1100))));
  enter($('.table-box')); enter($('.calc'), null, .4); enter($('#dots'), null, .3);
  enter($('.prices'), () => $$('[data-won]').forEach((b, i) => count(b, 0, +b.dataset.won, v => won(Math.round(v / 100) * 100), 1100 + i * 350)), .4);
}

/* ---------- 3D 배치도 ---------- */
const model = (() => {
  const cv = $('#model-canvas'), cx = cv.getContext('2d');
  const sec = $('#model');
  let W = 0, H = 0, drag = 0, prog = 0, queued = false;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = c => `rgb(${c.map(Math.round)})`;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const GREY = [196, 203, 202], CU = hex(U), CS = hex(S);
  // 반시계 방향으로 통일해 바깥쪽 면만 그린다
  const apts = G.apt.map(a => {
    const p = a.p, area = p.reduce((s, q, i) => { const o = p[(i + p.length - 1) % p.length]; return s + o[0] * q[1] - q[0] * o[1]; }, 0);
    const q = area < 0 ? [...p].reverse() : p;
    return { k: a.k, h: a.h * 2.9, p: q, c: [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length] };
  });
  const names = { 1: ['1단지', -118, 160], 2: ['2단지', 55, 185], 3: ['3단지', 75, -60], 4: ['4단지', 5, -250] };
  const clamp = v => Math.max(0, Math.min(1, v));

  function draw() {
    queued = false;
    if (!W) return;
    const small = W < 1000, dpr = Math.min(2, devicePixelRatio || 1);
    const th = (small ? .28 : 1.02) + prog * (small ? .3 : .5) + drag, el = .82;
    const c = Math.cos(th), s = Math.sin(th), sp = Math.sin(el), cp = Math.cos(el);
    const flat = (x, y, z = 0) => [x * c - y * s, -(x * s + y * c) * sp - z * cp];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const a of apts) for (const z of [0, a.h]) { const [x, y] = flat(a.c[0], a.c[1], z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const box = small ? [12, 44, W - 12, H - 210] : [Math.max(W * .36, W > 1384 ? (W - 1384) / 2 + 460 : 0), 40, W - 48, H - 40];
    const k = Math.min((box[2] - box[0]) / (x1 - x0 + 60), (box[3] - box[1]) / (y1 - y0 + 60));
    const ox = (box[0] + box[2]) / 2 - k * (x0 + x1) / 2, oy = (box[1] + box[3]) / 2 - k * (y0 + y1) / 2;
    const P = (x, y, z) => { const q = flat(x, y, z); return [ox + q[0] * k, oy + q[1] * k]; };
    const path = (pts, z) => { cx.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1], z); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); };
    const f = prog * 3, tu = clamp((f - .35) * 2.5), ts = clamp((f - 1.35) * 2.5), tw = clamp((f - 2.35) * 2.5);

    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.lineJoin = cx.lineCap = 'round';
    cx.fillStyle = '#DBE4DA'; for (const p of G.park) { path(p); cx.fill(); }
    for (const [w, p] of G.road) { path(p); cx.strokeStyle = '#F7F9F8'; cx.lineWidth = [3, 8, 13][w] * k; cx.stroke(); }
    for (const z in G.zone) { path(G.zone[z]); const t = z < 3 ? tu : ts; cx.fillStyle = rgb(mix([221, 227, 224], z < 3 ? [250, 226, 211] : [213, 224, 243], t)); cx.fill(); }
    cx.strokeStyle = rgb(mix([160, 192, 201], [42, 140, 168], tw));
    for (const p of G.river) { path(p); cx.lineWidth = 34 * k; cx.stroke(); }
    for (const p of G.stream) { path(p); cx.lineWidth = (11 + 7 * tw) * k; cx.stroke(); }

    apts.sort((a, b) => (b.c[0] * s + b.c[1] * c) - (a.c[0] * s + a.c[1] * c));
    for (const a of apts) {
      const t = a.k < 3 ? tu : ts, base = mix(GREY, a.k < 3 ? CU : CS, t), wall = mix([238, 241, 240], base, .16);
      const n = a.p.length, faces = [];
      for (let i = 0; i < n; i++) {
        const p = a.p[i], q = a.p[(i + 1) % n], nx = q[1] - p[1], ny = p[0] - q[0], len = Math.hypot(nx, ny) || 1;
        if (nx * s + ny * c < 0) faces.push([p, q, (nx * c - ny * s) / len, (p[0] + q[0]) * s + (p[1] + q[1]) * c]);
      }
      faces.sort((m, o) => o[3] - m[3]);
      for (const [p, q, side] of faces) {
        const v = [P(p[0], p[1], 0), P(q[0], q[1], 0), P(q[0], q[1], a.h), P(p[0], p[1], a.h)];
        cx.beginPath(); v.forEach((e, i) => i ? cx.lineTo(e[0], e[1]) : cx.moveTo(e[0], e[1])); cx.closePath();
        cx.fillStyle = cx.strokeStyle = rgb(wall.map(m => m * (.88 + .1 * side))); cx.lineWidth = .6; cx.fill(); cx.stroke();
      }
      path(a.p, a.h); cx.closePath(); cx.fillStyle = rgb(base); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = .8; cx.stroke();
    }
    const fs = small ? 14 : 17; cx.font = `700 ${fs}px "Pretendard Variable",Pretendard,sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const tag = (txt, x, y, z, bg) => { const q = P(x, y, z), w = cx.measureText(txt).width + 18, h = fs + 12; cx.fillStyle = bg; cx.fillRect(q[0] - w / 2, q[1] - h / 2, w, h); cx.fillStyle = '#fff'; cx.fillText(txt, q[0], q[1] + 1); };
    for (const z in names) { const [t, x, y] = names[z], on = z < 3 ? tu : ts; tag((on > .5 ? (z < 3 ? '의정부 ' : '서울 ') : '') + t, x, y, 62, on > .5 ? (z < 3 ? '#AD4A14' : '#234E92') : '#1D2528'); }
    if (tw > .5) tag('벽천', -110, -72, 12, '#17677E');
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  new ResizeObserver(() => { W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; ask(); }).observe(cv);
  let px = null;
  cv.addEventListener('pointerdown', e => { px = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (px !== null) { drag += (e.clientX - px) * .006; px = e.clientX; ask(); } });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { px = null; });
  document.fonts?.ready.then(ask);
  return () => { const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = clamp(-r.top / (r.height - innerHeight)); if (p !== prog) { prog = p; ask(); } };
})();

/* ---------- 3D 모형 ---------- */
/* model/index.html을 배경으로 깔고 스크롤에 맞춰 장면을 바꾼다. 못 불러오면 위의 캔버스 배치도가 그대로 남는다 */
const view3d = (() => {
  const sec = $('#model'), stage = $('.stage', sec), bar = $('#m3-bar'), wait = $('#m3-wait'), steps = $$('.step', sec);
  const fr = $('#m3'), others = [$('.masthead'), $('.steps', sec), ...$$('main > *').filter(e => e !== sec)];
  let site = null, cur = -1, full = false, want, back = null;
  fr.inert = true;
  const at = () => { let s = 0; steps.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .5) s = i; }); return s; };
  function sync(jump) { if (!site || full) return; const n = at(); if (n === cur) return; cur = n; site.story(steps[n].dataset.v, jump); }
  function run() { wait.hidden = true; site.open(want); fr.focus(); }
  function open(k) {
    want = k; back = document.activeElement; full = true;
    stage.classList.add('full'); bar.hidden = false; wait.hidden = !!site; fr.inert = false;
    stage.setAttribute('role', 'dialog'); stage.setAttribute('aria-modal', 'true');
    document.documentElement.classList.add('lock'); others.forEach(e => { e.inert = true; });
    history.pushState({ m3: 1 }, ''); $('#m3-close').focus();
    if (site) setTimeout(run, 120); // 화면 크기가 바뀐 뒤에 시작
  }
  function close() {
    if (!full) return; full = false; cur = -1;
    stage.classList.remove('full'); stage.removeAttribute('role'); stage.removeAttribute('aria-modal');
    bar.hidden = wait.hidden = true; fr.inert = true;
    document.documentElement.classList.remove('lock'); others.forEach(e => { e.inert = false; });
    back?.focus({ preventScroll: true }); setTimeout(() => sync(true), 120);
  }
  const leave = () => history.state?.m3 ? history.back() : close();
  addEventListener('popstate', close);
  addEventListener('keydown', e => { if (full && e.key === 'Escape') leave(); });
  $('#m3-close').addEventListener('click', leave);
  document.addEventListener('click', e => { const b = e.target.closest('[data-m3]'); if (b) open(b.dataset.m3); });
  fr.addEventListener('load', () => {
    if (!fr.getAttribute('src')) return;
    site = fr.contentWindow.site || null;
    if (!site) { if (full) leave(); document.documentElement.classList.add('no3d'); return; }
    fr.contentWindow.addEventListener('keydown', e => { if (full && e.key === 'Escape' && !e.defaultPrevented) leave(); });
    stage.classList.add('ready'); cur = -1; full ? run() : sync(true);
  });
  const load = () => (window.requestIdleCallback || setTimeout)(() => { fr.src = fr.dataset.src; });
  document.readyState === 'complete' ? load() : addEventListener('load', load, { once: true });
  return () => sync();
})();

/* ---------- 거래 점 ---------- */
const deals = (() => {
  const box = $('#dots'), N = 73, STEP = [
    ['규제 전 · 2024년 8월 10일~2025년 10월 15일', 18, 36],
    ['규제 후 · 2025년 10월 16일~2026년 12월 21일', 45, 28]];
  const el = Array.from({ length: N }, () => box.appendChild(document.createElement('i')));
  el.forEach((e, i) => e.style.setProperty('--d', i * 9 + 'ms'));
  /* 0~17 의정부, 18~45 서울, 46~53 규제 뒤 의정부 자리로, 54~72 규제 뒤 새로 나타남 */
  const side = (i, st) => i < 18 ? 'u' : i < 46 ? 's' : i < 54 ? (st ? 'u' : 's') : 'u';
  let cur = -1;
  function lay() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || cur < 0) return;
    const half = (w - (innerWidth <= 700 ? 16 : 32)) / 2; let cols = 5, g;
    for (; cols < 16; cols++) { g = half / cols; if (Math.ceil(45 / cols) * g <= h) break; }
    g = Math.min(g, 44); const n = { u: 0, s: 0 };
    el.forEach((e, i) => {
      const sd = side(i, cur), off = cur === 0 && i > 53, k = off ? i - 27 : n[sd]++;
      const x = (sd === 's' ? w - half : 0) + (k % cols) * g, y = Math.floor(k / cols) * g;
      e.style.width = e.style.height = g * .74 + 'px'; e.style.transform = `translate(${x}px,${y}px)`;
      e.className = sd + (off ? ' off' : '');
    });
  }
  function set(st) { if (st === cur) return; cur = st; $('#deal-period').textContent = STEP[st][0]; ['u', 's'].forEach((k, i) => { const n = $('#n-' + k); count(n, +n.textContent, STEP[st][i + 1], v => v); }); lay(); }
  new ResizeObserver(lay).observe(box); set(0);
  return () => { let s = 0; $$('#deals .step').forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .5) s = i; }); set(s); };
})();

/* ---------- 계산기 ---------- */
(() => {
  const PU = 64500, PS = 72000, MAX = 45000; // 만원
  const cashU = Math.round(PU * .3), q1 = $('#q1'), q2 = $('#q2');
  let was = 0;
  const press = (q, v) => $$('button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  function show(ltv) {
    const c = ltv ? Math.round(PS * (100 - ltv) / 100) : 0, out = $('#cash-s');
    $('#bar-s').style.transform = `scaleX(${c / MAX})`;
    $('#ltv').textContent = ltv ? `대출 ${ltv}%` : '대출 비율은 답에 따라 달라진다';
    if (ltv) { const box = out.closest('.result'); box.setAttribute('aria-busy', 'true'); play(out, 700, t => { out.textContent = won(Math.round((was + (c - was) * (1 - (1 - t) ** 3)) / 10) * 10); }, () => { out.textContent = won(c); was = c; box.removeAttribute('aria-busy'); }); }
    else { runs.delete(out); was = 0; out.textContent = '질문에 답하면 나온다'; }
    out.classList.toggle('wait', !ltv);
    $('#diff').innerHTML = ltv ? `서울 쪽이 현금 <b>${won(c - cashU)}</b> 더 든다.` : '';
  }
  $('#bar-u').style.transform = `scaleX(${cashU / MAX})`;
  q1.addEventListener('click', e => { const v = e.target.dataset?.v; if (!v) return; press(q1, v); press(q2, ''); q2.hidden = v === '1'; if (!q2.hidden) rise(q2); show(v === '1' ? 70 : 0); });
  q2.addEventListener('click', e => { const v = e.target.dataset?.v; if (!v) return; press(q2, v); show(v === '1' ? 60 : 40); });
  show(0);
})();

/* ---------- 사러 오는 사람 ---------- */
$('.buyer-btns').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.buyer-btns button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#buyer-tx').textContent = b.dataset.t; rise($('#buyer-tx'));
});

/* ---------- 선택 ---------- */
(() => {
  const T = {
    u: ['의정부 쪽을 골랐다면', [['좋은 점', '첫 집이 아니어도 대출이 70%까지 나온다. 84㎡에 현금 1억9350만원이 든다.'], ['좋은 점', '도봉산역까지 12~13분으로 서울 쪽보다 가깝다.'], ['아쉬운 점', '초등학생은 중랑천을 건너 학교에 가고, 장은 4단지 상가까지 가서 본다.']]],
    s: ['서울 쪽을 골랐다면', [['좋은 점', '마트와 약국, 병원, 학원이 4단지 상가에 모여 있다.'], ['좋은 점', '육교를 건너면 수락초여서 아이가 찻길을 건널 일이 없다.'], ['아쉬운 점', '첫 집이 아니면 현금이 최대 2억3850만원 더 들고, 2년간 직접 살아야 한다.']]] };
  $('.doors').addEventListener('click', e => {
    const b = e.target.closest('.door'); if (!b) return; const [h, l] = T[b.dataset.side];
    $('.doors').classList.add('picked'); $$('.door').forEach(d => d.setAttribute('aria-pressed', d === b));
    $('#outcome').innerHTML = `<h3>${h}</h3><ul>${l.map(([k, t]) => `<li><b>${k}</b><span>${t}</span></li>`).join('')}</ul>`;
    $$('#outcome h3, #outcome li').forEach((e, i) => rise(e, i * 110));
  });
})();

/* ---------- 스크롤 ---------- */
const links = $$('.masthead nav a'), parts = links.map(a => $(a.hash)); let tick = false;
function onScroll() {
  tick = false; model(); view3d(); deals(); walks();
  $('#progress').style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
  let n = -1; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .4) n = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === n));
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll); onScroll();
})();
