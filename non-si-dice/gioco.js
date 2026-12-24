{
const { $, esc, b, seg, vai, salva, suono, caso } = K, { conta } = M, G = SEGNALI, TUTTE = M.mazzo(CARTE);
const TINTE = [['#1450a0', '#fff'], ['#f07c14', '#1c1005'], ['#6b3fa0', '#fff'], ['#00777a', '#fff'], ['#c2297a', '#fff'], ['#57b9ea', '#07202e'], ['#7b4a2b', '#fff'], ['#3b4656', '#fff'], ['#66761a', '#fff'], ['#f4a58a', '#2b120a']];
const I = { giu: '<svg viewBox="0 0 24 24"><path d="M9 6 4 11l5 5M4 11h10a5.500 5.500 0 0 1 0 11h-2"/></svg>', pausa: '<svg viewBox="0 0 24 24"><path d="M8.500 6v12M15.500 6v12"/></svg>', piu: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>' };
const S = () => K.S, g = () => K.S.g, L = () => K.S.lib, segno = n => n > 0 ? '+' + n : String(n).replace('-', '−'), sq = () => g().sq[M.chiTocca(g())];
const punti = n => Math.abs(n) === 1 ? 'punto' : 'punti';
const tinta = i => { const [f, c] = TINTE[i % TINTE.length]; return `--sq:${f};--sqi:${c}`; };
const resta = () => { const x = g(); return x.fine ? Math.max(0, (x.fine - Date.now()) / 1000) : x.resta || 0; };
const ora = () => conta(g().mosse, g().r); // conti del turno in corso

/* ---------- prima di giocare ---------- */
const persone = (l, k) => `<ul class="gente">${l.map((n, i) => `<li><span>${esc(n)}</span><button class="x" data-a="viaP" data-k="${k}" data-v="${i}" aria-label="Togli ${esc(n)}">${K.X}</button></li>`).join('')}</ul><form class="nuovo" data-k="${k}"><input type="text" id="p${k}" placeholder="Aggiungi un nome" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Aggiungi un nome"><button class="tondo" aria-label="Aggiungi">${I.piu}</button></form>`;
const nomeSq = (s, i) => s.n.trim() || 'Squadra ' + (i + 1);
const elencoSquadre = () => { const l = L(), tot = l.sq.reduce((a, s) => a + s.g.length, 0);
  return l.sq.map((s, i) => `<div class="squadra" style="${tinta(i)}"><div class="capo"><input type="text" id="q${i}" data-q="${i}" value="${esc(s.n)}" placeholder="Squadra ${i + 1}" maxlength="18" autocomplete="off" aria-label="Nome della squadra ${i + 1}">${l.sq.length > 2 ? `<button class="x" data-a="viaS" data-v="${i}" aria-label="Togli la squadra ${i + 1}">${K.X}</button>` : ''}</div>${persone(s.g, i)}</div>`).join('') + `<div class="sotto"><button class="piu" data-a="piuS">${I.piu}Aggiungi una squadra</button>${tot > 2 ? '<button class="link" data-a="mescola">Mescola i nomi</button>' : ''}</div>`; };
const scelta = (k, vv) => `<div class="scelte">${vv.map(([v, t, d]) => `<button data-a="_imposta" data-k="${k}" data-v="${v}" ${K.premuto(L()[k] === v)}><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;

const V = {
  home: () => `<section class="f home"><div class="giu"><h1>Non si dice!</h1><p>Fate indovinare la parola senza dire le cinque vietate. Un minuto, poi il telefono passa.</p>${g() ? b('riprendi', 'Riprendi la partita') + b('prep', 'Nuova partita', 'sec') : b('prep', 'Gioca') + b('regole', 'Come si gioca', 'sec')}${g() ? '<button class="link" data-a="regole">Come si gioca</button>' : ''}</div></section>`,
  prep: () => { const l = L(), soli = l.come === 'soli', n = l.soli.length; return `<section class="prep"><div class="scorri"><h2>Chi gioca</h2>
${seg('come', [['squadre', 'A squadre'], ['soli', 'Ognuno per sé']])}
${soli ? `<p class="nota">Da tre persone in su. Uno spiega e tutti gli altri provano: il punto va a chi spiega e a chi indovina.</p><div class="squadra sola">${persone(l.soli, 'soli')}</div>` : `<p class="nota">Quante squadre e quante persone volete. I nomi sono facoltativi.</p>${elencoSquadre()}`}
<section><h3>Modalità</h3>${scelta('modo', [['classica', 'Classica', 'Ogni parola vale un punto.'], ['bonus', 'Con i bonus', 'Carte d\'oro che valgono 2 o 3 e +2 ogni cinque parole di fila.']])}</section>
<section><h3>Parole</h3>${seg('livello', [['facile', 'Facili'], ['misto', 'Miste'], ['difficile', 'Difficili']])}</section>
<section><h3>La partita finisce</h3>${seg('fine', [['punti', 'A punti'], ['giri', 'A giri'], ['mai', 'Quando volete']])}${l.fine === 'punti' ? seg('punti', [[20, '20'], [30, '30'], [50, '50'], [100, '100']]) : l.fine === 'giri' ? seg('giri', [[2, '2'], [3, '3'], [5, '5'], [8, '8']]) : ''}</section>
<section><h3>Passi gratis a turno</h3>${seg('jolly', [[0, 'Nessuno'], [1, '1'], [3, '3'], [99, 'Tutti']])}<p class="nota">${{ 0: 'Ogni passo e ogni errore tolgono un punto.', 1: 'Passo ed errore sono la stessa cosa: il primo del turno non costa niente, dal secondo si perde un punto.', 3: 'Passo ed errore sono la stessa cosa: i primi tre del turno non costano niente, poi si perde un punto.', 99: 'Passi ed errori non tolgono mai punti.' }[l.jolly]}</p></section>
<section><h3>Tempo</h3>${seg('tempo', [[30, '30 s'], [60, '60 s'], [90, '90 s']])}</section>
</div><div class="base">${b('via', soli && n < 3 ? `Servono ancora ${3 - n === 1 ? 'un nome' : 3 - n + ' nomi'}` : 'Si comincia', '', '', soli && n < 3)}</div></section>`; },
  passa: () => { const x = g(), s = sq(), m = x.resta > 0, i = M.chiTocca(x), sp = !m && M.spareggio(x) && i === 0;
    return `<section class="f passa"><p class="giro">${m ? 'In pausa' : x.r.fine === 'giri' && M.giro(x) <= x.r.giri ? `Giro ${M.giro(x)} di ${x.r.giri}` : sp || (x.r.fine === 'giri' && M.giro(x) > x.r.giri) ? 'Giro di spareggio' : x.r.fine === 'punti' ? `Giro ${M.giro(x)}, si arriva a ${x.r.punti}` : `Giro ${M.giro(x)}`}</p><p class="tocca">${m ? 'Riprende' : x.r.soli ? 'Spiega' : 'Tocca a'}</p><h2 class="squa">${esc(s.n)}</h2>${s.g.length ? `<p class="membri">${s.g.map(esc).join(', ')}</p>` : ''}${m ? `<p class="membri">Mancano ${Math.ceil(x.resta)} secondi.</p>` : ''}
<div class="giu">${tabella()}${b('parti', m ? 'Riprendi' : 'Via!')}${m ? '' : `<button class="link" data-a="chiudiP">Finisci qui la partita</button>`}</div></section>`; },
  conto: () => `<section class="f conto"><div id="tre">3</div></section>`,
  gioca: () => { const x = g(), c = x.c, q = ora(), gratis = q.jolly > 0;
    return `<section class="gioco ${x.chiede ? 'domanda' : ''}"><div class="alto"><button class="tondo" data-a="annulla" aria-label="Annulla l'ultima risposta" ${x.mosse.length && !x.chiede ? '' : 'disabled'}>${I.giu}</button><div class="orologio">${G.tempo()}<b id="tempo"></b></div><button class="tondo" data-a="ferma" aria-label="Pausa">${I.pausa}</button></div>
<div class="carta ${x.oro ? 'oro' : ''}">${x.oro ? G.rombo(x.oro) : ''}<div class="parola"><span>${esc(c.p)}</span></div><ul>${c.v.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>
<div class="conta"><span class="nome">${esc(sq().n)} <b>${segno(q.tot)}</b></span>${x.r.bonus ? `<span class="serie" aria-label="Serie: ${q.fila} su 5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < q.fila ? 'si' : ''}"></i>`).join('')}<b>+2</b></span>` : ''}</div>
${x.chiede ? `<div class="chi"><p>Chi ha indovinato?</p><div>${x.sq.map((s, i) => i === M.chiTocca(x) ? '' : `<button class="b" style="${tinta(i)}" data-a="chi" data-v="${i}">${esc(s.n)}</button>`).join('')}</div>${b('nessuno', 'Torna alla carta', 'sec')}</div>`
      : `<div class="tasti"><button class="b ${gratis ? 'passo' : 'no'}" data-a="segna" data-v="no">${gratis ? `Passo<small>${q.jolly > 1 && x.r.jolly !== M.LIBERI ? `${q.jolly} gratis` : 'gratis'}</small>` : 'Errore<small>o passo, −1</small>'}</button><button class="b si" data-a="segna" data-v="si">Fatta</button></div>`}</section>`; },
  esito: () => { const x = g(), q = ora(), T = { si: 'Fatta', passo: 'Passo', no: 'Errore', tempo: 'Tempo scaduto' };
    return `<section class="prep esito"><div class="testata">${G.stop('STOP')}<div><p>${esc(sq().n)}</p><div class="punti">${segno(q.tot)}</div></div></div><div class="scorri"><p class="nota">${x.mosse.length ? 'Se qualcosa non torna, toccate la parola per cambiarla.' : 'Nessuna parola in questo turno.'}</p><ul class="lista">${x.mosse.map((m, i) => { const r = q.righe[i], v = r.v + r.serie, e = m.e === 'si' || m.e === 'tempo' ? m.e : r.gratis ? 'passo' : 'no'; return `<li><button data-a="correggi" data-v="${i}"><span class="nome">${esc(m.p)}</span><span class="come ${e}">${T[e]}${m.e === 'si' && x.r.soli && m.chi != null ? ', ' + esc(x.sq[m.chi].n) : ''}${r.serie ? ', serie' : ''}</span><output>${m.e === 'tempo' ? '' : v ? segno(v) : '0'}</output></button></li>`; }).join('')}</ul></div><div class="base">${b('avanti', 'Segna i punti')}</div></section>`; },
  punteggio: () => { const x = g(); return `<section class="prep"><div class="scorri"><h2>Punteggio</h2><p class="tenue">${x.n % x.sq.length ? `Giro ${M.giro(x)}` : `Dopo ${x.n / x.sq.length} ${x.n === x.sq.length ? 'giro' : 'giri'}`}${x.r.fine === 'punti' ? `, si arriva a ${x.r.punti}` : ''}</p>${colonne()}</div><div class="base">${b('turno', 'Avanti, ' + (x.r.soli ? 'spiega ' : 'tocca a ') + esc(sq().n))}</div></section>`; },
  fine: () => { const x = g(), o = M.classifica(x), primi = o.filter(s => s.posto === 1); return `<section class="prep fine"><div class="scorri"><p class="chiv">${primi.length > 1 ? 'Pareggio tra' : x.r.soli ? 'Vince' : 'Vincono'}</p><h2>${primi.map(s => esc(s.n)).join(' e ')}</h2><ol class="class">${o.map(s => `<li style="${tinta(s.i)}"><i class="posto">${s.posto}</i><span><span class="nome">${esc(s.n)}</span>${s.g.length ? `<small>${s.g.map(esc).join(', ')}</small>` : ''}</span><output>${s.p}</output></li>`).join('')}</ol></div><div class="base">${b('via', 'Rivincita')}${b('prep', 'Cambia squadre o regole', 'sec')}</div></section>`; }
};
const tabella = () => { const x = g(); return x.sq.length > 8 || !x.n ? '' : `<ul class="strip">${x.sq.map((s, i) => `<li class="${i === M.chiTocca(x) ? 'qui' : ''}"><span class="nome">${esc(s.n)}</span><b>${s.p}</b></li>`).join('')}</ul>`; };
const colonne = () => { const x = g(), o = M.classifica(x), top = Math.max(1, x.r.fine === 'punti' ? x.r.punti : 0, ...o.map(s => s.p)); return `<ol class="barre">${o.map(s => `<li style="${tinta(s.i)}"><div><span class="nome">${esc(s.n)}</span><output>${s.p}</output></div><i><u data-da="${Math.max(0, s.prima ?? 0) / top * 100}" style="width:${Math.max(0, s.p) / top * 100}%"></u></i>${s.g.length ? `<small>${s.g.map(esc).join(', ')}</small>` : ''}</li>`).join('')}</ol>`; };

/* ---------- turno ---------- */
let secondo = -1, timer3 = 0;
function mostraTempo() { const x = g(), t = $('#tempo'), o = $('#bordo'); if (!t || !x) return; const r = resta(); t.textContent = Math.ceil(r); o.style.strokeDasharray = `${r / x.r.tempo * 100} 100`; t.parentNode.classList.toggle('corto', r <= 10); }
// l'iPhone non vibra dalle pagine web: lo stesso segnale si vede anche come un lampo rosso ai bordi
const trema = t => { try { navigator.vibrate?.(t); } catch {} };
function lampo(c) { $('.lampo')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div class="lampo ${c}" aria-hidden="true"></div>`); const l = $('.lampo'); setTimeout(() => l.remove(), 700); }
function tic() {
  const x = g(); if (S().f !== 'gioca' || !x?.fine) return; const r = resta(), t = Math.ceil(r); mostraTempo();
  if (t !== secondo) { secondo = t; x.resta = r; salva(); if (t <= 10 && t > 0) { suono.nota(t <= 5 ? 880 : 620, 0, .07, t <= 5 ? .09 : .05, 'square'); trema(t <= 5 ? 60 : 25); lampo('tic'); } }
  if (r <= 0) scaduto();
}
function scaduto() { const x = g(); x.fine = 0; x.resta = 0; x.chiede = 0; x.mosse.push({ p: x.c.p, e: 'tempo', oro: x.oro }); x.ultimaCarta = null; suono.nota(150, 0, .9, .16, 'sawtooth'); suono.nota(155, 0, .9, .1, 'square'); trema([250, 90, 250]); salva(true); vai('esito'); lampo('fine'); }
function pesca() { const x = g(); if (x.coda?.length) { const y = x.coda.pop(); x.c = y.c; x.oro = y.oro; return; }
  const p = M.pesca(TUTTE, x.r.livello, L().viste, x.ultime, caso); L().viste = p.usate; x.c = p.c; x.ultime = [...x.ultime, { k: p.c.k, m: p.c.m }].slice(-12);
  const base = sq().p, q = ora().tot, ass = Math.floor((base + q) / M.OGNI); x.oro = M.oro(x.r, base, base + q, sq().soglia || 0, caso); if (x.oro && ass > (sq().soglia || 0)) sq().soglia = ass; x.r.bonus && ass > (sq().soglia || 0) && (sq().soglia = ass); }
const pausa = () => { const x = g(); if (x?.fine) { x.resta = resta(); x.fine = 0; salva(); } };
const corri = () => { const x = g(); x.fine = Date.now() + x.resta * 1000; secondo = Math.ceil(x.resta); };
function gioca() { const x = g(); if (!x.c) pesca(); if (!x.chiede) corri(); vai('gioca'); salva(); mostraTempo(); }
function treDueUno() { vai('conto'); let k = 3; const passo = () => { if (S().f !== 'conto') return; const e = $('#tre'); if (!k) { suono.nota(1040, 0, .3, .1); return gioca(); } e.textContent = k--; e.classList.remove('salta'); void e.offsetWidth; e.classList.add('salta'); suono.nota(520, 0, .14, .09); clearTimeout(timer3); timer3 = setTimeout(passo, 700); }; passo(); }
function esce(e) { // la carta vecchia se ne va mentre la nuova è già al suo posto
  const v = $('.carta'), q = v.getBoundingClientRect(), o = $('#pagina').getBoundingClientRect(); return () => { $('.carta')?.classList.add('dopo'); v.classList.remove('dopo'); v.classList.add('fuori', e); v.setAttribute('aria-hidden', 'true'); Object.assign(v.style, { left: q.left - o.left + 'px', top: q.top - o.top + 'px', width: q.width + 'px', height: q.height + 'px' }); $('#pagina').append(v); setTimeout(() => v.remove(), 360); }; }
function segna(e, chi) {
  const x = g(), gratis = e === 'no' && ora().jolly > 0, via = esce(gratis ? 'passo' : e), m = { p: x.c.p, e, oro: x.oro }; if (chi != null) m.chi = chi;
  x.mosse.push(m); x.prec = [...(x.prec || []), { c: x.c, oro: x.oro }]; const serie = ora().righe.at(-1).serie;
  if (e === 'si') { m.oro && x.r.bonus ? [784, 988, 1319].forEach((f, i) => suono.nota(f, i * .07, .4, .09)) : suono.giusto(); if (serie) [523, 659, 784, 1047].forEach((f, i) => suono.nota(f, .12 + i * .08, .5, .08)); } else if (!gratis) { suono.errore(); trema([90, 60, 90]); lampo('fine'); } else suono.soffio(900, 0, .2, .08, 1, 300);
  pesca(); salva(); K.disegna(true); mostraTempo(); via(); if (serie) avviso('Cinque di fila, +2!'); else if (x.oro) avviso(`Carta d'oro, vale ${x.oro}`);
}
function avviso(t) { $('.avviso')?.remove(); $('.gioco')?.insertAdjacentHTML('beforeend', `<div class="avviso" role="status">${t}</div>`); const a = $('.avviso'); setTimeout(() => a?.remove(), 1500); }

/* ---------- azioni ---------- */
const cambia = f => { f(L()); salva(true); K.disegna(true); };
const lista = k => k === 'soli' ? L().soli : L().sq[k].g;
function aggiungi(k, i) { const n = i.value.trim(); if (!n) return; cambia(() => lista(k).push(n)); $('#p' + k)?.focus({ preventScroll: true }); }
const A = {
  viaP: (v, k) => cambia(() => lista(k).splice(v, 1)),
  viaS: v => cambia(l => l.sq.splice(v, 1)), piuS: () => { cambia(l => l.sq.push({ n: '', g: [] })); $('#q' + (L().sq.length - 1))?.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
  mescola: () => { cambia(l => { const t = K.mischia(l.sq.flatMap(s => s.g)); l.sq.forEach(s => s.g = []); t.forEach((n, i) => l.sq[i % l.sq.length].g.push(n)); }); suono.tocco(); },
  via: () => { const l = L(), soli = l.come === 'soli', r = { bonus: l.modo === 'bonus', soli, livello: l.livello, fine: l.fine, punti: l.punti, giri: l.giri, jolly: l.jolly, tempo: l.tempo };
    document.querySelectorAll('.nuovo input').forEach(i => { const n = i.value.trim(); if (n) lista(i.form.dataset.k).push(n); }); salva(true);
    const nomi = soli ? K.puliti(l.soli, i => 'Persona ' + (i + 1)) : K.puliti(l.sq.map(nomeSq), i => 'Squadra ' + (i + 1));
    S().g = { r, sq: nomi.map((n, i) => ({ n, g: soli ? [] : [...l.sq[i].g], p: 0 })), n: 0, ultime: [] }; A.turno(); },
  esci: () => { const f = S().f; if (f === 'prep') return vai('home'); if (f === 'fine') { S().g = null; return vai('home'); } if (f === 'gioca' || f === 'conto') { pausa(); vai('passa'); }
    K.apri(`<h2>Tornare all'inizio?</h2><p>La partita resta salvata: la ritrovate con «Riprendi la partita».</p>${b('_casa', 'Torna all\'inizio')}${b('chiudi', 'Resta qui', 'sec')}`); },
  turno: () => { Object.assign(g(), { mosse: [], prec: [], coda: [], c: null, oro: 0, resta: 0, fine: 0, chiede: 0 }); vai('passa'); },
  parti: () => { const x = g(); if (!x.resta) x.resta = x.r.tempo; salva(); treDueUno(); },
  segna: e => { const x = g(); if (resta() <= 0 || Date.now() - x.tocco < 300) return; x.tocco = Date.now(); // un doppio tocco non deve segnare anche la carta dopo
    if (e === 'si' && x.r.soli) { pausa(); x.chiede = 1; salva(); K.disegna(true); mostraTempo(); return; } segna(e); },
  chi: v => { g().chiede = 0; corri(); segna('si', +v); }, nessuno: () => { g().chiede = 0; corri(); K.disegna(true); mostraTempo(); },
  annulla: () => { const x = g(), p = x.prec.pop(); if (!p) return; x.mosse.pop(); x.coda.push({ c: x.c, oro: x.oro }); x.c = p.c; x.oro = p.oro; suono.tocco(); salva(); K.disegna(true); mostraTempo(); $('.carta').classList.add('dopo'); avviso('Risposta annullata'); },
  ferma: () => { pausa(); vai('passa'); },
  correggi: i => { const x = g(), m = x.mosse[i], ultima = i == x.mosse.length - 1; m.e = m.e === 'si' ? 'no' : m.e === 'tempo' || !ultima ? 'si' : 'tempo'; if (m.e === 'si' && x.r.soli) return K.apri(`<h2>Chi ha indovinato?</h2><p>${esc(m.p)}</p>${x.sq.map((s, k) => k === M.chiTocca(x) ? '' : `<button class="b sec" data-a="chiDopo" data-k="${i}" data-v="${k}">${esc(s.n)}</button>`).join('')}`); salva(); K.disegna(true); },
  chiDopo: (v, i) => { g().mosse[i].chi = +v; salva(); K.chiudi(); K.disegna(true); },
  avanti: () => { const x = g(), i = M.chiTocca(x), p = M.assegna(x.mosse, x.r, x.sq.length, i); x.sq.forEach((s, k) => { s.prima = s.p; s.p += p[k]; }); x.n++; x.c = null; x.resta = 0;
    if (M.finita(x)) { vai('fine'); suono.festa(); } else { vai('punteggio'); requestAnimationFrame(() => document.querySelectorAll('.barre u').forEach(u => { const w = u.style.width; u.style.transition = 'none'; u.style.width = u.dataset.da + '%'; void u.offsetWidth; u.style.transition = ''; u.style.width = w; })); } },
  chiudiP: () => K.apri(`<h2>Finire qui la partita?</h2><p>${g().n ? 'Si guarda la classifica con i punti fatti finora.' : 'Non avete ancora giocato nessun turno.'}</p>${b('finisci', g().n ? 'Vai alla classifica' : 'Torna all\'inizio')}${b('chiudi', 'Continua a giocare', 'sec')}`),
  finisci: () => { K.chiudi(); if (g().n) { vai('fine'); suono.festa(); } else { S().g = null; vai('home'); } }
};
document.addEventListener('submit', e => { const f = e.target.closest('.nuovo'); if (f) aggiungi(f.dataset.k, f.querySelector('input')); });
document.addEventListener('input', e => { const q = e.target.dataset.q; if (q != null) { L().sq[q].n = e.target.value; salva(true); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && ['gioca', 'conto'].includes(K.S?.f)) { pausa(); vai('passa'); } });

/* la parola è il più grande possibile, senza spezzarsi né uscire dalla carta */
function misura() { const p = $('.gioco .carta:not(.fuori) .parola'), s = p?.firstElementChild; if (!s) return; let k = Math.min(120, p.clientWidth * .21); const max = p.clientHeight; s.style.fontSize = k + 'px'; while (k > 22 && (s.scrollWidth > p.clientWidth || s.offsetHeight > max)) s.style.fontSize = (k -= 2) + 'px'; }
function ogni(f) { const x = g(), pieno = ['passa', 'conto', 'gioca', 'esito'].includes(f) && x; document.body.style.cssText = pieno ? tinta(M.chiTocca(x)) : ''; if (f === 'gioca') { misura(); mostraTempo(); } if (f === 'home') cartello(); }
function cartello() { const el = $('#scena'), t = $('.home h1'); if (t && el) { const y = t.offsetTop + (t.offsetParent?.id === 'pagina' ? 0 : t.offsetParent?.offsetTop || 0); el.innerHTML = G.copertina(el.clientWidth, el.clientHeight, y); } }
const caratteri = () => { misura(); if (K.S?.f === 'home') cartello(); }; document.fonts?.ready.then(caratteri); document.fonts?.addEventListener?.('loadingdone', caratteri);

K.avvia({ chiave: 'non-si-dice', suoniAccesi: true, lib: { come: 'squadre', sq: [{ n: '', g: [] }, { n: '', g: [] }], soli: [], modo: 'classica', livello: 'misto', fine: 'punti', punti: 30, giri: 3, jolly: 1, tempo: 60, viste: '', mazzi: [] }, mazzi: {}, viste: V, azioni: A, tic, pausa, ogni,
  scena: () => {}, segreti: { gioca: 'passa', conto: 'passa' }, dopo: {},
  passi: [['img/r1.webp', 'Spiega senza dirle', 'Chi ha il telefono fa indovinare la parola grande alla sua squadra. Le cinque sotto non si possono dire, e nemmeno pezzi della parola.'], ['img/r2.webp', 'Due tasti', 'Verde se è indovinata. L\'altro se passate o sbagliate: la prima volta è bianco e non costa niente, poi diventa rosso e toglie un punto.'], ['img/r3.webp', 'Passa il telefono', 'Allo STOP controllate le parole e segnate i punti. Il gioco dice a quale squadra tocca: chi spiega lo decidete voi.']] });
}
