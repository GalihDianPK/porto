/* ---------- search ---------- */
function esc(s) {
  return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

function hl(s) {
  if (!query) return esc(s);
  const i = norm(s).indexOf(norm(query));
  return i < 0
    ? esc(s)
    : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + query.length)) + '</mark>' + esc(s.slice(i + query.length));
}

function initSearch() {
  const q = $('#q');
  let sel = 0;

  const searchVisible = b => b.id !== 'image/Gemini_BKU.png' && b.id !== 'image/Gemini_robotika.png' && b.id !== 'image/Gemini_2.png';

  function renderRes() {
    const list = BOOKS.filter(b => searchVisible(b) && matches(b));
    sel = Math.min(sel, Math.max(0, list.length - 1));
    $('#res').innerHTML = list.length
      ? list.map((b, k) =>
          `<div class="r${k === sel ? ' sel' : ''}" data-i="${b.i}"><i style="background-image:url('${IMG(b.id, 120)}');background-color:${b.bg}"></i><div><b>${hl(b.t)}</b><span>${hl(b.a)} · ${b.cat}</span></div></div>`
        ).join('')
      : `<div class="none">No items match “${esc(query)}”. Try “arduino”, “ugtv” or “vsat”.</div>`;

    $$('.r').forEach(r => {
      r.onmouseenter = () => {
        BOOKS.forEach(b => b.hov = 0);
        BYI[+r.dataset.i].hov = 1;
      };
      r.onmouseleave = () => {
        BYI[+r.dataset.i].hov = 0;
      };
      r.onclick = () => {
        $('#res').classList.remove('on');
        q.blur();
        openBook(BYI[+r.dataset.i]);
      };
    });
  }

  q.addEventListener('input', () => {
    query = q.value.trim();
    sel = 0;
    refilter();
    renderRes();
    $('#res').classList.toggle('on', !!query || document.activeElement === q);
  });

  q.addEventListener('focus', () => {
    renderRes();
    $('#res').classList.add('on');
  });

  q.addEventListener('keydown', e => {
    const list = BOOKS.filter(b => searchVisible(b) && matches(b));
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      sel = (sel + 1) % Math.max(1, list.length);
      renderRes();
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      sel = (sel - 1 + list.length) % Math.max(1, list.length);
      renderRes();
    }
    if (e.key === 'Enter' && list[sel]) {
      $('#res').classList.remove('on');
      q.blur();
      openBook(list[sel]);
    }
    if (e.key === 'Escape') {
      q.value = '';
      query = '';
      refilter();
      q.blur();
      $('#res').classList.remove('on');
    }
  });

  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== q) {
      e.preventDefault();
      q.focus();
    }
    if (e.key === 'Escape' && document.activeElement !== q) closeBook();
    if (focusB && e.key === 'ArrowRight') cycle(1);
    if (focusB && e.key === 'ArrowLeft') cycle(-1);
  });
}
