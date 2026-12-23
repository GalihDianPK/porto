const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const REC = /[?&]rec/.test(location.search);
if (REC) document.body.classList.add('rec');

const stage = $('#stage');
const tip = $('#tip');

/* ---------- shared state ---------- */
let W = innerWidth;
let H = innerHeight;
let MOB = W < 760;
let BW = 0;
let BH = 0;

let mode = 'orbit';
let focusB = null;
let cat = null;
let query = '';
let phase = -.35;
let phaseV = 0;
let mx = .5;
let my = .5;
let px = W / 2;
let py = H / 2;
let t0 = performance.now();
let intro = 0;
let drag = null;
let stageDrag = null;

const shelf = new Set();

/** Recompute responsive book dimensions and update CSS custom properties. */
function sizes() {
  W = innerWidth;
  H = innerHeight;
  MOB = W < 760;
  BW = MOB ? Math.min(W * .3, 140) : Math.max(130, Math.min(W * .128, 230));
  BH = BW * 1.327;
  stage.style.setProperty('--w', BW + 'px');
  BOOKS.forEach(b => {
    if (b.nobg) {
      const r = b.ratio || (1512 / 2688);
      if (r >= 0.95) {
        b.w = MOB ? Math.min(W * .66, 300) : Math.min(W * .34, 460);
      } else if (r >= 0.7) {
        b.w = MOB ? Math.min(W * .76, 340) : Math.min(W * .42, 580);
      } else {
        b.w = MOB ? Math.min(W * .86, 400) : Math.min(W * .50, 720);
      }
      b.h = b.w * r;
    } else {
      b.w = BW;
      b.h = BH;
    }
    b.b3d.style.setProperty('--w', b.w + 'px');
    b.b3d.style.setProperty('--h', b.h + 'px');
    b.b3d.style.setProperty('--d', (BW * .085) + 'px');
    b.sh.style.width = b.w + 'px';
    b.sh.style.height = b.h + 'px';
  });
}

/* ---------- toast ---------- */
let tt;
function toast(s) {
  $('#toast').textContent = s;
  $('#toast').classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => $('#toast').classList.remove('on'), 1900);
}
