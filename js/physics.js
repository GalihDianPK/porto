/* ---------- ring path: superellipse (n=4) sampled by arc length so books are evenly spaced ---------- */
let PATH = null;

function buildPath(rx, ry) {
  const pts = [];
  const M = 720;
  let L = 0;
  for (let i = 0; i <= M; i++) {
    const a = i / M * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = Math.sign(c) * Math.pow(Math.abs(c), .5) * rx;
    const y = Math.sign(s) * Math.pow(Math.abs(s), .5) * ry;
    if (i) L += Math.hypot(x - pts[i - 1].x, y - pts[i - 1].y);
    pts.push({ x, y, L });
  }
  PATH = { pts, L, rx, ry };
}

function onPath(u) {
  u = ((u % 1) + 1) % 1;
  const tgt = u * PATH.L;
  const p = PATH.pts;
  let lo = 0;
  let hi = p.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (p[m].L < tgt) lo = m;
    else hi = m;
  }
  const k = (tgt - p[lo].L) / Math.max(1e-6, p[hi].L - p[lo].L);
  return {
    x: p[lo].x + (p[hi].x - p[lo].x) * k,
    y: p[lo].y + (p[hi].y - p[lo].y) * k
  };
}

/* ---------- layouts (targets) ---------- */
const FOCUS_PAIRS = [
  ['image/Gemini_BKU.png', 'image/Gemini_Vsat.png'],
  ['image/Gemini_2.png', 'image/Gemini_Generated_Image_586472a87cf3aa8d.png'],
  ['image/Gemini_Muro.png', 'image/Gemini_robotika.png']
];

function getFocusPair(bId) {
  return focusB ? FOCUS_PAIRS.find(p => p.includes(focusB.id) && p.includes(bId)) : null;
}

function targets(t) {
  const act = BOOKS.filter(b => b.active);
  const n = Math.max(1, act.length);
  const cx = W / 2;
  const cy = H * (MOB ? .5 : .53);
  const par = (b, d) => ({ x: (mx - .5) * -38 * d, y: (my - .5) * -26 * d });

  BOOKS.forEach(b => {
    const tg = b.tg;
    const k = act.indexOf(b);
    const d = .6 + b.seed * .8;
    const bob = Math.sin(t * .7 + b.i * 1.7) * 5;
    const sway = Math.sin(t * .45 + b.i) * 2.2;

    if (focusB) {
      const pair = getFocusPair(b.id);
      if (b === focusB || pair) {
        if (b.nobg) {
          const offset = pair ? (MOB ? 110 : 210) * (b.id === pair[0] ? -1 : 1) : 0;
          const fx = W / 2 + offset;
          const fy = H * .52;
          const baseScale = pair ? (MOB ? .76 : .9) : (MOB ? .92 : 1.08);
          Object.assign(tg, {
            x: fx,
            y: fy + Math.sin(t * 2.1) * 10,
            z: 80 + Math.sin(t * 1.5) * 14,
            rz: Math.sin(t * 1.25) * 5,
            rx: (my - .5) * -8 + Math.cos(t * 1.7) * 5,
            ry: (mx - .5) * 16 + Math.sin(t * 1.15) * 10,
            s: baseScale + Math.sin(t * 2.1) * .02,
            o: pair ? .30 : .28,
            open: 0
          });
        } else {
          const fs = MOB ? Math.min(1.25, H * .32 / BH) : Math.min(1.6, H * .56 / BH);
          // spine sits so the opened cover (≈ one book width to the left) stays on screen
          const fx = MOB ? W / 2 + BW * fs * .28 : Math.max(BW * fs * 1.5 + 30, W * .53 - BW * fs / 2 - 24);
          Object.assign(tg, {
            x: fx,
            y: MOB ? H * .34 : H * .5,
            z: 120,
            rz: 0,
            rx: (my - .5) * -6,
            ry: -12 + (mx - .5) * 10,
            s: fs,
            o: 1,
            open: b.openT || 0
          });
        }
      } else {
        const a = Math.atan2(b.p.y - cy, b.p.x - cx);
        Object.assign(tg, {
          x: cx + Math.cos(a) * W * .62,
          y: cy + Math.sin(a) * H * .62,
          z: -200,
          rz: b.tilt * 1.4,
          rx: 0,
          ry: 0,
          s: .8,
          o: .0,
          open: 0
        });
      }
      return;
    }

    if (!b.active) {
      Object.assign(tg, {
        y: H + BH * 1.2,
        z: 0,
        rz: b.tilt + 60 * (b.seed - .5),
        s: .9,
        o: 0,
        open: 0,
        rx: 30,
        ry: 0
      });
      return;
    }

    if (mode === 'orbit') {
      const rx = MOB ? W * .42 : W * .40;
      const ry = MOB ? H * .36 : H * .37;
      if (!PATH || PATH.rx !== rx || PATH.ry !== ry) buildPath(rx, ry);
      const q = onPath(phase / (Math.PI * 2) + k / n);
      // keep the logo + search clear: books crossing the top middle rise out and shrink a little
      const topPush = q.y < 0 ? Math.max(0, 1 - Math.abs(q.x) / (W * .24)) * Math.min(1, -q.y / ry * 1.4) : 0;
      const p = par(b, d);
      let x = cx + q.x + p.x;
      let y = cy + q.y - Math.pow(topPush, .8) * (H * .14 + BH * .25) + p.y + bob;
      // safe zone padding so 3D objects never overlap corner UI text
      const padX = MOB ? 46 : 90;
      const padTop = MOB ? 88 : 96;
      const padBot = MOB ? 76 : 86;
      x = Math.max(padX, Math.min(W - padX, x));
      y = Math.max(padTop, Math.min(H - padBot, y));
      // cursor repel
      const dx = x - px;
      const dy = y - py;
      const dist = Math.hypot(dx, dy);
      const R = BW * 1.15;
      if (!b.hov && dist < R && !drag) {
        const f = (1 - dist / R) * BW * .32;
        x += dx / dist * f;
        y += dy / dist * f;
      }
      const baseS = b.nobg ? (MOB ? .38 : .41) : .82;
      Object.assign(tg, {
        x,
        y,
        z: b.hov ? 70 : 0,
        rz: b.tilt + sway + (b.hov ? -b.tilt * .55 : 0),
        rx: (my - .5) * -16 + (b.hov ? -6 : 0),
        ry: (mx - .5) * 22 + (b.hov ? 8 : 0),
        s: baseS * (1 - topPush * .22) * (b.hov ? 1.08 : 1),
        o: 1,
        open: b.hov ? .06 : 0
      });
    } else {
      // grid
      const cols = MOB ? 3 : Math.min(6, n);
      const rows = Math.ceil(n / cols);
      const gw = MOB ? (W * .90) / cols : Math.min(W * .145, 220);
      const gh = MOB ? (H * .50) / Math.max(1, rows) : Math.min(H * .24, 200);
      const col = k % cols;
      const row = Math.floor(k / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const x = cx + (col - (inRow - 1) / 2) * gw + (mx - .5) * -12;
      const y = H * (MOB ? .68 : .69) + (row - (rows - 1) / 2) * gh + (my - .5) * -8;
      const bw = b.w || BW;
      const bh = b.h || BH;
      const gridS = b.nobg
        ? Math.min((gw * .86) / bw, (gh * .84) / bh)
        : (MOB ? .82 : Math.min(.78, (H * .24) / BH));
      Object.assign(tg, {
        x,
        y,
        z: b.hov ? 60 : 0,
        rz: (b.hov ? 0 : b.tilt * .12) + sway * .3,
        rx: (my - .5) * -12 + (b.hov ? -8 : 0),
        ry: (mx - .5) * 16,
        s: gridS * (b.hov ? 1.08 : 1),
        o: 1,
        open: b.hov ? .08 : 0
      });
    }
  });
}

/* ---------- physics ---------- */
const K = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 };
const C = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 };

