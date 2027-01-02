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

const RIB_CARD_W = 4.35;
const RIB_CARD_H = 2.73;
const RIB_GAP = 0.28;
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
  const isFocus = document.body.classList.contains('focus');
  let inTextSection = false;
  if (isFocus) {
    const firstSec = $('#pContent .pc-sec');
    if (firstSec) {
      const panelRect = panel.getBoundingClientRect();
      inTextSection = firstSec.getBoundingClientRect().top <= panelRect.top + panel.clientHeight * 0.72;
    } else {
      inTextSection = panel.scrollTop > 120;
    }
  }
  document.body.classList.toggle('nav-sides', inTextSection);
}

function renderRibbonStage() {
  if (!ribbonState) return;
  const { panel, track, stage, l1, l2, cap, cue, rule, cards, nameEl } = ribbonState;
  const trackRect = track.getBoundingClientRect();
  const stickyTop = ribbonState.stickyTop;
  const scrollable = ribbonState.scrollable;
  const target = rClamp((stickyTop - trackRect.top) / scrollable);
  ribbonState.p += (target - ribbonState.p) * 0.08;
  if (Math.abs(target - ribbonState.p) < 0.0001) ribbonState.p = target;
  if (ribbonState.lastP === ribbonState.p && !ribbonState.forceRender) return;
  ribbonState.lastP = ribbonState.p;
  ribbonState.forceRender = false;

  const pp = ribbonState.p;
  const stageW = ribbonState.stageW || window.innerWidth;
  const stageH = ribbonState.stageH || window.innerHeight;
  const asp = stageW / Math.max(1, stageH);
  const fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : 35;
  const tanH = Math.tan((fov * Math.PI) / 360);

  const rise = 1 - rOut(rSpan(pp, 0, 0.12));
  const run = rMix(-50, 76, rSpan(pp, 0, 0.58));
  l1.style.transform = `translate3d(${run.toFixed(2)}vw, ${(rise * 10 - 8).toFixed(2)}vh, 0)`;
  l2.style.transform = `translate3d(${(-run).toFixed(2)}vw, ${(rise * 10 - 8).toFixed(2)}vh, 0)`;

  const capA = 1 - rSpan(pp, 0.52, 0.57);
  cap.style.opacity = capA.toFixed(3);
  cap.style.transform = `translate(-50%, calc(-50% + ${(rise * 10 - 8).toFixed(2)}vh))`;
  cue.style.opacity = (1 - rSpan(pp, 0, 0.08)).toFixed(3);
  rule.style.transform = `scaleX(${rEase(rSpan(pp, 0.72, 0.86)).toFixed(4)})`;

  const total = cards.length;
  const isBento5 = ribbonState.layout === 'bento5' && total === 5;
  const isGrid4Vid = ribbonState.layout === 'grid4vid' && (total === 5 || total === 6);
  const isRow4 = ribbonState.layout === 'row4' && total > 0;
  const isOsis4 = ribbonState.layout === 'osis4' && total === 3;
  const cols = isBento5 ? 3 : (asp < 0.9 ? (total === 1 ? 1 : 2) : (total === 4 ? 2 : Math.min(3, total)));
  const rows = isBento5 ? 1 : Math.max(1, Math.ceil(total / cols));
  const vh = 2 * RIB_GZ * tanH;
  const vw = vh * asp;
  const gw = vw * (cols === 3 ? 0.94 : cols === 2 ? 0.86 : 0.52);
  const gap = gw * 0.017;
  const maxCwByH = vh * (rows > 1 ? 0.46 : 0.68) * (RIB_CARD_W / RIB_CARD_H);
  const cw = Math.min((gw - gap * (cols - 1)) / cols, maxCwByH);
  const ch = cw / (RIB_CARD_W / RIB_CARD_H);
  const gh = ch * rows + gap * 1.6 * (rows - 1);

  const bGapU = 0.04;
  const bLandHU = 9 / 16;
  const bTotalHU = 3 * bLandHU + 2 * bGapU;
  const bPortWU = bTotalHU * (9 / 16);
  const bTotalWU = 1 + 2 * bPortWU + 2 * bGapU;
  const bUnit = Math.min(Math.min(stageW * 0.88, 1060) / bTotalWU, (stageH * 0.90) / bTotalHU);
  const bLandW = bUnit;
  const bLandH = bLandHU * bUnit;
  const bPortW = bPortWU * bUnit;
  const bPortH = bTotalHU * bUnit;
  const bGap = bGapU * bUnit;
  const bTotalW = bTotalWU * bUnit;

  const oGap = Math.max(10, stageW * 0.014);
  const oMaxW = Math.min(stageW * 0.68, 860);
  const oMaxH = stageH * 0.88;
  const oLandW = oMaxW;
  const oLandH = Math.min((oMaxH - 2 * oGap) / 3, 210);
  const oTotalH = 3 * oLandH + 2 * oGap;

  const r4Gap = Math.max(10, stageW * 0.014);
  const r4AvailW = Math.min(stageW * 0.92, 1180) - r4Gap * Math.max(0, total - 1);
  const r4SumAsp = cards.reduce((acc, c) => acc + (c.aspect || 1), 0) || 1;
  const r4H = Math.min(stageH * 0.80, r4AvailW / r4SumAsp);
  const r4TotalW = r4H * r4SumAsp + r4Gap * Math.max(0, total - 1);
  const r4X = [];
  let r4Cursor = -r4TotalW * 0.5;
  cards.forEach(c => {
    const cw = r4H * (c.aspect || 1);
    r4X.push({ x: r4Cursor + cw * 0.5, w: cw, h: r4H });
    r4Cursor += cw + r4Gap;
  });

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
      const sy = (-pt.y / halfH) * (stageH * 0.5) - stageH * 0.04;
      const cardPxW = (RIB_CARD_W / (2 * halfW)) * stageW;
      const sc = cardPxW / 800;
      let ry = (Math.atan2(-pt.tz, pt.tx) * 180) / Math.PI;
      if (ry > 90) ry -= 180;
      if (ry < -90) ry += 180;
      const rz = (-Math.atan2(pt.ty, Math.hypot(pt.tx, pt.tz)) * 180) / Math.PI;
      const fadeIn = rSpan(s, RIB_CARD_W, RIB_CARD_W + 1.8);
      if (c.ribVid) {
        const vidReady = c.ribVid.readyState >= 2;
        c.ribVid.style.opacity = vidReady ? '1' : '0';
        if (c.ribVid.paused && !c.ribVid.dataset.fadingOut && !c.ribVid.dataset.audioDone) {
          c.ribVid.play().catch(() => {});
        }
        if (c.landMedia) c.landMedia.style.opacity = vidReady ? '0' : '1';
      } else if (c.landMedia) {
        c.landMedia.style.opacity = '0';
      }
      c.el.style.width = '800px';
      c.el.style.height = '502px';
      c.el.style.marginLeft = '-400px';
      c.el.style.marginTop = '-251px';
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
      if (c.ribVid) {
        c.ribVid.style.opacity = '0';
        if (!c.ribVid.paused) c.ribVid.pause();
      }
      if (c.landMedia) c.landMedia.style.opacity = '1';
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
          cy: stageH * 0.5 + sy,
          hw: w * 0.5,
          hh: h * 0.5
        };
        return;
      }
      if (isGrid4Vid) {
        const gvGap = Math.max(10, stageW * 0.012);
        const gvVidCount = total - 4;
        const gvVidAsp0 = cards[4].aspect || (478 / 850);
        const gvVidAsp1 = gvVidCount > 1 ? (cards[5].aspect || (478 / 850)) : 0;
        const gvVidSumAsp = gvVidAsp0 + gvVidAsp1;
        const gvCardAsp = 4 / 3;
        const gvMaxH = stageH * 0.90;
        const gvMaxW = Math.min(stageW * 0.95, 1380);
        const gvCardH = Math.min(
          (gvMaxH - gvGap) / 2,
          (gvMaxW - gvGap * (1 + gvVidCount + gvVidSumAsp)) / (2 * gvCardAsp + 2 * gvVidSumAsp)
        );
        const gvCardW = gvCardH * gvCardAsp;
        const gvTotalH = 2 * gvCardH + gvGap;
        const gvVidW0 = gvTotalH * gvVidAsp0;
        const gvVidW1 = gvTotalH * gvVidAsp1;
        const gvLeftW = 2 * gvCardW + gvGap;
        const gvTotalW = gvLeftW + gvGap + gvVidW0 + (gvVidCount > 1 ? gvGap + gvVidW1 : 0);
        const isVidSlot = i >= 4;
        const col = i % 2;
        const row = Math.floor(i / 2);
        const targetX = i === 4
          ? (-gvTotalW * 0.5 + gvLeftW + gvGap + gvVidW0 * 0.5)
          : i === 5
            ? (-gvTotalW * 0.5 + gvLeftW + gvGap + gvVidW0 + gvGap + gvVidW1 * 0.5)
            : (-gvTotalW * 0.5 + gvCardW * 0.5 + col * (gvCardW + gvGap));
        const targetY = isVidSlot
          ? stageH * 0.02
          : (-gvTotalH * 0.5 + gvCardH * 0.5 + row * (gvCardH + gvGap) + stageH * 0.02);
        const targetW = i === 4 ? gvVidW0 : i === 5 ? gvVidW1 : gvCardW;
        const targetH = isVidSlot ? gvTotalH : gvCardH;
        const flyX = (isVidSlot ? stageW * (i === 5 ? 0.34 : 0.18) : (col === 0 ? -stageW * 0.24 : -stageW * 0.06)) * (1 - q);
        const flyY = (isVidSlot ? 0 : (row === 0 ? -stageH * 0.22 : stageH * 0.22)) * (1 - q);
        const tiltDeg = (1 - q) * 8 * (isVidSlot ? 1 : -0.6);
        const sx = targetX + flyX;
        const sy = targetY + flyY;
        const w = rMix(320 * 0.7, targetW, q);
        const h = rMix(201 * 0.7, targetH, q);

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
          cy: stageH * 0.5 + sy,
          hw: w * 0.5,
          hh: h * 0.5
        };
        return;
      }
      if (isOsis4) {
        const targetX = 0;
        const targetY = -oTotalH * 0.5 + oLandH * 0.5 + i * (oLandH + oGap);
        const targetW = oLandW;
        const targetH = oLandH;
        const flyX = 0;
        const flyY = (i - 1) * stageH * 0.28 * (1 - q);
        const tiltDeg = (1 - q) * 8 * (i - 1);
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
          cy: stageH * 0.5 + sy,
          hw: w * 0.5,
          hh: h * 0.5
        };
        return;
      }
      if (isRow4) {
        if (c.ribVid) {
          c.ribVid.style.opacity = '0';
          if (!c.ribVid.paused) c.ribVid.pause();
        }
        if (c.landMedia) c.landMedia.style.opacity = '1';
        const slot = r4X[i];
        const flyX = (i - (total - 1) * 0.5) * stageW * 0.28 * (1 - q);
        const flyY = (i % 2 === 0 ? -stageH * 0.34 : stageH * 0.34) * (1 - q);
        const tiltDeg = (1 - q) * 10 * (i - (total - 1) * 0.5);
        const sx = slot.x + flyX;
        const sy = flyY;
        const w = rMix(320 * 0.65, slot.w, q);
        const h = rMix(201 * 0.65, slot.h, q);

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
          cy: stageH * 0.5 + sy,
          hw: w * 0.5,
          hh: h * 0.5
        };
        return;
      }
      if (c.ribVid) {
        c.ribVid.style.opacity = '0';
        if (!c.ribVid.paused) c.ribVid.pause();
      }
      if (c.landMedia) c.landMedia.style.opacity = '1';
      if (total === 4 && !isBento5 && !isRow4 && !isOsis4 && asp >= 0.9) {
        const g4Gap = Math.max(12, stageW * 0.014);
        const g4H = Math.min((stageH * 0.92 - g4Gap) / 2, 340);
        const g4W = Math.min((stageW * 0.90 - g4Gap) / 2, g4H * (4 / 3));
        const col = i % 2;
        const row = Math.floor(i / 2);
        const targetX = (col === 0 ? -1 : 1) * (g4W * 0.5 + g4Gap * 0.5);
        const targetY = (row === 0 ? -1 : 1) * (g4H * 0.5 + g4Gap * 0.5) + stageH * 0.02;
        const flyX = (col === 0 ? -stageW * 0.25 : stageW * 0.25) * (1 - q);
        const flyY = (row === 0 ? -stageH * 0.25 : stageH * 0.25) * (1 - q);
        const tiltDeg = (1 - q) * 8 * (col === 0 ? -1 : 1);
        const sx = targetX + flyX;
        const sy = targetY + flyY;
        const w = rMix(320, g4W, q);
        const h = rMix(201, g4H, q);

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
      const sy = (-(gy + oy) / halfH) * (stageH * 0.5) + stageH * 0.045 * q;
      const cardPxW = (cw / (2 * halfW)) * stageW;
      const cardPxH = cardPxW / (RIB_CARD_W / RIB_CARD_H);
      const sc = cardPxW / 800;

      c.el.style.width = '800px';
      c.el.style.height = '502px';
      c.el.style.marginLeft = '-400px';
      c.el.style.marginTop = '-251px';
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
    const cards = $$('#prCards .pr-card').map((el, idx) => {
      const ribVid = el.querySelector('.pr-ribbon-vid');
      const landMedia = el.querySelector('.pr-land-media');
      const cardObj = {
        el,
        ribVid,
        landMedia,
        aspect: parseFloat(el.dataset.aspect) || 1,
        title: el.dataset.title || '',
        rect: null
      };
      const mainVid = landMedia ? landMedia.querySelector('video') : el.querySelector('video:not(.pr-ribbon-vid)');
      if (mainVid) {
        if (!mainVid.hasAttribute('muted')) mainVid.muted = false;
        mainVid.loop = true;
        const vidToken = activeBookToken;
        mainVid.play().then(() => {
          if (vidToken !== activeBookToken && !mainVid.dataset.fadingOut) killMedia(mainVid);
        }).catch(() => {});
        mainVid.addEventListener('loadedmetadata', () => {
          if (vidToken !== activeBookToken) return;
          if (mainVid.videoWidth && mainVid.videoHeight) {
            cardObj.aspect = mainVid.videoWidth / mainVid.videoHeight;
          }
        }, { once: true });
      }
      const mainImg = landMedia ? landMedia.querySelector('img') : el.querySelector('img');
      if (mainImg) {
        const syncImgAsp = () => {
          if (mainImg.naturalWidth && mainImg.naturalHeight) {
            cardObj.aspect = mainImg.naturalWidth / mainImg.naturalHeight;
          }
        };
        if (mainImg.complete) syncImgAsp();
        else mainImg.addEventListener('load', syncImgAsp, { once: true });
      }
      if (ribVid) {
        const ribToken = activeBookToken;
        if (ribVid.dataset.onceAudio) {
          ribVid.addEventListener('ended', () => {
            if (ribToken !== activeBookToken || ribVid.dataset.fadingOut || !ribVid.isConnected) return;
            ribVid.dataset.audioDone = '1';
            ribVid.muted = true;
            ribVid.loop = true;
            ribVid.play().catch(() => {});
          }, { once: true });
        } else {
          const applyStagger = () => {
            if (ribToken !== activeBookToken || ribVid.dataset.fadingOut || ribVid.dataset.staggered) return;
            const dur = ribVid.duration;
            if (!dur || !isFinite(dur)) return;
            const targetT = dur * (((idx * 0.27) + 0.11) % 0.88);
            if (ribVid.seekable && ribVid.seekable.length > 0) {
              ribVid.dataset.staggered = '1';
              ribVid.currentTime = targetT;
              ribVid.play().catch(() => {});
            }
          };
          ribVid.addEventListener('canplay', applyStagger, { once: true });
          ribVid.addEventListener('loadeddata', applyStagger, { once: true });
          if (ribVid.readyState >= 2) applyStagger();
        }
      }
      return cardObj;
    });
    const nameEl = $('#prName');
    const measureRibbon = () => {
      if (!ribbonState) return;
      ribbonState.stickyTop = parseFloat(getComputedStyle(stageEl).top) || 0;
      ribbonState.scrollable = Math.max(1, track.offsetHeight - stageEl.offsetHeight);
      ribbonState.stageW = stageEl.clientWidth || window.innerWidth;
      ribbonState.stageH = stageEl.clientHeight || window.innerHeight;
      ribbonState.forceRender = true;
    };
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
      p: 0,
      lastP: -1,
      forceRender: true,
      stickyTop: 0,
      scrollable: 1,
      stageW: window.innerWidth,
      stageH: window.innerHeight
    };
    measureRibbon();
    if (!window._ribbonResizeBound) {
      window._ribbonResizeBound = true;
      addEventListener('resize', () => {
        if (!ribbonState) return;
        ribbonState.stickyTop = parseFloat(getComputedStyle(ribbonState.stage).top) || 0;
        ribbonState.scrollable = Math.max(1, ribbonState.track.offsetHeight - ribbonState.stage.offsetHeight);
        ribbonState.stageW = ribbonState.stage.clientWidth || window.innerWidth;
        ribbonState.stageH = ribbonState.stage.clientHeight || window.innerHeight;
        ribbonState.forceRender = true;
      });
    }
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

    renderRibbonStage();
    const tick = () => {
      if (!focusB || !ribbonState) return;
      renderRibbonStage();
      ribbonRafId = requestAnimationFrame(tick);
    };
    ribbonRafId = requestAnimationFrame(tick);
  }
}

