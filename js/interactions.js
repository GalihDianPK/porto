/* ---------- pointer: hover, drag-to-throw, click-to-open, stage spin ---------- */
function setTip(b, txt) {
  if (!b) {
    tip.classList.remove('on');
    return;
  }
  tip.innerHTML = `${txt || b.t}<span>${b.a}</span>`;
  tip.classList.add('on');
}

let panelObserver = null;
let ribbonRafId = null;
let ribbonState = null;

const rClamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rMix = (a, b, t) => a + (b - a) * t;
const rEase = t => t * t * (3 - 2 * t);
const rOut = t => 1 - (1 - t) ** 3;
const rSpan = (p, a, b) => rClamp((p - a) / (b - a));

const RIB_CARD_W = 2.1;
const RIB_CARD_H = 1.32;
const RIB_GAP = 0.03;
const RIB_STEP = RIB_CARD_W + RIB_GAP;
const RIB_GZ = 8;

const ribbonPathCache = (() => {
  const PH0 = -1.5;
  const PH1 = Math.PI * 2 + 1.35;
  const ctrl = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160;
    const ph = rMix(PH0, PH1, t);
    const cs = Math.cos(ph);
    const u = 2 * t - 1;
    const depth = cs > 0 ? 7.6 + 16.4 * Math.pow(cs, 0.9) : 7.6 + 2.2 * cs;
    const edge = 0.84 + 0.5 * rSpan(0.14 - t, 0, 0.14) + 0.8 * rSpan(t, 0.84, 1);
    ctrl.push([
      edge * Math.sin(ph) * depth * 0.561,
      0.5 * Math.sign(u) * Math.pow(Math.abs(u), 1.4) * depth * 0.63,
      -depth
    ]);
  }
  const catmull = (p0, p1, p2, p3, t) => {
    const t2 = t * t;
    const t3 = t2 * t;
    return [0, 1, 2].map(k =>
      0.5 * (
        2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3
      )
    );
  };
  const dense = [];
  const N = 1200;
  const segs = ctrl.length - 1;
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * segs;
    const idx = Math.min(segs - 1, Math.floor(f));
    const lt = f - idx;
    const p0 = ctrl[Math.max(0, idx - 1)];
    const p1 = ctrl[idx];
    const p2 = ctrl[idx + 1];
    const p3 = ctrl[Math.min(segs, idx + 2)];
    dense.push(catmull(p0, p1, p2, p3, lt));
  }
  const cum = [0];
  let totalL = 0;
  for (let i = 1; i <= N; i++) {
    const dx = dense[i][0] - dense[i - 1][0];
    const dy = dense[i][1] - dense[i - 1][1];
    const dz = dense[i][2] - dense[i - 1][2];
    totalL += Math.hypot(dx, dy, dz);
    cum.push(totalL);
  }
  const pathP = [];
  const pathT = [];
  let cursor = 0;
  for (let i = 0; i <= N; i++) {
    const targetL = (i / N) * totalL;
    while (cursor < N - 1 && cum[cursor + 1] < targetL) cursor++;
    const segL = cum[cursor + 1] - cum[cursor] || 1;
    const k = (targetL - cum[cursor]) / segL;
    const p = [
      rMix(dense[cursor][0], dense[cursor + 1][0], k),
      rMix(dense[cursor][1], dense[cursor + 1][1], k),
      rMix(dense[cursor][2], dense[cursor + 1][2], k)
    ];
    pathP.push(p);
    const prev = dense[Math.max(0, cursor)];
    const next = dense[Math.min(N, cursor + 1)];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const tz = next[2] - prev[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    pathT.push([tx / tl, ty / tl, tz / tl]);
  }
  return { pathP, pathT, PATH_L: totalL, SAMPLES: N };
})();