function step(b, dt) {
  for (const k in K) {
    if (b === drag?.b && (k === 'x' || k === 'y')) continue;
    const a = (b.tg[k] - b.p[k]) * K[k] - b.v[k] * C[k];
    b.v[k] += a * dt;
    b.p[k] += b.v[k] * dt;
  }
}

function render(b, zi) {
  const p = b.p;
  const bw = b.w || BW;
  const bh = b.h || BH;
  b.el.style.transform = `translate3d(${p.x - bw / 2}px,${p.y - bh / 2}px,${p.z}px) rotateZ(${p.rz}deg) rotateX(${p.rx}deg) rotateY(${p.ry}deg) scale(${p.s})`;
  b.el.style.opacity = Math.max(0, Math.min(1, p.o));
  b.el.style.zIndex = zi;
  b.front.style.setProperty('--open', Math.max(0, p.open).toFixed(4));
  b.front.style.setProperty('--gx', ((p.ry - (p.rz * .4)) * 1.6) + '%');

  const lift = Math.max(0, p.z) / 120;
  b.sh.style.transform = `translate(${p.x - bw / 2 + 10 + lift * 26 + (p.x - W / 2) * .02}px,${p.y - bh / 2 + 22 + lift * 46}px) rotate(${p.rz}deg) scale(${p.s * (.94 - lift * .06)})`;
  b.sh.style.opacity = Math.max(0, Math.min(1, p.o)) * (.8 - lift * .35);
  b.sh.style.zIndex = zi - 1;
}

/* ---------- loop ---------- */
let last = performance.now();

function loop(now) {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  const t = (now - t0) / 1000;

  if (document.body.classList.contains('about-open')) {
    requestAnimationFrame(loop);
    return;
  }

  if (mode === 'orbit' && !focusB && !stageDrag) phase += dt * .035;
  phase += phaseV;
  phaseV *= Math.pow(.93, dt * 60);

  targets(t);
  const order = [...BOOKS].sort((a, b) => (a.p.z + a.p.s * 40) - (b.p.z + b.p.s * 40));
  order.forEach((b, i) => {
    const isPair = Boolean(getFocusPair(b.id));
    if (focusB && b !== focusB && !isPair && b.p.o <= 0.01) {
      b.el.style.opacity = '0';
      b.sh.style.opacity = '0';
      return;
    }
    // staggered intro: books burst out from the headline
    const delay = .25 + b.i * .07;
    if (t < delay) {
      b.p.x = W / 2;
      b.p.y = H * .52;
      b.p.s = .15;
      b.p.o = 0;
      b.p.rz = b.tilt * 3;
    }
    const sub = 4;
    for (let s = 0; s < sub; s++) step(b, dt / sub);
    render(b, b === focusB ? 65 : isPair ? 64 : (b === drag?.b || b.hov) ? 28 : 2 + i * 2);
  });

  requestAnimationFrame(loop);
}
