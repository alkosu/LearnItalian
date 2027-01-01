/* Словарь по тапу: перевод итальянского слова с приведением к начальной форме (vado → andare, camere → camera).
   Источники: лексика курса, глаголы, служебные слова (data/gloss.json), «Мои слова». Работает без интернета. */
(() => {
  'use strict';
  const A = window.__app; if (!A) return;
  const { esc, el, toast } = A;
  const norm = s => String(s).toLowerCase().normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[^\p{L}' \-]/gu, '').trim();
  const bare = s => norm(String(s).replace(A.ART, ''));

  // ---------- индексы ----------
  let IDX = null;
  function index() {
    if (IDX) return IDX;
    IDX = (async () => {
      const voc = new Map(), forms = new Map();
      let gloss = {}; try { gloss = await (await fetch('data/gloss.json')).json(); } catch (e) { }
      await Promise.all(A.course().units.filter(u => u.kind === 'vocab').map(async u => {
        try {
          const d = await A.unitData(u.id);
          d.words.forEach(w => [w.es].concat(w.alt || []).map(bare).forEach(k => { if (k && !voc.has(k)) voc.set(k, { es: w.es, ru: w.ru, src: u.titleRu || u.title, exs: w.exs || [], exr: w.exr || [] }); }));
        } catch (e) { }
      }));
      (A.verbs() || []).forEach(x => {
        voc.set(x.v, { es: x.v, ru: x.ru, src: 'глаголы' });
        for (const t of ['pres', 'pp', 'imp', 'cond', 'imperf', 'fut', 'ger', 'part']) for (const f of Conj.conj(x.v, t)) Conj.answers(f).forEach(a => {
          const k = norm(a).split(' ').pop(); if (!k) return;
          const arr = forms.get(k) || []; if (!arr.includes(x.v)) arr.push(x.v); forms.set(k, arr);
        });
      });
      return { voc, forms, gloss };
    })();
    return IDX;
  }
  function variants(w) { // мн. число и женский род → начальная форма
    const out = [], add = x => { if (x.length > 1 && !out.includes(x)) out.push(x); };
    const st = w.slice(0, -1), e = w.slice(-1);
    if (/[cg]hi$/.test(w)) add(w.slice(0, -2) + 'o');
    if (/[cg]he$/.test(w)) { add(w.slice(0, -2) + 'a'); add(w.slice(0, -2) + 'o'); }
    if (e === 'i') { add(st + 'o'); add(st + 'e'); add(st + 'io'); add(st + 'a'); }
    if (e === 'e') { add(st + 'a'); add(st + 'o'); if (/[cg]e$/.test(w)) { add(st + 'ia'); add(st + 'io'); } }
    if (e === 'a') { add(st + 'o'); add(st + 'e'); }
    if (e === 'o') add(st + 'a');
    return out;
  }
  const ENCL = ['melo', 'mela', 'glielo', 'gliela', 'mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'ne', 'gli'];
  async function lookup(word) {
    const w = norm(word); const { voc, forms, gloss } = await index();
    const out = [], push = x => { if (x && !out.some(y => y.es === x.es)) out.push(x); };
    (A.S().myWords || []).forEach(m => { if (m.ru && bare(m.es) === w) push({ es: m.es, ru: m.ru, src: 'Мои слова', exs: m.ex ? [m.ex] : [], exr: [] }); });
    if (gloss[w]) push({ es: w, ru: gloss[w], src: 'служебное слово' });
    push(voc.get(w));
    (forms.get(w) || []).forEach(v => push(voc.get(v)));
    if (!out.length) for (const x of variants(w)) push(voc.get(x));
    if (!out.length) for (const c of ENCL) if (w.endsWith(c) && w.length > c.length + 2) { // aiutarmi, portami
      const b = w.slice(0, -c.length); [b + 'e', b].forEach(x => { push(voc.get(x)); (forms.get(x) || []).forEach(v => push(voc.get(v))); });
      if (out.length) break;
    }
    return { word: w, found: out.slice(0, 4) };
  }

  // ---------- карточка ----------
  async function render(box, word) {
    box.innerHTML = '<div class="small mute">Поиск…</div>';
    const r = await lookup(word), f = r.found[0], head = f ? f.es : r.word;
    box.innerHTML = `<div class="big">${esc(head)} ${A.spk(head)}</div>${f && bare(f.es) !== r.word ? `<div class="small mute">форма: ${esc(r.word)}</div>` : ''}
      ${r.found.length ? r.found.map((x, i) => `<div class="fb ok" style="color:var(--ink)">${i ? `<b>${esc(x.es)}</b> — ` : ''}<b>${esc(x.ru)}</b> <span class="small mute">· ${esc(x.src)}</span>${(x.exs || []).slice(0, 2).map((e, n) => `<div class="small" style="margin-top:4px">${esc(e)}<span class="mute"> — ${esc((x.exr || [])[n] || '')}</span></div>`).join('')}</div>`).join('') : '<div class="small mute" style="margin:6px 0">В материалах курса этого слова нет — откройте внешний словарь (нужен интернет).</div>'}
      <div class="row" style="margin-top:8px"><a class="chip lnk" target="_blank" rel="noopener" href="https://translate.google.com/?sl=it&tl=ru&text=${encodeURIComponent(head)}&op=translate">Перевести ↗</a><a class="chip lnk" target="_blank" rel="noopener" href="https://www.treccani.it/vocabolario/ricerca/${encodeURIComponent(bare(head))}/">Treccani ↗</a><button class="chip" id="addmy">＋ В мои слова</button></div>
      <div id="addform" hidden style="margin-top:8px"><input type="text" id="myes" value="${esc(head)}" placeholder="слово (с артиклем)"><input type="text" id="myru" style="margin-top:6px" value="${esc(f ? f.ru : '')}" placeholder="перевод на русский"><input type="text" id="myex" style="margin-top:6px" value="${esc(f && f.exs && f.exs[0] || '')}" placeholder="пример (необязательно)"><div class="small" id="myerr" style="color:var(--bad);min-height:18px"></div><button class="pri" id="mysave">Сохранить</button></div>`;
    const q = s => box.querySelector(s);
    q('#addmy').onclick = () => { q('#addform').hidden = false; q('#myru').focus(); };
    q('#myru').oninput = () => q('#myerr').textContent = '';
    q('#mysave').onclick = () => {
      const es = q('#myes').value.trim(), ru = q('#myru').value.trim();
      if (!es || !ru) { q('#myerr').textContent = es ? 'Нужен перевод' : 'Заполните слово'; return; }
      A.addMyWord({ es, ru, ex: q('#myex').value.trim() }); toast('Добавлено в «Мои слова»'); q('#addform').hidden = true;
    };
  }
  let sheet = null;
  function closeSheet() { if (sheet) sheet.remove(); sheet = null; }
  function openSheet(word) {
    closeSheet(); closePop();
    sheet = el('<div style="position:fixed;left:0;right:0;bottom:0;max-height:70vh;overflow:auto;background:var(--card);border-top:1px solid var(--line);border-radius:16px 16px 0 0;padding:14px 16px 24px;z-index:20;box-shadow:0 -8px 30px rgba(0,0,0,.15)"><div style="max-width:720px;margin:0 auto"><div class="row" style="justify-content:space-between"><span class="lvl">Словарь</span><button class="ghost" id="dclose" aria-label="Закрыть">✕</button></div><div id="dbox"></div></div></div>');
    document.body.appendChild(sheet); sheet.querySelector('#dclose').onclick = closeSheet; render(sheet.querySelector('#dbox'), word);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); closePop(); } });

  // ---------- тап по слову ----------
  const TAP = ['.q', '.tapwords', '.theory p', '.theory li', '.theory .ex', '.theory td', '.fb .exp'], TAP_SEL = TAP.join(', ');
  document.head.appendChild(el(`<style>${TAP.map(x => '#view ' + x).join(', ')}{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:pointer}
    .lnk{border:1px solid var(--line);text-decoration:none;color:inherit}
    .wpop{position:fixed;z-index:25;max-width:min(360px,92vw);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-size:15px;line-height:1.45}
    .wpop .h{font-weight:600}.wpop .m{color:var(--mute);font-size:12px;margin-top:6px}.wtap{background:var(--acc2);border-radius:4px}</style>`));
  let pop = null, mark = null, last = null;
  function closePop() {
    if (pop) pop.remove(); pop = null;
    if (mark) { try { const p = mark.parentNode; p.replaceChild(document.createTextNode(mark.textContent), mark); p.normalize(); } catch (e) { } mark = null; }
  }
  function wordAt(x, y) {
    let node, off;
    if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); if (!c) return null; node = c.offsetNode; off = c.offset; }
    else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; }
    if (!node || node.nodeType !== 3) return null;
    const t = node.textContent, re = /[a-zà-ÿ]/i; let a = off, b = off;
    while (a > 0 && re.test(t[a - 1])) a--;
    while (b < t.length && re.test(t[b])) b++;
    if (b === a) return null;
    const word = t.slice(a, b) + (t[b] === "'" && /^(po|di|va|fa|da|sta)$/i.test(t.slice(a, b)) ? "'" : '');
    return { node, a, b, word };
  }
  function place(rect) {
    const left = Math.min(innerWidth - pop.offsetWidth - 8, Math.max(8, rect.left + rect.width / 2 - pop.offsetWidth / 2));
    let top = rect.top - pop.offsetHeight - 8; if (top < 8) top = rect.bottom + 8;
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  async function showPop(word) {
    const rect = mark ? mark.getBoundingClientRect() : { left: 0, top: 0, width: 0, bottom: 0 };
    const mine = pop = el('<div class="wpop"><span class="m">…</span></div>'); document.body.appendChild(pop); place(rect);
    if (mark && mark.closest('[data-noru="1"]')) { pop.innerHTML = `<div class="h">${esc(word)}</div><div class="m">Перевод — после ответа</div>`; return place(rect); }
    const r = await lookup(word); if (pop !== mine) return;
    pop.innerHTML = `${r.found.length ? r.found.slice(0, 2).map(x => `<div><span class="h">${esc(x.es)}</span> — ${esc(x.ru)}</div>`).join('') : `<div class="h">${esc(word)}</div><div class="m">перевода в курсе нет</div>`}<div class="m">${A.spk(word)} ещё раз по слову — карточка</div>`;
    place(rect);
  }
  let down = null;
  document.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener('click', e => {
    if (pop && pop.contains(e.target)) return;
    const host = e.target.closest && e.target.closest(TAP_SEL);
    if (!host || !host.closest('#view') || e.target.closest('button,input,textarea,select,a,.opt,.chip,.exru,.tl') || (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12)) return closePop();
    const peek = wordAt(e.clientX, e.clientY);
    if (!peek) return closePop();
    if (pop && last === peek.word) { closePop(); last = null; return openSheet(peek.word); }
    closePop();
    const hit = wordAt(e.clientX, e.clientY); if (!hit) return;
    last = hit.word;
    try { const r = document.createRange(); r.setStart(hit.node, hit.a); r.setEnd(hit.node, hit.b); mark = document.createElement('span'); mark.className = 'wtap'; r.surroundContents(mark); } catch (x) { mark = null; }
    showPop(hit.word);
  });
  window.addEventListener('scroll', closePop, true);

  A.hooks.drill.push(box => {
    const c = el('<div class="card"><div class="mute small">Поиск в словаре</div><div class="row"><input type="text" id="dq" placeholder="слово, напр. vorrei, camere, binario" autocapitalize="off" style="flex:1"><button id="dgo">Найти</button></div><div id="dres" style="margin-top:10px"></div></div>');
    box.appendChild(c); const go = () => { const q = c.querySelector('#dq').value.trim(); if (q) render(c.querySelector('#dres'), q); };
    c.querySelector('#dgo').onclick = go; c.querySelector('#dq').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
  window.Dict = { lookup, openSheet };
})();