/* ---------- smooth audio fade-out & leak-proof stop helpers ---------- */
let activeBookToken = 0;
const activeFadingEls = new Set();

function killMedia(m) {
  if (!m) return;
  if (m._fadeRaf) {
    cancelAnimationFrame(m._fadeRaf);
    m._fadeRaf = null;
  }
  if (m._fadeTimer) {
    clearTimeout(m._fadeTimer);
    m._fadeTimer = null;
  }
  activeFadingEls.delete(m);
  m.dataset.fadingOut = 'killed';
  try {
    m.pause();
    m.muted = true;
    m.volume = 0;
    m.removeAttribute('src');
    m.load();
  } catch (_) {}
  if (m._detached && m.isConnected) m.remove();
}

function killAllFadingMedia() {
  [...activeFadingEls].forEach(el => killMedia(el));
}

function fadeOutMediaEl(m, duration = 600, detach = false) {
  if (!m || m.dataset.fadingOut === 'killed') return;
  if (m.dataset.fadingOut === '1') {
    if (detach && !m._detached) {
      m._detached = true;
      m.removeAttribute('id');
      m.removeAttribute('controls');
      m.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
      document.body.appendChild(m);
      if (m.paused && m.volume > 0) m.play().catch(() => {});
    }
    return;
  }
  if (m.paused || m.muted || m.volume <= 0 || m.ended) {
    // Hard-kill unstarted/muted media so pending play() promises can never leak audio later
    killMedia(m);
    return;
  }
  m.dataset.fadingOut = '1';
  m._detached = detach;
  activeFadingEls.add(m);
  const startVol = m.volume;
  const startT = performance.now();
  if (detach) {
    m.removeAttribute('id');
    m.removeAttribute('controls');
    m.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
    document.body.appendChild(m);
    if (m.paused) m.play().catch(() => {});
  }
  const step = () => {
    if (m.dataset.fadingOut === 'killed') return;
    const t = Math.max(0, Math.min(1, (performance.now() - startT) / duration));
    // Smooth ease-out volume curve feels more natural to the human ear
    try {
      m.volume = Math.max(0, Math.min(1, startVol * (1 - t) * (1 - t)));
    } catch (_) {}
    if (t < 1 && m.isConnected) {
      m._fadeRaf = requestAnimationFrame(step);
    } else {
      killMedia(m);
    }
  };
  m._fadeTimer = setTimeout(() => killMedia(m), duration + 80);
  m._fadeRaf = requestAnimationFrame(step);
}

