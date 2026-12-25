/* ---------- my shelf ---------- */
function syncSave() {
  const pSave = $('#pSave');
  if (!pSave) return;
  const on = focusB && shelf.has(focusB.i);
  pSave.textContent = on ? 'On your shelf ✓' : 'Add to shelf';
  pSave.classList.toggle('saved', !!on);
}

function renderShelf() {
  const shelfN = $('#shelfN');
  if (shelfN) shelfN.textContent = shelf.size;
  const shelfList = $('#shelfList');
  if (!shelfList) return;
  shelfList.innerHTML = shelf.size
    ? [...shelf].map(i => `<i data-i="${i}" title="${BYI[i].t}" style="background-image:url('${IMG(BYI[i].id, 200)}');background-color:${BYI[i].bg}"></i>`).join('')
    : '<div class="e">Nothing here yet — open a book and add it.</div>';

  $$('#shelfList i').forEach(x => {
    x.onclick = () => {
      $('#shelfDrop').classList.remove('on');
      openBook(BYI[+x.dataset.i]);
    };
  });
}

function initShelf() {
  renderShelf();

  const pSave = $('#pSave');
  if (pSave) pSave.onclick = () => {
    const b = focusB;
    if (!b) return;
    if (shelf.has(b.i)) {
      shelf.delete(b.i);
      renderShelf();
      syncSave();
      toast('Removed from your shelf');
      return;
    }
    shelf.add(b.i);
    syncSave();

    const r = b.front.getBoundingClientRect();
    const to = ($('#shelfBtn .n') || $('#shelfBtn')).getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'fly';
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background-image:url('${IMG(b.id, 300)}');background-color:${b.bg}`;
    document.body.appendChild(f);

    f.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${(to.left - r.left) * .55}px,${(to.top - r.top) * .4 - 80}px) scale(.45) rotate(-14deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${to.left - r.left + to.width / 2 - r.width * .04}px,${to.top - r.top}px) scale(.08) rotate(20deg)`, opacity: .4 }
    ], { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });

    setTimeout(() => {
      f.remove();
      renderShelf();
      const s = $('#shelfBtn');
      s.classList.add('bump');
      setTimeout(() => s.classList.remove('bump'), 380);
      toast(`“${b.t}” added to your shelf`);
    }, 900);
  };

  $('#shelfBtn').onclick = e => {
    e.stopPropagation();
    $('#shelfDrop').classList.toggle('on');
  };

  addEventListener('pointerdown', e => {
    if (!e.target.closest('#shelfDrop,#shelfBtn')) $('#shelfDrop').classList.remove('on');
    if (!e.target.closest('#search')) $('#res').classList.remove('on');
  });
}
