#!/usr/bin/env node
// Дописывает пояснения к заданиям без «||»: разбирает варианты ответа по спрягателю, служебным словам и лексике курса.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
const Conj = require(root + '/js/conj.js'), rd = f => JSON.parse(fs.readFileSync(root + '/data/' + f, 'utf8'));
const verbs = rd('verbs.json'), gloss = rd('gloss.json'), course = rd('course.json');
const voc = {}, bare = s => s.toLowerCase().replace(/^(?:(?:il|lo|la|i|gli|le|un|uno|una)\s+|l'|un')/, '');
course.units.filter(u => u.kind === 'vocab').forEach(u => rd(u.file).words.forEach(w => [w.es].concat(w.alt || []).forEach(k => voc[bare(k)] = voc[bare(k)] || w.ru)));
const SH = { pres: 'наст.', pp: 'прош.', imp: 'повел.', part: 'причастие' }, P = ['io', 'tu', 'lui/lei/Lei', 'noi', 'voi', 'loro'];
const forms = {};
verbs.forEach(v => ['pres', 'imp', 'pp', 'part'].forEach(t => Conj.conj(v.v, t).forEach((f, i) => Conj.answers(f).forEach(a => (forms[a.toLowerCase()] = forms[a.toLowerCase()] || []).push({ v: v.v, ru: v.ru, t, p: i })))));
let PREF = '';
const inf = Object.fromEntries(verbs.map(v => [v.v, v.ru]));
function verbInfo(w, hint) {
  let F = forms[w]; if (!F) return null;
  if (hint) F = F.filter(x => hint.includes(x.v)); if (!F.length) return null;
  const v = F[0].v, lei = /Lei/.test(hint || ''), ts = [...new Set(F.filter(x => x.v === v).map(x => x.t))];
  const t = (lei || PREF === 'imp') && ts.includes('imp') ? 'imp' : ts[0];
  return t === 'part' ? `причастие от *${v}*` : `*${v}*, ${SH[t]}: ${F.filter(x => x.v === v && x.t === t).map(x => P[x.p]).join(', ')}`;
}
const mean = o => { const w = o.toLowerCase().replace(/[?!.,]/g, '').trim(), k = w.replace(/'$/, ''); return gloss[w] || gloss[k] || verbInfo(w) || (inf[w] && 'инфинитив: ' + inf[w]) || voc[bare(w)] || null; };
let add = 0, miss = [];
for (const u of course.units.filter(u => u.kind === 'grammar')) {
  const L = rd(u.file); PREF = u.id === 'g-21' ? 'imp' : '';
  for (const sec of ['exercises', 'test']) L[sec].forEach((it, n) => {
    if (it.ex) return;
    if (it.t === 'choice') {
      const ms = it.o.map((o, i) => [o, mean(o), i]);
      if (ms[it.a][1]) it.ex = ms.filter(m => m[1]).map(m => `${m[2] === it.a ? '**' + m[0] + '**' : '*' + m[0] + '*'} — ${m[1]}`).join('\n');
    } else if (it.t === 'input') {
      const a = it.a[0].toLowerCase(), m = (it.hint && verbInfo(a, it.hint)) || mean(a);
      if (m) it.ex = `**${it.a[0]}** — ${m}`;
    } else if (it.t === 'gaps') {
      const g = [...it.q.matchAll(/\[(.+?)\]/g)].map(x => x[1].split('|')[0]).map(x => [x, mean(x)]).filter(x => x[1]);
      if (g.length) it.ex = g.map(x => `*${x[0]}* — ${x[1]}`).join('\n');
    }
    if (it.ex) add++; else if (['choice', 'input', 'gaps'].includes(it.t)) miss.push(`${u.id}.${sec[0]}${n} ${it.q} → ${it.t === 'choice' ? it.o[it.a] : it.a || ''}`);
  });
  fs.writeFileSync(root + '/data/' + u.file, JSON.stringify(L));
}
console.log(`autoex: добавлено ${add}; без пояснения (кроме перевода, сборки и пар): ${miss.length}`); if (process.argv[2]) console.log(miss.join('\n'));