function fadeOutPanelMedia(detach = false, duration = 600) {
  // Never stack multiple fading songs when switching pages rapidly
  killAllFadingMedia();
  $$('#pContent video, #pContent audio').forEach(m => fadeOutMediaEl(m, duration, detach));
}

/* ---------- focus (open a book) ---------- */
function openBook(b) {
  const aliasMap = {
    'image/Gemini_BKU.png': 'image/Gemini_Vsat.png',
    'image/Gemini_robotika.png': 'image/Gemini_Muro.png',
    'image/Gemini_2.png': 'image/Gemini_Generated_Image_586472a87cf3aa8d.png'
  };
  if (aliasMap[b.id]) {
    const target = BOOKS.find(x => x.id === aliasMap[b.id]);
    if (target) b = target;
  }
  if (focusB === b) return;
  focusB = b;
  b.hov = 0;
  b.openT = 0;
  setTip(null);
  document.body.classList.add('focus');
  $('#pCat').textContent = (b.catLabel || b.cat) + ' · ' + (b.period || b.yr);
  $('#pT').textContent = b.t;
  $('#pA').textContent = 'by ' + b.a;
  const stats = b.stats?.length
    ? b.stats
    : [
        { val: b.cat, label: 'category' },
        { val: b.period || b.yr, label: 'year' },
        { val: b.a, label: 'role / org' }
      ];
  $('#pM').innerHTML = stats.map(s => `<div><b>${s.val}</b>${s.label}</div>`).join('');
  $('#pN').textContent = b.note;

  const pContent = $('#pContent');
  const tags = b.tags?.length ? b.tags : [b.t, b.cat, b.a, String(b.yr), 'Portfolio'];
  const words = (b.bgTitle || b.t).split(' ');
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

  const ribbonVideoSrc =
    b.layout === 'row4' && frameItems[0] && (frameItems[0].type === 'video' || /\.mp4$/i.test(frameItems[0].src || ''))
      ? frameItems[0].src
      : '';

  const ribbonStageHtml = `
    <div id="pRibbonTrack" data-layout="${b.layout || ''}">
      <div id="pRibbonStage">
        <div class="pr-hl" id="prL1" aria-hidden="true"><span>${splitTop}</span></div>
        <div class="pr-hl" id="prL2" aria-hidden="true"><span>${splitBot}</span></div>
        <div id="prCap">${b.capText || `${b.cat} · ${b.a} · ${b.yr}`}</div>
        <div id="pRibbonCross"><i>+</i></div>
        <div id="pRibbonRule"></div>
        <div id="prCards">
          ${frameItems
            .map((p, idx) => {
              if (p.empty) {
                return `<div class="pr-card" data-title="${p.title}"><div class="pr-card-empty"><b>${p.title}</b><small>${p.hint}</small></div></div>`;
              }
              const isVid = p.type === 'video' || /\.mp4$/i.test(p.src || '');
              const styleParts = [];
              if (p.contain) styleParts.push('object-fit:contain;background:#fff;padding:6px');
              else if (b.layout === 'row4' || p.pos) styleParts.push(`object-fit:cover;object-position:${p.pos || 'center'}`);
              if (p.mirror || p.zoom) {
                const tx = [];
                if (p.mirror) tx.push('scaleX(-1)');
                if (p.zoom) tx.push(`scale(${p.zoom})`);
                styleParts.push(`transform:${tx.join(' ')}`);
                if (p.pos) styleParts.push(`transform-origin:${p.pos}`);
              }
              const landStyle = styleParts.length ? `style="${styleParts.join(';')}"` : '';
              const mutedAttr = p.muted ? ' muted' : '';
              const posterAttr = p.poster ? ` poster="${p.poster}"` : '';
              const landTag = isVid
                ? `<video src="${p.src}" autoplay loop playsinline preload="auto"${mutedAttr}${posterAttr} ${landStyle}></video>`
                : `<img src="${p.src}" alt="${p.caption || b.t}" ${landStyle}>`;
              const aspAttr = p.aspect ? ` data-aspect="${p.aspect}"` : '';
              const ribSrc = p.ribbonSrc || (ribbonVideoSrc && idx > 0 ? ribbonVideoSrc : '');
              if (ribSrc) {
                const ribMirrorStyle = p.ribbonMirror ? ' style="transform:scaleX(-1)"' : '';
                const ribMutedAttr = p.ribbonMuted === false ? '' : ' muted';
                const ribLoopAttr = p.ribbonOnceAudio ? '' : ' loop';
                const ribOnceAttr = p.ribbonOnceAudio ? ' data-once-audio="1"' : '';
                return `<div class="pr-card" data-title="${p.caption || b.t + ' #' + (idx + 1)}"${aspAttr}><div class="pr-land-media">${landTag}</div><video class="pr-ribbon-vid" src="${ribSrc}" autoplay${ribMutedAttr}${ribLoopAttr} playsinline${ribMirrorStyle}${ribOnceAttr}></video></div>`;
              }
              return `<div class="pr-card" data-title="${p.caption || b.t + ' #' + (idx + 1)}"${aspAttr}>${landTag}</div>`;
            })
            .join('')}
        </div>
        <div id="prCue">Scroll to reveal documentation ↓</div>
        <div id="prName"></div>
      </div>
    </div>`;

  const cols = b.summaryCols?.length
    ? b.summaryCols
    : [
        { label: '01 · Kategori', title: b.cat, desc: `${b.a} (${b.yr})` },
        { label: '02 · Peran', title: b.t, desc: b.note },
        { label: '03 · Highlight', title: `${b.sc.toFixed(1)} / 5.0`, desc: 'Dokumentasi &amp; rincian teknis proyek.' }
      ];

  const cols3Html = `
    <div class="pc-sec">
      <h4>Ringkasan</h4>
      <div class="pc-cols-3">
        ${cols
          .map(c => `<div class="pc-col-card"><small>${c.label}</small><b>${c.title}</b><p>${c.desc}</p></div>`)
          .join('')}
      </div>
    </div>`;

  const hasUnmutedVid = !b.audio && (b.photos || []).some(p => (p.type === 'video' || /\.mp4$/i.test(p.src || '')) && !p.muted);
  const audioHtml = (b.audio || hasUnmutedVid)
    ? `${b.audio ? `<audio id="pBgm" src="${encodeURI(b.audio)}" loop autoplay playsinline></audio>` : ''}
       <div id="pAudioCtrl">
         <button id="pAudioMute" type="button" aria-label="Mute or unmute sound" title="Mute / Unmute">
           <span class="pam-icon" aria-hidden="true">🔊</span>
           <span class="pam-label">Sound On</span>
         </button>
         <input id="pAudioVol" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume control" title="Volume">
       </div>`
    : '';

  fadeOutPanelMedia(true, 220);
  const myToken = ++activeBookToken;
  pContent.innerHTML = ribbonStageHtml + cols3Html + (b.content || '') + ribbonStripHtml + audioHtml;
  pContent.classList.add('on');
  const pReadBtn = $('#pRead');
  if (pReadBtn) pReadBtn.style.display = b.nobg ? 'none' : '';
  $('#panel').scrollTop = 0;
  document.body.classList.remove('nav-sides');
  setupPanelEffects();

  const bgm = $('#pBgm');
  const muteBtn = $('#pAudioMute');
  const volSlider = $('#pAudioVol');
  const applyVideoVolume = (vol, muted) => {
    if (myToken !== activeBookToken) return;
    $$('#pContent video').forEach(v => {
      if (!v.hasAttribute('muted') && !v.dataset.audioDone && !v.dataset.fadingOut) {
        v.volume = vol;
        if (typeof muted === 'boolean') v.muted = muted;
      }
    });
  };
  if (bgm && muteBtn) {
    const initVol = typeof b.audioVol === 'number' ? b.audioVol : 1;
    const syncMuteUi = () => {
      if (myToken !== activeBookToken) return;
      const muted = bgm.muted || bgm.paused || bgm.volume === 0;
      muteBtn.classList.toggle('is-muted', muted);
      muteBtn.querySelector('.pam-icon').textContent = muted ? '🔇' : '🔊';
      muteBtn.querySelector('.pam-label').textContent = muted ? 'Muted' : 'Sound On';
      if (volSlider) volSlider.value = bgm.muted ? '0' : String(bgm.volume);
    };
    bgm.volume = initVol;
    applyVideoVolume(initVol);
    if (typeof b.audioStart === 'number') {
      const seekStart = () => {
        if (myToken !== activeBookToken) return;
        if (bgm.currentTime < b.audioStart) bgm.currentTime = b.audioStart;
      };
      bgm.addEventListener('loadedmetadata', seekStart, { once: true });
      if (bgm.readyState >= 1) seekStart();
    }
    if (typeof b.audioEnd === 'number') {
      const loopStart = typeof b.audioStart === 'number' ? b.audioStart : 0;
      bgm.addEventListener('timeupdate', () => {
        if (myToken !== activeBookToken) return;
        if (bgm.currentTime >= b.audioEnd) bgm.currentTime = loopStart;
      });
    }
    bgm.play().then(() => {
      if (myToken !== activeBookToken) {
        if (!bgm.dataset.fadingOut) killMedia(bgm);
        return;
      }
      syncMuteUi();
    }).catch(() => {
      if (myToken !== activeBookToken) return;
      bgm.muted = true;
      syncMuteUi();
    });
    muteBtn.addEventListener('click', () => {
      if (myToken !== activeBookToken) return;
      if (bgm.paused) {
        bgm.muted = false;
        if (bgm.volume === 0) bgm.volume = 1;
        bgm.play().then(() => {
          if (myToken !== activeBookToken) {
            if (!bgm.dataset.fadingOut) killMedia(bgm);
            return;
          }
          syncMuteUi();
        }).catch(() => {});
      } else {
        bgm.muted = !bgm.muted;
        if (!bgm.muted && bgm.volume === 0) bgm.volume = 1;
        applyVideoVolume(bgm.volume, bgm.muted);
        syncMuteUi();
      }
    });
    if (volSlider) {
      volSlider.addEventListener('input', () => {
        if (myToken !== activeBookToken) return;
        const v = parseFloat(volSlider.value);
        bgm.volume = v;
        bgm.muted = v === 0;
        if (v > 0 && bgm.paused) {
          bgm.play().then(() => {
            if (myToken !== activeBookToken && !bgm.dataset.fadingOut) killMedia(bgm);
          }).catch(() => {});
        }
        applyVideoVolume(v, bgm.muted);
        syncMuteUi();
      });
    }
  } else if (hasUnmutedVid && muteBtn) {
    let vidMuted = false;
    let vidVol = 1;
    applyVideoVolume(vidVol, false);
    const syncVidMute = () => {
      if (myToken !== activeBookToken) return;
      const muted = vidMuted || vidVol === 0;
      muteBtn.classList.toggle('is-muted', muted);
      muteBtn.querySelector('.pam-icon').textContent = muted ? '🔇' : '🔊';
      muteBtn.querySelector('.pam-label').textContent = muted ? 'Muted' : 'Sound On';
      applyVideoVolume(vidVol, muted);
      if (volSlider) volSlider.value = muted ? '0' : String(vidVol);
    };
    muteBtn.addEventListener('click', () => {
      if (myToken !== activeBookToken) return;
      vidMuted = !vidMuted;
      if (!vidMuted && vidVol === 0) vidVol = 1;
      syncVidMute();
    });
    if (volSlider) {
      volSlider.addEventListener('input', () => {
        if (myToken !== activeBookToken) return;
        vidVol = parseFloat(volSlider.value);
        vidMuted = vidVol === 0;
        syncVidMute();
      });
    }
  }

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
  activeBookToken++;
  if (ribbonRafId) {
    cancelAnimationFrame(ribbonRafId);
    ribbonRafId = null;
  }
  fadeOutPanelMedia(false, 600);
  ribbonState = null;
  focusB.openT = 0;
  const b = focusB;
  b.v.rz += 40;
  focusB = null;
  document.body.classList.remove('focus', 'nav-sides');
}

