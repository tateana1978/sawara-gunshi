(() => {
  const BASE = '/sawara-gunshi/genpon/', MIN = 1, MAX = 1042;
  let panel, img, cap, cur = 0;
  const pad = n => String(n).padStart(4, '0');
  function build() {
    panel = document.createElement('aside');
    panel.className = 'gp-panel'; panel.setAttribute('aria-label', '原本の頁');
    panel.innerHTML = `<div class="gp-bar"><span class="gp-cap"></span>
      <button class="gp-prev" title="次の頁（左へめくる）">‹ 次頁</button><button class="gp-next" title="前の頁">前頁 ›</button>
      <a class="gp-open" target="_blank" rel="noopener" title="新しいタブで開く">拡大</a>
      <button class="gp-close" title="閉じる">✕</button></div>
      <div class="gp-body"><img alt="原本の頁画像"></div>`;
    document.body.appendChild(panel);
    img = panel.querySelector('img'); cap = panel.querySelector('.gp-cap');
    panel.querySelector('.gp-close').onclick = close;
    panel.querySelector('.gp-prev').onclick = () => show(cur + 1);  // 縦書き本：次の頁は左＝番号+1
    panel.querySelector('.gp-next').onclick = () => show(cur - 1);
    document.addEventListener('keydown', e => { if (!panel.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur + 1); if (e.key === 'ArrowRight') show(cur - 1); });
  }
  function show(n, label) {
    if (n < MIN || n > MAX) return;
    cur = n; const url = BASE + 'p' + pad(n) + '.webp';
    img.src = url; panel.querySelector('.gp-open').href = url;
    cap.textContent = label || ('スキャン ' + n + ' 枚目');
    panel.classList.add('open'); document.documentElement.classList.add('gp-on');
  }
  function close() { panel.classList.remove('open'); document.documentElement.classList.remove('gp-on'); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a.pg[data-pdf]'); if (!a) return;
    e.preventDefault(); if (!panel) build();
    show(+a.dataset.pdf, a.textContent.replace(/[〔〕]/g, ''));
  });
})();
