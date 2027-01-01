// Спряжение итальянских глаголов: правила + таблицы неправильных.
// Лица: 0 io, 1 tu, 2 lui/lei/Lei, 3 noi, 4 voi, 5 loro
// Форма может содержать варианты: «sono andato/a» (род) и «non alzarti / non ti alzare» — их раскрывает Conj.answers().
(function (global) {
  const PERS = ['io', 'tu', 'lui / lei / Lei', 'noi', 'voi', 'loro'];
  const TENSES = {
    pres: 'Presente', pp: 'Passato prossimo', imp: 'Imperativo', impneg: 'Imperativo negativo',
    cond: 'Condizionale', imperf: 'Imperfetto', fut: 'Futuro semplice', ger: 'Gerundio', part: 'Participio passato'
  };
  const END = {
    are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'], ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
    ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono'], isc: ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono']
  };
  const ISC = new Set('finire capire preferire spedire pulire costruire unire suggerire restituire sparire guarire fornire proibire colpire ferire inserire garantire chiarire impedire istruire obbedire punire reagire riunire sostituire stupire tradire trasferire gestire definire distribuire digerire fallire favorire percepire agire'.split(' '));
  // вспомогательный essere (кроме возвратных — у них всегда essere)
  const ESSERE = new Set('essere andare venire arrivare partire tornare ritornare uscire entrare salire scendere stare restare rimanere nascere morire diventare cadere piacere costare bastare succedere riuscire sparire scappare crescere sembrare mancare durare servire dispiacere passare esistere dimagrire ingrassare guarire'.split(' '));
  ESSERE.delete('servire'); ESSERE.delete('passare');
  const PRES = {
    essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'], avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
    andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'], fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'],
    dare: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'], stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'],
    sapere: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'], dire: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'],
    potere: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'], volere: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'],
    dovere: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'], venire: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'],
    tenere: ['tengo', 'tieni', 'tiene', 'teniamo', 'tenete', 'tengono'], uscire: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'],
    bere: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'], rimanere: ['rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono'],
    salire: ['salgo', 'sali', 'sale', 'saliamo', 'salite', 'salgono'], scegliere: ['scelgo', 'scegli', 'sceglie', 'scegliamo', 'scegliete', 'scelgono'],
    togliere: ['tolgo', 'togli', 'toglie', 'togliamo', 'togliete', 'tolgono'], piacere: ['piaccio', 'piaci', 'piace', 'piacciamo', 'piacete', 'piacciono'],
    sedere: ['siedo', 'siedi', 'siede', 'sediamo', 'sedete', 'siedono'], spegnere: ['spengo', 'spegni', 'spegne', 'spegniamo', 'spegnete', 'spengono'],
    morire: ['muoio', 'muori', 'muore', 'moriamo', 'morite', 'muoiono'], porre: ['pongo', 'poni', 'pone', 'poniamo', 'ponete', 'pongono'],
    tradurre: ['traduco', 'traduci', 'traduce', 'traduciamo', 'traducete', 'traducono'], riuscire: ['riesco', 'riesci', 'riesce', 'riusciamo', 'riuscite', 'riescono']
  };
  const PART = {
    essere: 'stato', avere: 'avuto', fare: 'fatto', dire: 'detto', bere: 'bevuto', venire: 'venuto', rimanere: 'rimasto', scegliere: 'scelto', togliere: 'tolto',
    spegnere: 'spento', morire: 'morto', porre: 'posto', tradurre: 'tradotto', prendere: 'preso', mettere: 'messo', vedere: 'visto', chiedere: 'chiesto', chiudere: 'chiuso',
    aprire: 'aperto', offrire: 'offerto', coprire: 'coperto', scoprire: 'scoperto', soffrire: 'sofferto', leggere: 'letto', scrivere: 'scritto', scendere: 'sceso', rispondere: 'risposto', perdere: 'perso', correre: 'corso',
    vivere: 'vissuto', nascere: 'nato', conoscere: 'conosciuto', crescere: 'cresciuto', piacere: 'piaciuto', rompere: 'rotto', decidere: 'deciso', succedere: 'successo', spendere: 'speso',
    accendere: 'acceso', vincere: 'vinto', cuocere: 'cotto', dividere: 'diviso', ridere: 'riso', permettere: 'permesso', promettere: 'promesso', condividere: 'condiviso',
    sedere: 'seduto', correggere: 'corretto', piangere: 'pianto', dipingere: 'dipinto', giungere: 'giunto', raggiungere: 'raggiunto', esistere: 'esistito', discutere: 'discusso', muovere: 'mosso'
  };
  const FUT = { // основа будущего и условного
    essere: 'sar', avere: 'avr', andare: 'andr', fare: 'far', dare: 'dar', stare: 'star', sapere: 'sapr', potere: 'potr', dovere: 'dovr', volere: 'vorr', venire: 'verr',
    tenere: 'terr', bere: 'berr', rimanere: 'rimarr', vedere: 'vedr', vivere: 'vivr', dire: 'dir', porre: 'porr', tradurre: 'tradurr', cadere: 'cadr', morire: 'morir'
  };
  // вежливый императив (Lei), если он не выводится из «io»
  const LEI = { essere: 'sia', avere: 'abbia', dare: 'dia', stare: 'stia', sapere: 'sappia', andare: 'vada', fare: 'faccia', sedere: 'sieda', uscire: 'esca', bere: 'beva' };
  const TU = { essere: 'sii', avere: 'abbi', andare: "vai / va'", fare: "fai / fa'", dare: "dai / da'", stare: "stai / sta'", dire: "di'", sapere: 'sappi' };
  const VOI = { essere: 'siate', avere: 'abbiate', sapere: 'sappiate' };
  const NOIMP = new Set(['potere', 'dovere', 'volere', 'piacere', 'costare', 'piovere', 'nevicare', 'bastare', 'succedere', 'durare', 'mancare', 'sembrare', 'dispiacere', 'servire']);
  const COMP = ['tenere', 'venire', 'mettere', 'prendere', 'porre', 'vedere', 'scrivere', 'correre', 'chiudere', 'cogliere'];
  const PART2 = { cogliere: 'colto' };

  const isRefl = v => /(ar|er|ir|r)si$/.test(v);
  // lavarsi → lavare, mettersi → mettere, ridursi → ridurre
  const baseInf = v => !isRefl(v) ? v : /[aei]rsi$/.test(v) ? v.slice(0, -2) + 'e' : v.slice(0, -2) + 're';
  const cls = v => v.endsWith('are') ? 'are' : v.endsWith('ire') ? 'ire' : 'ere';
  const split = v => { for (const b of COMP) if (v !== b && v.endsWith(b)) return [v.slice(0, -b.length), b]; return null; };

  function present(v) {
    if (PRES[v]) return PRES[v].slice();
    const c = split(v); if (c && PRES[c[1]]) return PRES[c[1]].map(f => c[0] + f);
    if (/cogliere$/.test(v)) { const p = v.slice(0, -5); return [p.slice(0, -1) + 'lgo', p + 'li', p + 'lie', p + 'liamo', p + 'liete', p.slice(0, -1) + 'lgono']; }
    const k = cls(v), st = v.slice(0, -3), e = END[k === 'ire' && ISC.has(v) ? 'isc' : k];
    return e.map(x => join(st, x, k));
  }
  function join(st, e, k) {
    if (k === 'are') {
      if (/[cg]$/.test(st) && /^i/.test(e)) return st + 'h' + e;              // cerchi, paghiamo
      if (/i$/.test(st) && /^i/.test(e)) return (e === 'i' && STRESS_I.has(st + 'are') ? st : st.slice(0, -1)) + e; // mangi, studi; но invii, scii
    }
    return st + e;
  }
  const STRESS_I = new Set(['inviare', 'sciare', 'spiare', 'avviare']);

  function participle(v) {
    if (PART[v]) return PART[v];
    const c = split(v); if (c) return c[0] + (PART[c[1]] || PART2[c[1]] || reg(c[1]));
    return reg(v);
  }
  const reg = v => v.slice(0, -3) + { are: 'ato', ere: 'uto', ire: 'ito' }[cls(v)];
  function impfStem(v) { return { fare: 'face', dire: 'dice', bere: 'beve', porre: 'pone', tradurre: 'traduce' }[v] || v.slice(0, -2); }
  function gerund(v) {
    const s = { fare: 'facendo', dire: 'dicendo', bere: 'bevendo', porre: 'ponendo', tradurre: 'traducendo' }[v];
    return s || v.slice(0, -3) + (cls(v) === 'are' ? 'ando' : 'endo');
  }
  function futStem(v) {
    if (FUT[v]) return FUT[v];
    const c = split(v); if (c && FUT[c[1]]) return c[0] + FUT[c[1]];
    const st = v.slice(0, -3);
    if (cls(v) !== 'are') return v.slice(0, -1);
    if (/[cg]$/.test(st)) return st + 'her';                 // pagherò
    if (/[cg]i$/.test(st) && !STRESS_I.has(v)) return st.slice(0, -1) + 'er'; // mangerò
    return st + 'er';
  }
  function leiForm(v) { // congiuntivo 3 л. = вежливый императив
    if (LEI[v]) return LEI[v];
    const io = present(v)[0];
    if (cls(v) === 'are' && !PRES[v]) return present(v)[1]; // parli, paghi
    return io.replace(/o$/, 'a');
  }
  function noiCong(v) { return v === 'essere' ? 'siamo' : present(v)[3]; }
  function imperative(v) {
    if (NOIMP.has(v)) return [null, null, null, null, null, null];
    const p = present(v);
    return [null, TU[v] || (cls(v) === 'are' ? p[2] : p[1]), leiForm(v), noiCong(v), VOI[v] || p[4], null];
  }
  const REFL = ['mi', 'ti', 'si', 'ci', 'vi', 'si'];
  const AVERE = PRES.avere, ESS = PRES.essere;
  const usesEssere = v => isRefl(v) || ESSERE.has(v);

  function conj(v0, tense) {
    const v = String(v0).trim().toLowerCase(), refl = isRefl(v), inf = baseInf(v);
    const withP = f => f.map((x, i) => x && (refl ? REFL[i] + ' ' + x : x));
    switch (tense) {
      case 'pres': return withP(present(inf));
      case 'imperf': { const s = impfStem(inf); return inf === 'essere' ? withP(['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano']) : withP(['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map(e => s + e)); }
      case 'fut': return withP(['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(e => futStem(inf) + e));
      case 'cond': return withP(['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(e => futStem(inf) + e));
      case 'pp': {
        const p = participle(inf);
        if (usesEssere(v)) return withP(ESS.map((h, i) => h + ' ' + (i < 3 ? p + '/a' : p.slice(0, -1) + 'i/e')));
        return AVERE.map(h => h + ' ' + p);
      }
      case 'imp': {
        const f = imperative(inf); if (!refl) return f;
        return [null, f[1] && f[1].split(' / ')[0] + 'ti', f[2] && 'si ' + f[2], f[3] && f[3] + 'ci', f[4] && f[4] + 'vi', null];
      }
      case 'impneg': {
        const f = imperative(inf); if (!f[1]) return f;
        if (!refl) return [null, 'non ' + inf, 'non ' + f[2], 'non ' + f[3], 'non ' + f[4], null];
        const r = inf.slice(0, -1);
        return [null, `non ${r}ti / non ti ${inf}`, 'non si ' + f[2], `non ${f[3]}ci / non ci ${f[3]}`, `non ${f[4]}vi / non vi ${f[4]}`, null];
      }
      case 'ger': return [gerund(inf) + (refl ? 'si' : '')];
      case 'part': return [participle(inf)];
      default: throw new Error('tense ' + tense);
    }
  }
  // «sono andato/a» → [sono andato, sono andata]; «vai / va'» → [vai, va']
  function answers(form) {
    if (!form) return [];
    return form.split(' / ').flatMap(f => {
      let m = f.match(/^(.*)o\/a$/); if (m) return [m[1] + 'o', m[1] + 'a'];
      m = f.match(/^(.*)i\/e$/); if (m) return [m[1] + 'i', m[1] + 'e'];
      return [f];
    });
  }
  global.Conj = { conj, answers, PERS, TENSES, isRefl, baseInf, participle, gerund, usesEssere };
  if (typeof module !== 'undefined') module.exports = global.Conj;
})(typeof window !== 'undefined' ? window : globalThis);
