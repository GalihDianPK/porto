/* ---------- build books ---------- */
function buildBooks() {
  BOOKS.forEach(b => {
    const sh = document.createElement('div');
    sh.className = 'shadow';
    if (b.nobg) sh.style.display = 'none';
    stage.appendChild(sh);

    const el = document.createElement('div');
    el.className = b.nobg ? 'book nobg' : 'book';
    el.innerHTML = `<div class="b3d" style="--bg:${b.bg};--sp:${b.sp};--end:${b.end}">
      <div class="face back"></div><div class="face spine"></div><div class="face edge"></div><div class="face top"></div><div class="face bot"></div>
      <div class="face page1"><small>${b.cat} · Folio Room</small><b>${b.t}</b><p>${b.note}</p><i>${b.a} — ${b.yr}</i></div>
      <div class="face front"><div class="cv"><img alt="${b.t} cover" draggable="false" src="${IMG(b.id, 900)}"></div><div class="inside"></div></div></div>`;
    stage.appendChild(el);

    b.el = el;
    b.sh = sh;
    b.b3d = el.firstElementChild;
    b.front = el.querySelector('.front');

    // spring state
    b.p = { x: innerWidth / 2, y: innerHeight / 2, z: 0, rx: 0, ry: 0, rz: 0, s: .2, o: 0, open: 0 };
    b.v = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0, open: 0 };
    b.tg = { ...b.p };
    b.hov = 0;
    b.active = true;
    b.drop = 0;
  });
}

/* ---------- filtering ---------- */
function matches(b) {
  if (cat && b.cat !== cat) return false;
  if (!query) return true;
  const q = norm(query);
  return norm(b.t + ' ' + b.a + ' ' + b.cat + ' ' + (b.tags || []).join(' ')).includes(q);
}

function refilter() {
  BOOKS.forEach(b => {
    const a = matches(b);
    if (a !== b.active) {
      b.active = a;
      if (!a) {
        b.v.y -= 6;
        b.v.rz += (b.seed - .5) * 30;
      }
    }
  });
}

/* ---------- chips ---------- */
function initChips() {
  $('#chips').innerHTML =
    `<button class="chip on" data-c="">All<em>${BOOKS.length}</em></button>` +
    CATS.map(
      c => `<button class="chip" data-c="${c}">${c}<em>${BOOKS.filter(b => b.cat === c).length}</em></button>`
    ).join('');

  $$('.chip').forEach(ch => {
    ch.onclick = () => {
      const next = ch.dataset.c || null;
      cat = cat === next ? null : next;
      $$('.chip').forEach(x => x.classList.toggle('on', (cat || '') === x.dataset.c));
      refilter();
      phaseV += .03;
      toast(cat ? `${BOOKS.filter(matches).length} items in ${cat}` : `Showing all ${BOOKS.length} items`);
    };
  });
}
