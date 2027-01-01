/* Разговорник: готовые фразы по ситуациям — с озвучкой, русской транскрипцией, показом крупно и тренировкой. */
(() => {
  'use strict';
  const A = window.__app; if (!A) return;
  const { esc, el, toast } = A;
  let DATA = null, open = new Set(), query = '';
  const load = async () => DATA || (DATA = await (await fetch('data/phrases.json')).json());
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  document.head.appendChild(el(`<style>.ph{display:flex;gap:6px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)}.ph:last-child{border-bottom:0}
    .ph .t{flex:1;min-width:0;cursor:pointer}.ph .it{font-weight:600;font-size:17px}.ph .tr{font-size:13px;color:var(--mute)}.ph.hear .it::before{content:'👂 '}
    .ph .addp{border:0;background:none;padding:2px 8px;font-size:20px;color:var(--mute)}.ph .addp.on{color:var(--ok)}
    .phbig{position:fixed;inset:0;z-index:30;background:var(--bg);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:24px;gap:18px}
    .phbig .it{font-size:clamp(32px,9vw,64px);font-weight:700;line-height:1.2}.phbig .ru{font-size:18px;color:var(--mute)}</style>`));
  const has = p => (A.S().myWords || []).some(w => w.es === p.es);
  function row(p, key) {
    return `<div class="ph${p.hear ? ' hear' : ''}" data-key="${key}"><div class="t" role="button" tabindex="0"><div class="it">${esc(p.es)}</div><div class="tr">${esc(p.tr)}</div><div>${esc(p.ru)}</div></div>${A.spk(p.es)}<button class="addp${has(p) ? ' on' : ''}" aria-label="Добавить в мои слова" title="В мои слова">${has(p) ? '✓' : '＋'}</button></div>`;
  }
  function big(p) {
    const b = el(`<div class="phbig" role="dialog"><div class="it">${esc(p.es)}</div><div class="ru">${esc(p.ru)}</div><div class="row"><button class="pri" data-say="${esc(p.es)}">🔊 Произнести</button><button id="bx">Закрыть</button></div></div>`);
    b.addEventListener('click', e => { if (!e.target.closest('[data-say]')) b.remove(); });
    document.body.appendChild(b);
  }
  A.screens.phrases = async () => {
    await load();
    const view = document.querySelector('#view');
    view.innerHTML = `<div class="card"><h2 style="margin:0">Разговорник</h2><div class="small mute" style="margin:4px 0 10px">Нажмите на фразу, чтобы показать её крупно. «＋» добавит её в «Мои слова», и она попадёт в занятия. 👂 — то, что вы можете услышать в ответ. Заглавная буква в транскрипции — ударение.</div><input type="text" id="pq" placeholder="Поиск: счёт, билет, bagno…" value="${esc(query)}" autocapitalize="off"></div><div id="plist"></div>`;
    const list = view.querySelector('#plist');
    const draw = () => {
      const q = plain(query.trim());
      list.innerHTML = DATA.map((s, i) => {
        const ps = s.phrases.map((p, j) => [p, i + ':' + j]).filter(([p]) => !q || plain(p.es + ' ' + p.ru).includes(q));
        if (!ps.length) return '';
        return `<div class="card"><details data-i="${i}" ${q || open.has(i) ? 'open' : ''}><summary><b>${esc(s.title)}</b> <span class="small mute">${ps.length}</span></summary>${q ? '' : `<button class="small" data-train="${i}" style="margin-top:10px">Тренировать: 10 вопросов</button>`}${ps.map(x => row(...x)).join('')}</details></div>`;
      }).join('') || '<div class="card mute">Ничего не найдено.</div>';
      list.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if (!query.trim()) d.open ? open.add(+d.dataset.i) : open.delete(+d.dataset.i); }));
    };
    view.querySelector('#pq').addEventListener('input', e => { query = e.target.value; draw(); });
    const get = n => { const [i, j] = n.closest('.ph').dataset.key.split(':'); return DATA[i].phrases[j]; };
    list.addEventListener('click', e => {
      if (e.target.closest('[data-say]')) return;
      const t = e.target.closest('[data-train]');
      if (t) return train(DATA[+t.dataset.train], +t.dataset.train);
      const a = e.target.closest('.addp');
      if (a) { const p = get(a); if (!has(p)) { A.addMyWord({ es: p.es, ru: p.ru }); toast('Добавлено в «Мои слова»'); } a.textContent = '✓'; a.classList.add('on'); return; }
      if (e.target.closest('.ph .t')) big(get(e.target));
    });
    list.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.ph .t')) big(get(e.target)); });
    draw();
  };
  function train(s, i) {
    const V = { id: 'ph' + i, words: s.phrases };
    const kinds = ['wchoice', 'wrev'].concat(A.S().settings.sound ? ['waudio'] : []);
    A.runQueue(A.shuffle(s.phrases).slice(0, 10).map((w, n) => Object.assign(A.wordItems(V, w, 'test', kinds[n % kinds.length]), { cid: 'ph:' + i + ':' + w.es, noGrade: 1 })), { practice: 1 });
  }
})();
