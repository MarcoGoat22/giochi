/* Regole del gioco, senza niente di grafico: si possono provare da sole con prove/motore.js.
   Un turno è una lista di mosse { p: parola, e: esito, s: secondi impiegati, oro: 0|2|3, chi: indice di chi ha indovinato (senza squadre) }
   esiti: 'si' indovinata, 'no' passo o errore (sono la stessa cosa e lo stesso tasto; nelle partite salvate prima del 24/12 sera anche 'passo' e 'vietata'), 'tempo' (era sullo schermo quando è scaduto il tempo). */
const M = (() => {
  const SERIE = 5, PREMIO_SERIE = 2, OGNI = 10;
  const LIBERI = 99; // tutti gratis: passi ed errori non costano mai

  // punti di ogni mossa, nell'ordine: così una correzione a fine turno rifà i conti da capo
  function conta(mosse, r) {
    let jolly = r.jolly, fila = 0, tot = 0;
    const righe = mosse.map(m => {
      let v = 0, serie = 0, gratis = false;
      if (m.e === 'si') {
        v = r.bonus && m.oro ? m.oro : 1; fila++;
        if (r.bonus && fila % SERIE === 0) serie = PREMIO_SERIE;
      } else if (m.e !== 'tempo') {
        fila = 0;
        if (jolly > 0) { if (r.jolly !== LIBERI) jolly--; gratis = true; } else v = -1;
      }
      tot += v + serie; return { v, serie, gratis };
    });
    return { righe, tot, jolly, fila: r.bonus ? fila % SERIE : 0 };
  }

  // carte d'oro: una assicurata ogni 10 punti fatti dalla squadra, le altre a sorpresa
  function oro(r, prima, adesso, gia, caso) {
    if (!r.bonus) return 0;
    if (Math.floor(adesso / OGNI) > Math.max(gia, Math.floor(prima / OGNI))) return 3;
    return caso(10) === 0 ? (caso(4) === 0 ? 3 : 2) : 0;
  }

  // senza squadre: chi spiega e chi indovina prendono gli stessi punti; penalità e serie vanno a chi spiega
  function assegna(mosse, r, n, chi) {
    const c = conta(mosse, r), p = Array(n).fill(0);
    mosse.forEach((m, i) => { const q = c.righe[i]; p[chi] += q.v + q.serie; if (r.soli && m.e === 'si' && m.chi != null && m.chi !== chi) p[m.chi] += q.v; });
    return p;
  }

  const chiTocca = g => g.n % g.sq.length, giro = g => Math.floor(g.n / g.sq.length) + 1;
  // si chiude solo quando tutti hanno avuto gli stessi turni; in parità si gioca ancora un giro
  function finita(g) {
    if (g.r.fine === 'mai' || !g.n || g.n % g.sq.length) return false;
    const p = g.sq.map(s => s.p), max = Math.max(...p), pari = p.filter(x => x === max).length > 1;
    if (g.r.fine === 'giri') return g.n / g.sq.length >= g.r.giri && !pari;
    return max >= g.r.punti && !pari;
  }
  const spareggio = g => { if (g.r.fine === 'mai' || !g.n) return false; const fatti = Math.floor(g.n / g.sq.length) * g.sq.length, p = g.sq.map(s => s.p); return g.r.fine === 'giri' ? g.n / g.sq.length >= g.r.giri : g.n === fatti && Math.max(...p) >= g.r.punti; };
  function classifica(g) { const o = g.sq.map((s, i) => ({ ...s, i })).sort((a, b) => b.p - a.p); o.forEach((s, k) => s.posto = k && o[k - 1].p === s.p ? o[k - 1].posto : k + 1); return o; }

  // mazzo: ogni carta ha una sigla di cinque lettere, le uscite si tengono in un'unica stringa
  const sigla = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return (h % 60466176).toString(36).padStart(5, '0'); };
  const mazzo = carte => carte.flatMap(m => m.c.flatMap((t, l) => t.split('\n').filter(Boolean).map(r => { const [p, ...v] = r.split('|'); return { p, v, l: l + 1, m: m.id, k: sigla(p) }; })));
  const LIV = { facile: [1], misto: [1, 2, 3], difficile: [3] };
  function pesca(tutte, livello, usate, ultime, caso) {
    const l = tutte.filter(c => LIV[livello].includes(c.l)), via = new Set(usate.match(/.{5}/g) || []);
    let nuove = l.filter(c => !via.has(c.k));
    if (!nuove.length) { const q = new Set(l.map(c => c.k)); usate = [...via].filter(k => !q.has(k)).join(''); nuove = l.filter(c => !ultime.some(u => u.k === c.k)); }
    const varie = nuove.filter(c => !ultime.slice(-2).some(u => u.m === c.m)), da = varie.length ? varie : nuove, c = da[caso(da.length)];
    return { c, usate: usate + c.k };
  }
  return { SERIE, PREMIO_SERIE, OGNI, LIBERI, conta, oro, assegna, chiTocca, giro, finita, spareggio, classifica, mazzo, pesca, sigla };
})();
if (typeof module !== 'undefined') module.exports = M;
