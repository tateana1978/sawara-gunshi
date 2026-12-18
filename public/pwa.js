(() => {
  const KEY = 'sawara-icon-added', BASE = '/sawara-gunshi/';
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} };
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) set();   // アイコンから開いている＝作成済み

  if ('serviceWorker' in navigator) navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(() => {});

  // ブラウザが自動で「追加しますか？」を出さないように止め、ボタンを押したときだけ使う
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => { set(); remove(); });

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobile = isIOS || /Android|Mobile/.test(ua);
  let btn = null;
  function remove() { btn && btn.remove(); btn = null; document.querySelector('.pwa-dlg')?.remove(); }

  function guide() {
    const how = isIOS
      ? 'Safari の画面下（iPad は右上）にある<b>共有ボタン</b>（四角から矢印が上に出た印）を押し、<b>「ホーム画面に追加」</b>を選んでください。'
      : 'ブラウザ右上の<b>メニュー（︙）</b>を押し、<b>「ホーム画面に追加」</b>または<b>「アプリをインストール」</b>を選んでください。';
    const d = document.createElement('div'); d.className = 'pwa-dlg';
    d.innerHTML = `<div class="pwa-box" role="dialog" aria-label="ホーム画面にアイコンを追加">
      <img src="${BASE}icons/icon-192.png" alt="" width="56" height="56">
      <p class="pwa-t">ホーム画面にアイコンを追加</p>
      <p>${how}</p>
      <p class="pwa-s">アイコンはこのサイトへの近道を作るだけです。個人情報の取得や通知は行いません。</p>
      <div class="pwa-b"><button class="pwa-ok">追加しました</button><button class="pwa-no">閉じる</button></div></div>`;
    d.querySelector('.pwa-ok').onclick = () => { set(); remove(); };
    d.querySelector('.pwa-no').onclick = () => d.remove();
    d.onclick = e => { if (e.target === d) d.remove(); };
    document.body.appendChild(d);
  }

  async function onClick() {
    if (deferred) {
      deferred.prompt();
      const r = await deferred.userChoice; deferred = null;
      if (r.outcome === 'accepted') { set(); remove(); }
    } else guide();
  }

  function init() {
    if (standalone || get() || !isMobile) return;
    if (!document.querySelector('[data-has-hero]')) return;          // トップページだけ
    const host = document.querySelector('header .header'); if (!host) return;
    btn = document.createElement('button'); btn.className = 'pwa-btn'; btn.type = 'button';
    btn.innerHTML = `<img src="${BASE}icons/icon-192.png" alt="" width="20" height="20"><span>アイコン追加</span>`;
    btn.title = 'スマホのホーム画面に「早良郡志」のアイコンを追加します';
    btn.onclick = onClick; host.appendChild(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
