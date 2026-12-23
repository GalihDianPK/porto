/* ---------- bootstrap ---------- */
buildBooks();
sizes();
addEventListener('resize', sizes);

initChips();
initInteractions();
initShelf();
initSearch();
initMiniBook();

document.fonts.ready.then(() =>
  requestAnimationFrame(t => {
    last = t;
    t0 = t;
    loop(t);
  })
);

window.__api = {
  openBook: i => openBook(BOOKS.find(b => b.i === i)),
  closeBook,
  setMode,
  BOOKS
};