function ribbonAt(s) {
  const { pathP, pathT, PATH_L, SAMPLES } = ribbonPathCache;
  const f = rClamp(s / PATH_L) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(f));
  const k = f - i;
  const tx = rMix(pathT[i][0], pathT[i + 1][0], k);
  const ty = rMix(pathT[i][1], pathT[i + 1][1], k);
  const tz = rMix(pathT[i][2], pathT[i + 1][2], k);
  const tl = Math.hypot(tx, ty, tz) || 1;
  return {
    x: rMix(pathP[i][0], pathP[i + 1][0], k),
    y: rMix(pathP[i][1], pathP[i + 1][1], k),
    z: rMix(pathP[i][2], pathP[i + 1][2], k),
    tx: tx / tl,
    ty: ty / tl,
    tz: tz / tl
  };
}

function updatePanelProgress() {
  const panel = $('#panel');
  const bar = $('#pProgress span');
  const wrap = $('#pProgress');
  if (!panel || !bar || !wrap) return;
  const max = panel.scrollHeight - panel.clientHeight;
  wrap.classList.toggle('on', max > 8);
  const ratio = max > 0 ? Math.min(1, Math.max(0, panel.scrollTop / max)) : 0;
  bar.style.width = (ratio * 100).toFixed(1) + '%';
}

