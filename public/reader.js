(() => {
  const synth = window.speechSynthesis;
  const content = document.querySelector('.sl-markdown-content');
  if (!content || document.querySelector('[data-has-hero]')) return;
  const canSpeak = !!(synth && window.SpeechSynthesisUtterance);
  const BASE = '/sawara-gunshi/';
  let dict = {}, keys = [], items = [], idx = 0, playing = false, rate = 1.0, voice = null, utter = null;
  const HL = ('highlights' in CSS) ? CSS.highlights : null;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };

  // ---------- 声の選択 ----------
  function pickVoice() {
    const vs = synth.getVoices().filter(v => /^ja/i.test(v.lang));
    const pref = [/Nanami/i, /Natural/i, /Online/i, /Google/i, /Kyoko/i, /O-ren/i];
    for (const p of pref) { const v = vs.find(x => p.test(x.name)); if (v) return v; }
    return vs[0] || null;
  }
  if (canSpeak) { voice = pickVoice(); } if (canSpeak && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = () => { voice = pickVoice(); };

  // ---------- 読み辞書 → ふりがな（各ページ初出のみ表示） ----------
  function addRuby() {
    const seen = new Set();
    const re = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, { acceptNode: n =>
      n.parentElement.closest('a.pg, rt, ruby, figcaption, .tw, h2, h3, code') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const t = n.nodeValue; re.lastIndex = 0; let m, last = 0, frag = null;
      while ((m = re.exec(t))) {
        if (seen.has(m[0])) continue;
        seen.add(m[0]); frag = frag || document.createDocumentFragment();
        frag.append(t.slice(last, m.index));
        const r = document.createElement('ruby'); r.className = 'yomi';
        r.append(m[0]); const rt = document.createElement('rt'); rt.textContent = dict[m[0]][0]; r.append(rt);
        frag.append(r); last = m.index + m[0].length;
      }
      if (frag) { frag.append(t.slice(last)); n.replaceWith(frag); }
    }
  }
  const toSpeech = s => keys.length ? s.replace(new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'), w => dict[w][0]) : s;

  // ---------- 読む単位（文）を作る ----------
  function collect() {
    items = [];
    const blocks = content.querySelectorAll(':scope > h2, :scope > h3, :scope > p, :scope > .box, :scope > figure, :scope > .tw, :scope > div.tw');
    blocks.forEach(el => {
      if (el.matches('figure')) {
        const cap = el.querySelector('figcaption')?.innerText.replace(/〔原本[^〕]*〕/g, '') || '';
        items.push({ el, text: (el.classList.contains('tfig') ? '表。' : '図。') + cap, range: null }); return;
      }
      if (el.matches('.tw')) { items.push({ el, text: '表。', range: null }); return; }
      // テキストノードと位置の対応表（ページ印・ふりがなは除く）
      const map = []; let str = '';
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n =>
        n.parentElement.closest('a.pg, rt, .sl-anchor-link') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      while (w.nextNode()) { const n = w.currentNode; map.push([str.length, n]); str += n.nodeValue; }
      if (!str.trim()) return;
      const pos = i => { for (let k = map.length - 1; k >= 0; k--) if (map[k][0] <= i) return [map[k][1], i - map[k][0]]; return [map[0][1], 0]; };
      const reS = /[^。！？]+[。！？」）]*|[^。！？]+$/g; let m;
      while ((m = reS.exec(str))) {
        const s = m[0]; if (!s.trim()) continue;
        const r = document.createRange();
        const [a, ao] = pos(m.index), [b, bo] = pos(m.index + s.length);
        try { r.setStart(a, ao); r.setEnd(b, Math.min(bo, b.nodeValue.length)); } catch (e) {}
        items.push({ el, text: s, range: r });
      }
    });
  }

  // ---------- 再生 ----------
  function mark(it) {
    document.querySelectorAll('.rd-cur').forEach(e => e.classList.remove('rd-cur'));
    if (HL) { HL.delete('rd'); if (it.range) HL.set('rd', new Highlight(it.range)); else it.el.classList.add('rd-cur'); }
    else it.el.classList.add('rd-cur');
    const r = (it.range || it.el).getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight - 110) scrollBy({ top: r.top - innerHeight / 3, behavior: 'smooth' });
  }
  function speak() {
    if (!playing) return;
    if (idx >= items.length) { finish(); return; }
    const it = items[idx]; mark(it);
    utter = new SpeechSynthesisUtterance(toSpeech(it.text.replace(/〔([^〕]*)〕/g, '（$1）')));
    utter.lang = 'ja-JP'; utter.rate = rate; if (voice) utter.voice = voice;
    utter.onend = () => { if (playing) { idx++; speak(); } };
    utter.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled' && playing) { idx++; speak(); } };
    synth.speak(utter);
  }
  function play(from) { if (!canSpeak) return; synth.cancel(); if (from !== undefined) idx = from; playing = true; ui(); speak(); }
  function pause() { playing = false; canSpeak && synth.cancel(); ui(); }
  function stop() { playing = false; canSpeak && synth.cancel(); idx = 0; if (HL) HL.delete('rd'); document.querySelectorAll('.rd-cur').forEach(e => e.classList.remove('rd-cur')); ui(); }
  function finish() {
    playing = false; ui(); if (HL) HL.delete('rd');
    const next = document.querySelector('.pagination-links a[rel="next"]');
    if (next) { bar.querySelector('.rd-next').hidden = false; bar.querySelector('.rd-next').href = next.href; }
  }

  // ---------- 操作パネル ----------
  const bar = document.createElement('div'); bar.className = 'rd-bar';
  bar.innerHTML = `<button class="rd-play" type="button">▶ 読み上げ</button>
    <button class="rd-stop" type="button" title="最初に戻る">■</button>
    <label class="rd-rate">速さ <select><option value="0.8">ゆっくり</option><option value="1" selected>ふつう</option><option value="1.25">やや速く</option><option value="1.5">速く</option></select></label>
    <label class="rd-ruby"><input type="checkbox"> ふりがな</label>
    <span class="rd-hint">段落を押すと、そこから読みます</span>
    <a class="rd-next" hidden>次の節へ ›</a>`;
  function ui() { bar.querySelector('.rd-play').textContent = playing ? '❚❚ 一時停止' : (idx > 0 ? '▶ 続きから' : '▶ 読み上げ'); bar.classList.toggle('on', playing || idx > 0); }
  bar.querySelector('.rd-play').onclick = () => playing ? pause() : play();
  bar.querySelector('.rd-stop').onclick = stop;
  const sel = bar.querySelector('select');
  rate = parseFloat(store('rd-rate') || '1'); sel.value = String(rate);
  sel.onchange = () => { rate = parseFloat(sel.value); store('rd-rate', sel.value); if (playing) play(); };
  const rb = bar.querySelector('.rd-ruby input');
  rb.checked = store('rd-ruby') === '1'; document.documentElement.classList.toggle('ruby-on', rb.checked);
  rb.onchange = () => { document.documentElement.classList.toggle('ruby-on', rb.checked); store('rd-ruby', rb.checked ? '1' : '0'); };

  // 段落を押すとそこから読む（パネルを使い始めた後のみ）
  content.addEventListener('click', e => {
    if (!bar.classList.contains('on') || e.target.closest('a, img, button, select, input')) return;
    if (String(getSelection())) return;
    const el = e.target.closest('h2, h3, p, .box, figure, .tw'); if (!el) return;
    let i = items.findIndex(it => it.el === el && (!it.range || it.range.isPointInRange?.(...caretAt(e)) !== false));
    const first = items.findIndex(it => it.el === el);
    play(i >= 0 ? i : first >= 0 ? first : 0);
  });
  function caretAt(e) { const c = document.caretRangeFromPoint?.(e.clientX, e.clientY); return c ? [c.startContainer, c.startOffset] : [content, 0]; }

  fetch(BASE + 'yomi.json').then(r => r.json()).then(d => {
    delete d._説明; dict = d; keys = Object.keys(d).sort((a, b) => b.length - a.length);
    addRuby(); collect();
  }).catch(() => collect());
  content.before(bar); ui();
  // 音声に対応しないブラウザ（LINEなどアプリ内ブラウザ）でもボタンは常に表示し、押したときに案内する
  function noSpeech() {
    const ua = navigator.userAgent;
    const inApp = / Line\//i.test(ua) ? 'LINE' : /FBAN|FBAV|Instagram|MicroMessenger/i.test(ua) ? 'アプリ' : '';
    bar.querySelector('.rd-hint').textContent = inApp
      ? inApp + 'の中のブラウザでは音声が使えません。右上（または右下）のメニューから「ブラウザで開く」を選び、Chrome・Safariで開いてください。'
      : 'このブラウザは音声読み上げに対応していません。Chrome・Safari・Edgeで開くと使えます。';
    bar.classList.add('rd-warn');
  }
  if (!canSpeak) { bar.querySelector('.rd-play').onclick = noSpeech; bar.querySelector('.rd-stop').onclick = noSpeech; }
  addEventListener('pagehide', () => canSpeak && synth.cancel());
})();