function cycle(dir) {
  if (!focusB) return;
  const act = BOOKS.filter(b => b.active && b.id !== 'image/Gemini_BKU.png' && b.id !== 'image/Gemini_robotika.png' && b.id !== 'image/Gemini_2.png');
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
  const ctaT = $('#ctaT');
  if (ctaT) ctaT.textContent = m === 'grid' ? 'Back to Orbit' : 'View Collections';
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
    if (focusB || document.body.classList.contains('about-open') || e.target.closest('#res')) return;
    e.preventDefault();
    phaseV += (e.deltaY + e.deltaX) * .00009;
  }, { passive: false });

  $('#close').onclick = closeBook;
  $('#prev').onclick = () => cycle(-1);
  $('#next').onclick = () => cycle(1);
  const pReadBtn = $('#pRead');
  if (pReadBtn) pReadBtn.onclick = () => {
    if (!focusB) return;
    focusB.openT = focusB.openT > .5 ? .28 : .92;
    toast(focusB.openT > .5 ? 'Opened to the first page' : 'Sample closed');
  };

  const ctaBtn = $('#cta');
  if (ctaBtn) ctaBtn.onclick = () => setMode(mode === 'grid' ? 'orbit' : 'grid');
  const exploreBtn = $('#exploreBtn');
  if (exploreBtn) {
    exploreBtn.onclick = () => {
      const muro = BOOKS.find(b => b.id === 'image/Gemini_Muro.png');
      if (muro) openBook(muro);
    };
  }
  $$('#layoutBtns button').forEach(b => {
    b.onclick = () => setMode(b.dataset.l);
  });

  const aboutBgm = $('#aboutBgm');
  const aboutMuteBtn = $('#aboutAudioMute');
  const aboutVolSlider = $('#aboutAudioVol');
  let aboutVol = 1;
  let aboutMuted = false;
  let aboutFadeRaf = null;
  let aboutFadeTimer = null;

  const syncAboutAudioUi = () => {
    if (!aboutMuteBtn || !aboutBgm) return;
    const isMuted = aboutMuted || aboutBgm.paused || aboutVol === 0;
    aboutMuteBtn.classList.toggle('is-muted', isMuted);
    aboutMuteBtn.querySelector('.pam-icon').textContent = isMuted ? '🔇' : '🔊';
    aboutMuteBtn.querySelector('.pam-label').textContent = isMuted ? 'Muted' : 'Sound On';
    if (aboutVolSlider) aboutVolSlider.value = isMuted ? '0' : String(aboutVol);
  };

  if (aboutBgm && aboutMuteBtn) {
    aboutMuteBtn.addEventListener('click', () => {
      if (!document.body.classList.contains('about-open')) return;
      if (aboutBgm.paused) {
        aboutMuted = false;
        if (aboutVol === 0) aboutVol = 1;
        aboutBgm.volume = aboutVol;
        aboutBgm.muted = false;
        aboutBgm.play().then(() => {
          if (!document.body.classList.contains('about-open')) {
            aboutBgm.pause();
            return;
          }
          syncAboutAudioUi();
        }).catch(() => {});
      } else {
        aboutMuted = !aboutMuted;
        if (!aboutMuted && aboutVol === 0) aboutVol = 1;
        aboutBgm.volume = aboutVol;
        aboutBgm.muted = aboutMuted;
        syncAboutAudioUi();
      }
    });
    if (aboutVolSlider) {
      aboutVolSlider.addEventListener('input', () => {
        if (!document.body.classList.contains('about-open')) return;
        aboutVol = parseFloat(aboutVolSlider.value);
        aboutMuted = aboutVol === 0;
        aboutBgm.volume = aboutVol;
        aboutBgm.muted = aboutMuted;
        if (aboutVol > 0 && aboutBgm.paused) {
          aboutBgm.play().then(() => {
            if (!document.body.classList.contains('about-open')) aboutBgm.pause();
          }).catch(() => {});
        }
        syncAboutAudioUi();
      });
    }
  }

  let aboutToken = 0;
  const fadeOutAboutBgm = () => {
    if (!aboutBgm) return;
    if (aboutFadeRaf) {
      cancelAnimationFrame(aboutFadeRaf);
      aboutFadeRaf = null;
    }
    if (aboutFadeTimer) {
      clearTimeout(aboutFadeTimer);
      aboutFadeTimer = null;
    }
    if (aboutBgm.paused || aboutBgm.muted || aboutBgm.volume <= 0) {
      aboutBgm.pause();
      aboutBgm.volume = aboutVol;
      return;
    }
    const myToken = aboutToken;
    const startVol = aboutBgm.volume;
    const startTime = performance.now();
    const duration = 650;
    const finishFade = () => {
      if (aboutFadeRaf) {
        cancelAnimationFrame(aboutFadeRaf);
        aboutFadeRaf = null;
      }
      if (aboutFadeTimer) {
        clearTimeout(aboutFadeTimer);
        aboutFadeTimer = null;
      }
      if (myToken !== aboutToken || document.body.classList.contains('about-open')) return;
      aboutBgm.pause();
      aboutBgm.volume = aboutVol;
    };
    const stepFade = () => {
      if (myToken !== aboutToken) return;
      const t = Math.max(0, Math.min(1, (performance.now() - startTime) / duration));
      try {
        aboutBgm.volume = Math.max(0, Math.min(1, startVol * (1 - t) * (1 - t)));
      } catch (_) {}
      if (t < 1 && !document.body.classList.contains('about-open')) {
        aboutFadeRaf = requestAnimationFrame(stepFade);
      } else {
        finishFade();
      }
    };
    aboutFadeTimer = setTimeout(finishFade, duration + 100);
    aboutFadeRaf = requestAnimationFrame(stepFade);
  };

  let nudgeLanyard = null;
  let updateAboutDecoLayout = null;
  const toggleAbout = open => {
    const aboutPage = $('#aboutPage');
    if (!aboutPage) return;
    const myToken = ++aboutToken;
    document.body.classList.toggle('about-open', open);
    aboutPage.setAttribute('aria-hidden', String(!open));
    if (open) {
      aboutPage.scrollTop = 0;
      if (nudgeLanyard) nudgeLanyard();
      if (updateAboutDecoLayout) requestAnimationFrame(updateAboutDecoLayout);
      if (aboutFadeRaf) {
        cancelAnimationFrame(aboutFadeRaf);
        aboutFadeRaf = null;
      }
      if (aboutFadeTimer) {
        clearTimeout(aboutFadeTimer);
        aboutFadeTimer = null;
      }
      if (aboutBgm) {
        aboutBgm.volume = aboutVol;
        aboutBgm.muted = aboutMuted;
        aboutBgm.play().then(() => {
          if (myToken !== aboutToken || !document.body.classList.contains('about-open')) {
            aboutBgm.pause();
            aboutBgm.volume = aboutVol;
            return;
          }
          syncAboutAudioUi();
        }).catch(() => {
          if (myToken !== aboutToken) return;
          aboutMuted = true;
          aboutBgm.muted = true;
          syncAboutAudioUi();
        });
      }
    } else {
      fadeOutAboutBgm();
    }
  };
  document.addEventListener('click', e => {
    if (e.target.closest('#aboutBtn')) {
      e.preventDefault();
      toggleAbout(true);
    } else if (e.target.closest('#aboutClose')) {
      e.preventDefault();
      toggleAbout(false);
    } else if (e.target.closest('#aboutExploreBtn')) {
      e.preventDefault();
      toggleAbout(false);
      const muro = BOOKS.find(b => b.id === 'image/Gemini_Muro.png');
      if (muro) openBook(muro);
    }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('about-open')) {
      toggleAbout(false);
    }
  });
  const aboutPage = $('#aboutPage');
  const lanyardCol = $('#aboutLanyardCol');
  const lanyardRig = $('#lanyardRig');
  const lanyardCard = $('#lanyardCard');
  const lanyardGlare = $('#lanyardGlare');
  const lanyardPathEdge = $('#lanyardPathEdge');
  const lanyardPathCore = $('#lanyardPathCore');
  if (aboutPage && lanyardCol && lanyardRig && lanyardCard) {
    lanyardRig.style.animation = 'none';
    lanyardCard.style.cursor = 'grab';

    const STRAP_L = 116;       // rest strap length in px from anchor to metal ring
    const GRAVITY = 1550;      // px/s²
    const STRAP_K = 105;       // firm woven nylon strap stiffness
    const STRAP_DAMP = 7.5;    // vertical strap catch damping
    const L_SLACK = STRAP_L - GRAVITY / STRAP_K; // exact equilibrium at (0, 0)

    let px = 0, py = 0, vx = 0, vy = 0;
    let ang = 0, angV = 0;     // independent swivel-clip card angle (rad)
    let ry = 0, ryV = 0;       // subtle 3D flutter twist (deg)
    let dragging = false;
    let dragX = 0, dragY = 0;
    let startX = 0, startY = 0;
    let hoverLastX = null, hoverLastY = null;
    let dragLastX = 0, dragLastY = 0, dragLastT = 0;
    let throwVx = 0, throwVy = 0;
    let lastFrameT = performance.now();

    const updateStrap = (breeze) => {
      if (!lanyardPathEdge || !lanyardPathCore) return;
      const colW = lanyardCol.clientWidth || 320;
      const ax = colW * 0.5;
      const ay = 0;
      const ex = ax + px;
      const ey = STRAP_L + py;
      const dist = Math.hypot(ex - ax, ey - ay);
      // Slack bows slightly when falling/loose; taut pulls straight with faint breeze curve
      const slack = Math.max(0, STRAP_L - dist);
      const bow = dragging ? 0 : breeze * (3 + slack * 0.14);
      const cx = ax + (ex - ax) * 0.42 + bow;
      const cy = ay + (ey - ay) * 0.5 + slack * 0.18;
      const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
      lanyardPathEdge.setAttribute('d', d);
      lanyardPathCore.setAttribute('d', d);
    };

    // Drop-from-top entrance whenever About Me is opened
    nudgeLanyard = () => {
      px = -26;
      py = -380;
      vx = 48;
      vy = 40;
      ang = 0.24;
      angV = -0.45;
      ry = -15;
      ryV = 22;
      dragging = false;
    };

    const stepLanyard = now => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameT) * 0.001));
      lastFrameT = now;
      if (!document.body.classList.contains('about-open')) {
        requestAnimationFrame(stepLanyard);
        return;
      }
      const t = now * 0.001;

      // Natural irregular wind gusts (overlapping incommensurate waves + slow gust envelope)
      const gustEnv = Math.pow(
        0.5 + 0.5 * Math.sin(t * 0.34 + 0.6) * Math.sin(t * 0.19 - 0.8),
        1.4
      );
      const breeze = (
        Math.sin(t * 0.83) * 0.55 +
        Math.sin(t * 1.47 + 1.9) * 0.3 +
        Math.sin(t * 2.31 + 4.1) * 0.15
      ) * (0.25 + gustEnv * 0.95);

      const sub = 3;
      const h = dt / sub;
      for (let s = 0; s < sub; s++) {
        const prevVx = vx;
        if (dragging) {
          const fx = (dragX - px) * 260;
          const fy = (dragY - py) * 260;
          vx += fx * h;
          vy += fy * h;
          vx *= Math.exp(-16 * h);
          vy *= Math.exp(-16 * h);
        } else {
          // Gravity + organic sideways breeze
          vx += breeze * 58 * h;
          vy += GRAVITY * h;

          // Taut nylon strap constraint (free fall when slack, firm catch + subtle bounce when taut)
          const dx = px;
          const dy = STRAP_L + py;
          const dist = Math.hypot(dx, dy) || 0.0001;
          if (dist > L_SLACK) {
            const nx = dx / dist;
            const ny = dy / dist;
            const stretch = dist - L_SLACK;
            const radVel = vx * nx + vy * ny;
            const fStrap = stretch * STRAP_K + radVel * STRAP_DAMP;
            if (fStrap > 0) {
              vx -= nx * fStrap * h;
              vy -= ny * fStrap * h;
            }
          }

          // Light natural air drag (sideways swings linger, vertical bounce settles faster)
          vx *= Math.exp(-0.92 * h);
          vy *= Math.exp(-1.18 * h);
        }

        px += vx * h;
        py += vy * h;

        // Swivel-clip secondary pendulum angle with inertial lag
        const strapAng = -Math.atan2(px, Math.max(30, STRAP_L + py));
        const accelX = (vx - prevVx) / h;
        const accelLag = Math.max(-0.32, Math.min(0.32, accelX * 0.00012));
        const targetAng = Math.max(-0.68, Math.min(0.68, strapAng + accelLag + (dragging ? 0 : breeze * 0.025)));
        angV += (targetAng - ang) * 58 * h;
        angV *= Math.exp(-5.4 * h);
        ang += angV * h;

        // Gentle 3D card flutter from wind and swing velocity
        const targetRy = dragging
          ? Math.max(-18, Math.min(18, vx * 0.015))
          : Math.max(-15, Math.min(15, breeze * 6.5 + vx * 0.018));
        ryV += (targetRy - ry) * 28 * h;
        ryV *= Math.exp(-4.8 * h);
        ry += ryV * h;
      }

      const rotZDeg = (ang * 180) / Math.PI;
      const rotXDeg = Math.max(-14, Math.min(14, -vy * 0.01 + (dragging ? 0 : Math.sin(t * 1.15) * 1.6)));
      lanyardRig.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotateZ(${rotZDeg.toFixed(2)}deg)`;
      lanyardCard.style.transform = `rotateX(${rotXDeg.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

      // Dynamic shadow deepens slightly as card lifts or swings away
      const shX = (-px * 0.12 - ry * 0.5).toFixed(1);
      const shY = (24 + Math.max(-10, -py * 0.08)).toFixed(1);
      lanyardCard.style.boxShadow = `${shX}px ${shY}px 48px rgba(40, 30, 20, .16), inset 0 1px 2px rgba(255, 255, 255, .95), inset 0 -1px 2px rgba(20, 20, 20, .06)`;

      if (lanyardGlare) {
        const mag = Math.min(1, (Math.hypot(px, py) / 95) + Math.abs(ry) / 30);
        lanyardGlare.style.opacity = (mag * 0.5).toFixed(2);
        lanyardGlare.style.background = `radial-gradient(circle at ${(50 + ry * 1.8 + px * 0.12).toFixed(1)}% ${(45 + rotXDeg * 1.5).toFixed(1)}%, rgba(255,255,255,0.58), transparent 62%)`;
      }
      updateStrap(breeze);
      requestAnimationFrame(stepLanyard);
    };
    requestAnimationFrame(stepLanyard);
    addEventListener('resize', () => updateStrap(0));

    // Brushing/touching the card with the cursor gently nudges it like real air/touch
    lanyardCard.addEventListener('pointermove', e => {
      if (dragging) return;
      if (hoverLastX !== null && hoverLastY !== null) {
        const dx = Math.max(-28, Math.min(28, e.clientX - hoverLastX));
        const dy = Math.max(-28, Math.min(28, e.clientY - hoverLastY));
        vx += dx * 2.4;
        vy += dy * 1.1;
        ryV += dx * 1.1;
      }
      hoverLastX = e.clientX;
      hoverLastY = e.clientY;
    });
    lanyardCard.addEventListener('pointerleave', () => {
      hoverLastX = null;
      hoverLastY = null;
    });

    lanyardCard.addEventListener('pointerdown', e => {
      e.preventDefault();
      dragging = true;
      lanyardCard.style.cursor = 'grabbing';
      startX = e.clientX - px;
      startY = e.clientY - py;
      dragX = px;
      dragY = py;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragLastT = performance.now();
      throwVx = 0;
      throwVy = 0;
    });
    addEventListener('pointermove', e => {
      if (!dragging) return;
      dragX = Math.max(-240, Math.min(460, e.clientX - startX));
      dragY = Math.max(-120, Math.min(260, e.clientY - startY));
      const now = performance.now();
      const dtm = Math.max(0.004, (now - dragLastT) * 0.001);
      const instVx = (e.clientX - dragLastX) / dtm;
      const instVy = (e.clientY - dragLastY) / dtm;
      throwVx = throwVx * 0.55 + Math.max(-1400, Math.min(1400, instVx)) * 0.45;
      throwVy = throwVy * 0.55 + Math.max(-1400, Math.min(1400, instVy)) * 0.45;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragLastT = now;
    });
    const releaseLanyard = () => {
      if (!dragging) return;
      dragging = false;
      lanyardCard.style.cursor = 'grab';
      // Keep natural flick momentum on release
      vx = throwVx * 0.72;
      vy = throwVy * 0.62;
    };
    addEventListener('pointerup', releaseLanyard);
    addEventListener('pointercancel', releaseLanyard);
  }

  /* ---------- About Me: Knitwear-style winding thread + geometric scroll parallax ---------- */
  const aboutDeco = $('#aboutDeco');
  const aboutYarn = $('#aboutYarn');
  const aboutYarnBg = $('#aboutYarnBg');
  const aboutYarnFg = $('#aboutYarnFg');
  const abGeos = $$('#aboutDeco .ab-geo');
  if (aboutPage && aboutDeco && aboutYarn && aboutYarnBg && aboutYarnFg && abGeos.length) {
    let yarnLen = 0;
    let totalH = 1;
    let smoothScroll = 0;
    let decoDirty = true;

    const renderAboutDeco = () => {
      if (!document.body.classList.contains('about-open')) return;
      const targetScroll = aboutPage.scrollTop;
      const diff = targetScroll - smoothScroll;
      if (Math.abs(diff) > 0.2 || decoDirty) {
        smoothScroll += diff * 0.14;
        if (Math.abs(diff) <= 0.2) smoothScroll = targetScroll;
        const vh = aboutPage.clientHeight || window.innerHeight;
        const prog = Math.max(0, Math.min(1, (smoothScroll + vh * 0.68) / Math.max(1, totalH)));
        if (yarnLen > 0) {
          aboutYarnFg.style.strokeDashoffset = (yarnLen * (1 - prog)).toFixed(1);
        }
        const maxS = Math.max(1, totalH - vh);
        const sNorm = smoothScroll / maxS;
        abGeos.forEach((g, idx) => {
          const speed = parseFloat(g.dataset.speed) || 0.15;
          const rot = parseFloat(g.dataset.rot) || 12;
          const dy = (sNorm - 0.5) * vh * speed * 1.4;
          const dx = Math.sin((sNorm * Math.PI * 1.5) + idx) * 14;
          const rz = (sNorm - 0.5) * rot * 2;
          g.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rz.toFixed(2)}deg)`;
        });
        decoDirty = Math.abs(targetScroll - smoothScroll) > 0.2;
      }
      if (decoDirty) requestAnimationFrame(renderAboutDeco);
    };

    updateAboutDecoLayout = () => {
      totalH = Math.max(aboutPage.scrollHeight, aboutPage.clientHeight);
      const W = aboutPage.clientWidth || window.innerWidth;
      aboutDeco.style.height = `${totalH}px`;
      aboutYarn.setAttribute('viewBox', `0 0 ${W} ${totalH}`);
      const pts = abGeos.map(g => {
        const cx = g.offsetLeft + g.offsetWidth * 0.5;
        const cy = g.offsetTop + g.offsetHeight * 0.5;
        return [cx, cy];
      });
      if (!pts.length) return;
      let x0 = pts[0][0];
      let y0 = 0;
      let d = `M ${x0.toFixed(1)} 0`;
      for (const [x, y] of pts) {
        const m = (y - y0) * 0.55;
        d += ` C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)} ${x.toFixed(1)} ${(y - m).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
        x0 = x;
        y0 = y;
      }
      d += ` C ${x0.toFixed(1)} ${(y0 + 80).toFixed(1)} ${(W * 0.5).toFixed(1)} ${(totalH - 60).toFixed(1)} ${(W * 0.5).toFixed(1)} ${totalH.toFixed(1)}`;
      aboutYarnBg.setAttribute('d', d);
      aboutYarnFg.setAttribute('d', d);
      yarnLen = aboutYarnFg.getTotalLength();
      aboutYarnFg.style.strokeDasharray = yarnLen.toFixed(1);
      decoDirty = true;
      requestAnimationFrame(renderAboutDeco);
    };

    aboutPage.addEventListener('scroll', () => {
      if (!decoDirty) {
        decoDirty = true;
        requestAnimationFrame(renderAboutDeco);
      }
    }, { passive: true });
    addEventListener('resize', () => {
      if (document.body.classList.contains('about-open') && updateAboutDecoLayout) {
        updateAboutDecoLayout();
      }
    });
  }
}