function renderRibbonStage() {
  if (!ribbonState) return;
  const { panel, track, stage, l1, l2, cap, cue, rule, cards, nameEl } = ribbonState;
  const trackRect = track.getBoundingClientRect();
  const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
  const scrollable = Math.max(1, track.offsetHeight - stage.offsetHeight);
  const target = rClamp((stickyTop - trackRect.top) / scrollable);
  ribbonState.p += (target - ribbonState.p) * 0.06;
  if (Math.abs(target - ribbonState.p) < 0.00005) ribbonState.p = target;

  const pp = ribbonState.p;
  const stageW = stage.clientWidth || window.innerWidth;
  const stageH = stage.clientHeight || window.innerHeight;
  const asp = stageW / Math.max(1, stageH);
  const fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : 35;
  const tanH = Math.tan((fov * Math.PI) / 360);

  const rise = 1 - rOut(rSpan(pp, 0, 0.12));
  const run = rMix(-50, 76, rSpan(pp, 0, 0.58));
  l1.style.transform = `translate3d(${run.toFixed(2)}vw, ${(rise * 10).toFixed(2)}vh, 0)`;
  l2.style.transform = `translate3d(${(-run).toFixed(2)}vw, ${(rise * 10).toFixed(2)}vh, 0)`;

  const capA = 1 - rSpan(pp, 0.52, 0.57);
  cap.style.opacity = capA.toFixed(3);
  cap.style.transform = `translate(-50%, calc(-50% + ${(rise * 10).toFixed(2)}vh))`;
  cue.style.opacity = (1 - rSpan(pp, 0, 0.08)).toFixed(3);
  rule.style.transform = `scaleX(${rEase(rSpan(pp, 0.72, 0.86)).toFixed(4)})`;

  const total = cards.length;
  const isBento5 = ribbonState.layout === 'bento5' && total === 5;
  const cols = isBento5 ? 3 : (asp < 0.9 ? (total === 1 ? 1 : 2) : Math.min(3, total));
  const rows = isBento5 ? 1 : Math.max(1, Math.ceil(total / cols));
  const vh = 2 * RIB_GZ * tanH;
  const vw = vh * asp;
  const gw = vw * (cols === 3 ? 0.74 : cols === 2 ? 0.78 : 0.42);
  const gap = gw * 0.017;
  const maxCwByH = vh * (rows > 1 ? 0.38 : 0.62) * (RIB_CARD_W / RIB_CARD_H);
  const cw = Math.min((gw - gap * (cols - 1)) / cols, maxCwByH);
  const ch = cw / (RIB_CARD_W / RIB_CARD_H);
  const gh = ch * rows + gap * 1.6 * (rows - 1);

  const bGapU = 0.05;
  const bLandHU = 9 / 16;
  const bTotalHU = 3 * bLandHU + 2 * bGapU;
  const bPortWU = bTotalHU * (9 / 16);
  const bTotalWU = 1 + 2 * bPortWU + 2 * bGapU;
  const bUnit = Math.min(Math.min(stageW * 0.78, 880) / bTotalWU, (stageH * 0.86) / bTotalHU);
  const bLandW = bUnit;
  const bLandH = bLandHU * bUnit;
  const bPortW = bPortWU * bUnit;
  const bPortH = bTotalHU * bUnit;
  const bGap = bGapU * bUnit;
  const bTotalW = bTotalWU * bUnit;

  const RIB_A = 0.12;
  const RIB_B = 0.72;
  const { PATH_L } = ribbonPathCache;
  const pr = rSpan(pp, RIB_A, RIB_B);
  const head = rMix(0, PATH_L + total * RIB_STEP, pr);

  cards.forEach((c, i) => {
    const s = head - i * RIB_STEP;
    const end = PATH_L - RIB_CARD_W;

    if (s < end) {
      const visible = s > RIB_CARD_W;
      c.rect = null;
      if (!visible) {
        c.el.style.opacity = '0';
        c.el.style.pointerEvents = 'none';
        return;
      }
      const pt = ribbonAt(s);
      const d = Math.max(0.4, -pt.z);
      const halfH = d * tanH;
      const halfW = halfH * asp;
      const sx = (pt.x / halfW) * (stageW * 0.5);
      const sy = (-pt.y / halfH) * (stageH * 0.5);
      const cardPxW = (RIB_CARD_W / (2 * halfW)) * stageW;
      const sc = cardPxW / 320;
      const ry = (Math.atan2(-pt.tz, pt.tx) * 180) / Math.PI;
      const rz = (-Math.atan2(pt.ty, Math.hypot(pt.tx, pt.tz)) * 180) / Math.PI;
      const fadeIn = rSpan(s, RIB_CARD_W, RIB_CARD_W + 1.8);
      c.el.style.width = '320px';
      c.el.style.height = '201px';
      c.el.style.marginLeft = '-160px';
      c.el.style.marginTop = '-100.5px';
      c.el.style.opacity = fadeIn.toFixed(3);
      c.el.style.pointerEvents = 'none';
      c.el.style.zIndex = String(Math.round(100 - d));
      c.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(4)})`;
    } else {
      const st = rMix(RIB_A, RIB_B, (end + i * RIB_STEP) / (PATH_L + total * RIB_STEP));
      const q = rOut(rSpan(pp, st, st + 0.16));
      if (q <= 0.001) {
        c.el.style.opacity = '0';
        c.el.style.pointerEvents = 'none';
        c.rect = null;
        return;
      }
      if (isBento5) {
        const col = i < 3 ? 0 : i - 2;
        const targetX =
          col === 0
            ? -bTotalW * 0.5 + bLandW * 0.5
            : col === 1
              ? -bTotalW * 0.5 + bLandW + bGap + bPortW * 0.5
              : -bTotalW * 0.5 + bLandW + bGap + bPortW + bGap + bPortW * 0.5;
        const targetY = i < 3 ? (i - 1) * (bLandH + bGap) : 0;
        const targetW = i < 3 ? bLandW : bPortW;
        const targetH = i < 3 ? bLandH : bPortH;
        const flyX = (col - 1) * stageW * 0.35 * (1 - q);
        const flyY = (i < 3 ? (i - 1) * stageH * 0.28 : (col === 1 ? -stageH * 0.42 : stageH * 0.35)) * (1 - q);
        const tiltDeg = (1 - q) * 12 * (col - 1 || 0.5);
        const sx = targetX + flyX;
        const sy = targetY + flyY;
        const w = rMix(320 * 0.65, targetW, q);
        const h = rMix(201 * 0.65, targetH, q);

        c.el.style.width = `${w.toFixed(1)}px`;
        c.el.style.height = `${h.toFixed(1)}px`;
        c.el.style.marginLeft = `${(-w * 0.5).toFixed(1)}px`;
        c.el.style.marginTop = `${(-h * 0.5).toFixed(1)}px`;
        c.el.style.opacity = Math.min(1, q * 1.4).toFixed(3);
        c.el.style.pointerEvents = q > 0.85 ? 'auto' : 'none';
        c.el.style.zIndex = String(20 + i);
        c.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateZ(${(-tiltDeg).toFixed(2)}deg)`;
        c.rect = {
          cx: stageW * 0.5 + sx,
          cy: stageH * 0.46 + sy,
          hw: w * 0.5,
          hh: h * 0.5
        };
        return;
      }
      const col = i % cols;
      const row = Math.floor(i / cols);
      const gx = -(cw * cols + gap * (cols - 1)) / 2 + cw / 2 + col * (cw + gap);
      const gy = gh / 2 - ch / 2 - row * (ch + gap * 1.6);
      const dx = (col - (cols - 1) / 2) * 1.2;
      const dy = row < rows / 2 ? 1 : -1;
      const ox = dx * vw * 0.62 * (1 - q);
      const oy = dy * vh * (col === 1 ? 0.95 : 0.34) * (1 - q);
      const tiltDeg = (((1 - q) * 0.22 * (col - 1 || 0.5) * dy) * 180) / Math.PI;
      const z = -RIB_GZ - (1 - q) * 0.6;
      const d = Math.max(0.4, -z);
      const halfH = d * tanH;
      const halfW = halfH * asp;
      const sx = ((gx + ox) / halfW) * (stageW * 0.5);
      const sy = (-(gy + oy) / halfH) * (stageH * 0.5);
      const cardPxW = (cw / (2 * halfW)) * stageW;
      const cardPxH = cardPxW / (RIB_CARD_W / RIB_CARD_H);
      const sc = cardPxW / 320;

      c.el.style.width = '320px';
      c.el.style.height = '201px';
      c.el.style.marginLeft = '-160px';
      c.el.style.marginTop = '-100.5px';
      c.el.style.opacity = Math.min(1, q * 1.4).toFixed(3);
      c.el.style.pointerEvents = q > 0.85 ? 'auto' : 'none';
      c.el.style.zIndex = String(20 + i);
      c.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateZ(${(-tiltDeg).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      c.rect = {
        cx: stageW * 0.5 + sx,
        cy: stageH * 0.46 + sy,
        hw: cardPxW * 0.5,
        hh: cardPxH * 0.5
      };
    }
  });

  if (pp < 0.84 && nameEl) nameEl.style.opacity = '0';
}

