// スマホ表示で、いま読んでいるページの大区分（前編・後編の村名など）を「目次」バーの上に出す
(() => {
  const VIL = { hiikawa: '樋井川村', hara: '原村', taguma: '田隈村', irube: '入部村', wakiyama: '脇山村', uchino: '内野村',
    kanatake: '金武村', iki: '壱岐村', meinohama: '姪浜町', nokonoshima: '残島村', nishijin: '西新町' };
  const CH = { ch01: '第一章 総説', ch02: '第二章 行政', ch03: '第三章 交通水利', ch04: '第四章 産業', ch05: '第五章 教化', ch06: '第六章 防衛賑恤', ch07: '第七章 社寺史蹟名勝' };
  function init() {
    const p = location.pathname.replace(/^\/sawara-gunshi\//, '').split('/').filter(Boolean);
    const h1 = (document.querySelector('main h1')?.textContent || '').trim();
    let parts = null;
    if (p[0] === 'zenpen' && CH[p[1]]) parts = ['前編 郡の部', CH[p[1]], h1];
    else if (p[0] === 'kohen' && VIL[p[1]]) parts = ['後編 町村の部', VIL[p[1]], h1];
    else if (p[0] === 'front') parts = ['前付', h1];
    if (!parts) return;
    const d = document.createElement('div'); d.className = 'sl-crumb';
    parts.forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; if (i === 1 && parts.length === 3) s.className = 'big'; d.appendChild(s); });
    const nav = document.querySelector('mobile-starlight-toc nav');
    if (nav) { nav.prepend(d); document.documentElement.classList.add('has-crumb'); }
    else { d.classList.add('static'); document.querySelector('main .content-panel')?.before(d); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
