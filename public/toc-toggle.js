(() => {
  const KEY = 'sawara-toc-hidden', root = document.documentElement;
  let hidden = false;
  try { hidden = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (hidden) root.classList.add('toc-off');
  const set = v => { root.classList.toggle('toc-off', v); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} };
  function init() {
    const h = document.getElementById('starlight__on-this-page');
    if (!h) return;
    const close = document.createElement('button');
    close.className = 'toc-close'; close.type = 'button';
    close.title = 'この枠を閉じる'; close.setAttribute('aria-label', 'ページ内目次を閉じる');
    close.textContent = '✕';
    close.onclick = () => set(true);
    h.appendChild(close);
    const tab = document.createElement('button');
    tab.className = 'toc-tab'; tab.type = 'button';
    tab.title = 'ページ内の目次を開く'; tab.textContent = '目次';
    tab.onclick = () => set(false);
    document.body.appendChild(tab);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