function setupPanelEffects() {
  const panel = $('#panel');
  if (panelObserver) panelObserver.disconnect();
  if (ribbonRafId) {
    cancelAnimationFrame(ribbonRafId);
    ribbonRafId = null;
  }
  const secs = $$('#pContent .pc-sec');
  panelObserver = new IntersectionObserver(
    entries => {
      entries.forEach(en => {
        if (en.isIntersecting) en.target.classList.add('in');
      });
    },
    { root: panel, threshold: 0.12 }
  );
  secs.forEach(s => panelObserver.observe(s));
  panel.onscroll = updatePanelProgress;
  requestAnimationFrame(updatePanelProgress);

  const track = $('#pRibbonTrack');
  const stageEl = $('#pRibbonStage');
  if (track && stageEl) {
    const cards = $$('#prCards .pr-card').map(el => ({
      el,
      title: el.dataset.title || '',
      rect: null
    }));
    const nameEl = $('#prName');
    ribbonState = {
      panel,
      track,
      stage: stageEl,
      layout: track.dataset.layout || '',
      l1: $('#prL1'),
      l2: $('#prL2'),
      cap: $('#prCap'),
      cue: $('#prCue'),
      rule: $('#pRibbonRule'),
      nameEl,
      cards,
      p: 0
    };
    stageEl.onpointermove = e => {
      if (!ribbonState || ribbonState.p < 0.84) {
        nameEl.style.opacity = '0';
        return;
      }
      const sr = stageEl.getBoundingClientRect();
      const lx = e.clientX - sr.left;
      const ly = e.clientY - sr.top;
      let hit = null;
      for (const c of ribbonState.cards) {
        if (!c.rect) continue;
        if (Math.abs(lx - c.rect.cx) <= c.rect.hw && Math.abs(ly - c.rect.cy) <= c.rect.hh) {
          hit = c;
          break;
        }
      }
      if (hit && hit.title) {
        nameEl.textContent = hit.title;
        nameEl.style.opacity = '1';
        nameEl.style.transform = `translate(${lx + 14}px, ${ly + 16}px)`;
      } else {
        nameEl.style.opacity = '0';
      }
    };
    stageEl.onpointerleave = () => {
      if (nameEl) nameEl.style.opacity = '0';
    };

    const tick = () => {
      if (!focusB || !ribbonState) return;
      renderRibbonStage();
      ribbonRafId = requestAnimationFrame(tick);
    };
    ribbonRafId = requestAnimationFrame(tick);
  }
}

/* ---------- focus (open a book) ---------- */
function openBook(b) {
  if (focusB === b) return;
  focusB = b;
  b.hov = 0;
  b.openT = 0;
  setTip(null);
  document.body.classList.add('focus');
  $('#pCat').textContent = b.cat + ' · ' + b.yr;
  $('#pT').textContent = b.t;
  $('#pA').textContent = 'by ' + b.a;
  $('#pPg').textContent = b.pg;
  $('#pYr').textContent = b.yr;
  $('#pRt').textContent = b.sc.toFixed(1);
  $('#pN').textContent = b.note;

  const pContent = $('#pContent');
  const tags = b.tags?.length ? b.tags : [b.t, b.cat, b.a, String(b.yr), 'Portfolio'];
  const words = b.t.split(' ');
  const splitTop = words.slice(0, Math.ceil(words.length / 2)).join(' ') || b.cat;
  const splitBot = words.slice(Math.ceil(words.length / 2)).join(' ') || b.cat;

  const ribbonStripHtml = `<div class="pc-ribbon"><div class="pc-ribbon-track">${[...tags, ...tags].map(t => `<span>${t}</span>`).join('')}</div></div>`;

  let frameItems = b.photos?.length
    ? b.photos.slice(0, 6)
    : [
        { empty: true, title: 'Dokumentasi 1', hint: 'Tambahkan foto di js/data.js' },
        { empty: true, title: 'Dokumentasi 2', hint: 'Tambahkan foto di js/data.js' },
        { empty: true, title: 'Dokumentasi 3', hint: 'Tambahkan foto di js/data.js' }
      ];

  if (b.layout === 'bento5') {
    const base = b.photos?.slice(0, 5) || [];
    while (base.length < 5) {
      base.push({
        empty: true,
        title: `Foto Portrait ${base.length + 1}`,
        hint: 'Tambahkan foto portrait di js/data.js'
      });
    }
    frameItems = base;
  }

  const ribbonStageHtml = `
    <div id="pRibbonTrack" data-layout="${b.layout || ''}">
      <div id="pRibbonStage">
        <div class="pr-hl" id="prL1" aria-hidden="true"><span>${splitTop}</span></div>
        <div class="pr-hl" id="prL2" aria-hidden="true"><span>${splitBot}</span></div>
        <div id="prCap">${b.cat} · ${b.a} · ${b.yr}</div>
        <div id="pRibbonCross"><i>+</i></div>
        <div id="pRibbonRule"></div>
        <div id="prCards">
          ${frameItems
            .map((p, idx) =>
              p.empty
                ? `<div class="pr-card" data-title="${p.title}"><div class="pr-card-empty"><b>${p.title}</b><small>${p.hint}</small></div></div>`
                : `<div class="pr-card" data-title="${p.caption || b.t + ' #' + (idx + 1)}"><img src="${p.src}" alt="${p.caption || b.t}"></div>`
            )
            .join('')}
        </div>
        <div id="prCue">Scroll to reveal documentation ↓</div>
        <div id="prName"></div>
      </div>
    </div>`;

  const cols3Html = `
    <div class="pc-sec">
      <h4>Ringkasan (3 Kolom)</h4>
      <div class="pc-cols-3">
        <div class="pc-col-card"><small>01 · Kategori</small><b>${b.cat}</b><p>${b.a} (${b.yr})</p></div>
        <div class="pc-col-card"><small>02 · Peran</small><b>${b.t}</b><p>${b.note}</p></div>
        <div class="pc-col-card"><small>03 · Highlight</small><b>${b.sc.toFixed(1)} / 5.0</b><p>Dokumentasi &amp; rincian teknis proyek.</p></div>
      </div>
    </div>`;

  pContent.innerHTML = ribbonStageHtml + cols3Html + (b.content || '') + ribbonStripHtml;
  pContent.classList.add('on');
  $('#pRead').style.display = b.nobg ? 'none' : '';
  $('#panel').scrollTop = 0;
  setupPanelEffects();

  syncSave();
  clearTimeout(b._ot);
  if (b.nobg) {
    b.v.rz += 18;
    b.v.y -= 110;
    b.v.z += 160;
  } else {
    b._ot = setTimeout(() => {
      if (focusB === b) b.openT = .92;
    }, 650);
  }
}

function closeBook() {
  if (!focusB) return;
  if (ribbonRafId) {
    cancelAnimationFrame(ribbonRafId);
    ribbonRafId = null;
  }
  ribbonState = null;
  focusB.openT = 0;
  const b = focusB;
  b.v.rz += 40;
  focusB = null;
  document.body.classList.remove('focus');
}

function cycle(dir) {
  if (!focusB) return;
  const act = BOOKS.filter(b => b.active);
  const i = act.indexOf(focusB);
  const nb = act[(i + dir + act.length) % act.length];
  focusB.openT = 0;
  focusB = null;
  openBook(nb);
}

/* ---------- layouts ---------- */
function setMode(m) {
  mode = m;
  document.body.classList.toggle('grid', m === 'grid');
  $('#ctaT').textContent = m === 'grid' ? 'Back to Orbit' : 'View Collections';
  $$('#layoutBtns button').forEach(b => b.classList.toggle('on', b.dataset.l === m));
  BOOKS.forEach(b => {
    b.v.rz += (b.seed - .5) * 80;
    b.v.z += 300;
  });
}

/* ---------- inline mini book: flips through the collection; click to shuffle ---------- */
function initMiniBook() {
  let mi = 6;
  let mflip = 0;
  const mini = $('#mini');
  const mA = $('#mini .a');
  const mB = $('#mini .b');
  const mset = (el, b) => {
    el.style.backgroundImage = `url('${IMG(b.id, 240)}')`;
    el.style.backgroundColor = b.nobg ? 'transparent' : b.bg;
    el.classList.toggle('nobg', !!b.nobg);
    mini.classList.toggle('nobg', !!b.nobg);
  };
  mset(mA, BYI[mi]);

  setInterval(() => {
    if (focusB) return;
    mi = (mi + 1) % N;
    mflip++;
    mset(mflip % 2 ? mB : mA, BYI[mi]);
    $('#miniIn').style.transform = `rotate(-9deg) rotateY(${mflip * 180}deg)`;
  }, 2600);

  $('#mini').onclick = () => {
    BOOKS.forEach(b => {
      b.tilt = Math.round((Math.random() - .5) * 36);
      b.v.x += (Math.random() - .5) * 900;
      b.v.y += (Math.random() - .5) * 900;
      b.v.rz += (Math.random() - .5) * 400;
    });
    BOOKS.sort(() => Math.random() - .5);
    phaseV += .06;
    toast('Shelf shuffled');
  };
}

function initInteractions() {
  BOOKS.forEach(b => {
    b.el.addEventListener('pointerenter', () => {
      if (focusB || drag) return;
      b.hov = 1;
      setTip(b);
    });
    b.el.addEventListener('pointerleave', () => {
      b.hov = 0;
      if (!drag) setTip(null);
    });
    b.el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (focusB && b !== focusB) return;
      if (focusB === b) {
        if (b.nobg) {
          b.v.y -= 180;
          b.v.rz += 26;
          b.v.ry += 40;
        } else {
          b.openT = b.openT > .5 ? 0 : 1;
        }
        return;
      }
      drag = {
        b,
        sx: e.clientX,
        sy: e.clientY,
        ox: b.p.x - e.clientX,
        oy: b.p.y - e.clientY,
        lx: e.clientX,
        ly: e.clientY,
        vx: 0,
        vy: 0,
        moved: false,
        t: performance.now()
      };
      b.el.setPointerCapture(e.pointerId);
      b.el.classList.add('drag');
      $('#cur').classList.add('down');
    });
  });

  addEventListener('pointermove', e => {
    px = e.clientX;
    py = e.clientY;
    mx = px / W;
    my = py / H;
    $('#cur').style.transform = `translate(${px}px,${py}px)`;
    tip.style.transform = `translate(${px + 18}px,${py + 22}px) scale(${tip.classList.contains('on') ? 1 : .6})`;
    tip.style.left = '0';
    tip.style.top = '0';

    if (drag) {
      const b = drag.b;
      const now = performance.now();
      const dtm = Math.max(1, now - drag.t);
      drag.vx = drag.vx * .6 + (e.clientX - drag.lx) / dtm * 16 * .4;
      drag.vy = drag.vy * .6 + (e.clientY - drag.ly) / dtm * 16 * .4;
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      drag.t = now;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
        drag.moved = true;
        setTip(b, 'Throw it');
      }
      b.p.x = e.clientX + drag.ox;
      b.p.y = e.clientY + drag.oy;
      b.tg.z = 110;
      b.tg.s = 1.1;
      b.tg.rz = b.tilt + drag.vx * 2.2;
      b.tg.ry = drag.vx * 3;
      b.tg.rx = -drag.vy * 3;
      b.v.x = 0;
      b.v.y = 0;
    }

    if (stageDrag) {
      const dx = e.clientX - stageDrag.lx;
      stageDrag.lx = e.clientX;
      phaseV = dx * -.0007 + phaseV * .4;
      phase += dx * -.0028;
    }
  });

  addEventListener('pointerup', () => {
    $('#cur').classList.remove('down');
    if (drag) {
      const d = drag;
      drag = null;
      d.b.el.classList.remove('drag');
      if (!d.moved) {
        openBook(d.b);
      } else {
        d.b.v.x = d.vx * 60;
        d.b.v.y = d.vy * 60;
        d.b.v.rz = d.vx * 40;
        toast(['Nice throw.', 'It always comes back.', 'Gravity: optional.'][Math.floor(Math.random() * 3)]);
      }
      setTip(d.b.hov && !focusB ? d.b : null);
    }
    stageDrag = null;
  });

  stage.addEventListener('pointerdown', e => {
    if (focusB) {
      closeBook();
      return;
    }
    if (mode === 'orbit') stageDrag = { lx: e.clientX };
  });

  addEventListener('wheel', e => {
    if (focusB) return;
    e.preventDefault();
    phaseV += (e.deltaY + e.deltaX) * .00009;
  }, { passive: false });

  $('#close').onclick = closeBook;
  $('#prev').onclick = () => cycle(-1);
  $('#next').onclick = () => cycle(1);
  $('#pRead').onclick = () => {
    if (!focusB) return;
    focusB.openT = focusB.openT > .5 ? .28 : .92;
    toast(focusB.openT > .5 ? 'Opened to the first page' : 'Sample closed');
  };

  $('#cta').onclick = () => setMode(mode === 'grid' ? 'orbit' : 'grid');
  $$('#layoutBtns button').forEach(b => {
    b.onclick = () => setMode(b.dataset.l);
  });
}
