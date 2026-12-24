// Base comune dei giochi: salvataggio, suoni, fogli in basso, persone, mazzi, passaggi tra le schermate.
// Ogni gioco chiama K.avvia({ chiave, lib, viste, azioni, fogli, regole, dopo, segreti, scena }).
const K = (() => {
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const caso = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const mischia = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = caso(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const righe = t => t.trim().split('\n').map(r => r.trim()).filter(Boolean);
  const lungo = t => Math.max(...String(t).split(/[\s-]+/).map(x => x.length)); // la parola più lunga: serve a scegliere il corpo del carattere
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const X = '<svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>', PIU = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const MIE = 'Le nostre';
  let C, S, db = null, timerDb = 0;
  const vuoto = () => ({ v: 1, lib: { t: 0, usate: [], mie: [], ...structuredCloneSicuro(C.lib) }, g: null, f: 'home' });
  const structuredCloneSicuro = o => JSON.parse(JSON.stringify(o));

  /* salvataggio: S.lib (nomi, impostazioni, carte vostre) anche nel proprio account; S.g (partita) solo su questo telefono */
  function salva(lib) {
    if (lib) S.lib.t = Date.now();
    try { localStorage.setItem(C.chiave, JSON.stringify(S)); } catch {}
    if (lib && db) { clearTimeout(timerDb); timerDb = setTimeout(() => db.set(structuredCloneSicuro(S.lib)).catch(() => {}), 900); }
  }
  async function collega() {
    try {
      if (!window.claude?.use) return;
      const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!d || !u) return;
      const doc = d.doc('data/users/' + await u.id() + '/' + C.chiave), snap = await doc.get();
      if (snap.metadata?.fromCache) return;
      const r = snap.exists ? structuredCloneSicuro(snap.data()) : null;
      db = doc;
      if (r && r.t > S.lib.t) { S.lib = { ...vuoto().lib, ...r }; salva(); if (S.f === 'prep') disegna(true); } else if (S.lib.t) salva(true);
    } catch {}
  }

  /* suoni, spenti all'avvio */
  let ac = null, acceso = false, buf = null;
  const ONDE = '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/>', SU = ONDE + '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', GIU = ONDE + '<path d="m16 9.500 5 5m0-5-5 5"/></svg>';
  function nota(f, t = 0, d = 1, v = .1, tipo = 'triangle', f2) {
    if (!acceso || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), k = ac.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, k); if (f2) o.frequency.exponentialRampToValueAtTime(f2, k + d);
    g.gain.setValueAtTime(0, k); g.gain.linearRampToValueAtTime(v, k + .015); g.gain.exponentialRampToValueAtTime(.0004, k + d);
    o.connect(g).connect(ac.destination); o.start(k); o.stop(k + d + .05);
  }
  function soffio(f, t = 0, d = .3, v = .08, q = 1, f2) {
    if (!acceso || !ac) return;
    if (!buf) { buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = buf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), k = ac.currentTime + t;
    s.buffer = buf; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, k); if (f2) b.frequency.exponentialRampToValueAtTime(f2, k + d);
    g.gain.setValueAtTime(0, k); g.gain.linearRampToValueAtTime(v, k + .02); g.gain.exponentialRampToValueAtTime(.0004, k + d);
    s.connect(b).connect(g).connect(ac.destination); s.start(k, Math.random() * .5); s.stop(k + d + .05);
  }
  const suono = {
    nota, soffio, tocco: () => nota(330, 0, .1, .05), giusto: () => { nota(587, 0, .18, .09); nota(880, .09, .4, .09); }, errore: () => { nota(196, 0, .22, .1); nota(156, .14, .4, .1); },
    campana: () => { for (const t of [0, .6]) { nota(1046, t, 1.4, .12, 'sine'); nota(2637, t, .7, .04, 'sine'); } }, festa: () => [392, 494, 587, 784].forEach((f, i) => nota(f, i * .11, .9, .08))
  };
  function tastoAudio() { const b = $('#audio'); b.innerHTML = acceso ? SU : GIU; b.setAttribute('aria-pressed', acceso); b.setAttribute('aria-label', acceso ? 'Suoni accesi' : 'Suoni spenti'); }

  /* pagina */
  let cambio = 0, tocco = { t: 0 }; // un doppio tocco per sbaglio non deve saltare una schermata né valere due volte
  const doppio = (x, t = Date.now()) => { const d = x.classList.contains('b') && (t - cambio < 320 || (tocco.a === x.dataset.a + x.dataset.v && t - tocco.t < 320)); if (!d) tocco = { a: x.dataset.a + x.dataset.v, t }; return d; };
  function disegna(fermo) {
    const y = $('.scorri')?.scrollTop || 0, p = $('#pagina'), prima = fermo || (S.f === 'gioca' && document.body.dataset.f === 'gioca') ? null : p.firstElementChild;
    document.body.dataset.f = S.f; p.innerHTML = C.viste[S.f]();
    if (prima) { prima.classList.add('va'); prima.inert = true; p.append(prima); setTimeout(() => prima.remove(), 170); } // la vecchia svanisce mentre entra la nuova; sta dopo, così gli id trovano quella nuova
    if (fermo) { p.firstElementChild.classList.add('fermo'); if ($('.scorri')) $('.scorri').scrollTop = y; }
    $('#esci').hidden = S.f === 'home'; $('#segna').textContent = S.g && C.segna && !['home', 'prep', 'fine'].includes(S.f) ? C.segna() : '';
    C.dopo?.[S.f]?.(fermo); C.ogni?.(S.f, fermo); tieniSveglio();
    if (S.f === 'fine') siede();
  }
  function siede() { // a fine partita, se la classifica lascia posto, il gatto si siede sul bordo in basso
    const c = $('.scorri'), z = $('.base'), u = c?.lastElementChild; if (!z || !u || c.getBoundingClientRect().bottom - u.getBoundingClientRect().bottom < 150) return;
    z.insertAdjacentHTML('afterbegin', `<div class="siede" aria-hidden="true"><svg viewBox="-42 -120 100 122">${gatto('su')}</svg></div>`);
  }
  function vai(f) { S.f = f; cambio = Date.now(); salva(); disegna(); $('.coriandoli')?.remove(); if (f === 'fine' && !S.g?.vecchio && (!C.festa || C.festa())) coriandoli(); }
  function coriandoli() { // pochi pezzetti di carta nei colori del gioco, una volta sola
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const c = document.createElement('div'), col = ['--vivo', '--b', '--b2', '--sel']; c.className = 'coriandoli'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:var(${col[i % 4]},var(--vivo));animation-delay:${(Math.random() * .7).toFixed(2)}s;animation-duration:${(2 + Math.random() * 1.4).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 90 - 45)}px"></i>`).join(''); document.body.append(c); setTimeout(() => c.remove(), 4300);
  }
  // lo schermo non si spegne mentre si gioca (dove il telefono lo permette)
  let sveglio = null; const tieniSveglio = async () => { try { if (S.g && !['home', 'prep', 'fine'].includes(S.f)) { if (!sveglio && !document.hidden) { sveglio = await navigator.wakeLock.request('screen'); sveglio.addEventListener('release', () => sveglio = null); } } else { await sveglio?.release(); sveglio = null; } } catch {} };
  const premuto = b => `aria-pressed="${!!b}"`;
  const b = (a, t, cl = '', v = '', no = false) => `<button class="b ${cl}" data-a="${a}" data-v="${esc(v)}" ${no ? 'disabled' : ''}>${t}</button>`;
  const seg = (k, vv) => `<div class="seg">${vv.map(([v, t]) => `<button data-a="_imposta" data-k="${k}" data-v="${v}" ${premuto(S.lib[k] === v)}>${t}</button>`).join('')}</div>`;
  const persone = (max = 12, min = 2) => S.lib.nomi.map((x, i) => `<div class="persona"><input type="text" id="n${i}" data-l="nomi" data-i="${i}" value="${esc(x)}" placeholder="Persona ${i + 1}" maxlength="14" autocomplete="off" autocapitalize="words" aria-label="Nome della persona ${i + 1}">${S.lib.nomi.length > min ? `<button class="x" data-a="_togli" data-v="${i}" aria-label="Togli questa persona">${X}</button>` : ''}</div>`).join('') + (S.lib.nomi.length < max ? `<button class="piu" data-a="_aggiungi">${PIU}Aggiungi una persona</button>` : '');
  const squadre = def => S.lib.squadre.map((x, i) => `<div class="persona"><input type="text" id="s${i}" data-l="squadre" data-i="${i}" value="${esc(x)}" placeholder="${def[i]}" maxlength="14" autocomplete="off" aria-label="Nome della squadra ${i + 1}">${S.lib.squadre.length > 2 ? `<button class="x" data-a="_togliS" data-v="${i}" aria-label="Togli questa squadra">${X}</button>` : ''}</div>`).join('') + (S.lib.squadre.length < def.length ? `<button class="piu" data-a="_aggiungiS">${PIU}Aggiungi una squadra</button>` : '');
  const puliti = (a, def) => { const v = {}; return a.map((x, i) => { const n = x.trim() || def(i), k = n.toLowerCase(); v[k] = (v[k] || 0) + 1; return v[k] > 1 ? n + ' ' + v[k] : n; }); };
  const nomi = () => puliti(S.lib.nomi, i => 'Persona ' + (i + 1));

  /* mazzi: C.mazzi = { nome: [carte] }, C.id(carta) dà il testo che la distingue */
  const mazzi = testo => `<div class="chips">${Object.keys(C.mazzi).map(k => `<button data-a="_mazzo" data-v="${esc(k)}" ${premuto(S.lib.mazzi.includes(k))}>${esc(k)}</button>`).join('')}${C.mie && S.lib.mie.length ? `<button data-a="_mazzo" data-v="${MIE}" ${premuto(S.lib.mazzi.includes(MIE))}>${MIE} (${S.lib.mie.length})</button>` : ''}</div>${C.mie ? `<button class="link" data-a="_mie">${testo || 'Aggiungi le vostre'}</button>` : ''}`;
  const carte = () => S.lib.mazzi.flatMap(k => k === MIE ? S.lib.mie : C.mazzi[k] || []);
  const id = c => C.id ? C.id(c) : typeof c === 'string' ? c : c[0];
  function pesca() { // una carta non ancora uscita; quando finiscono si ricomincia. Prima si sceglie il mazzo, così pesano uguale
    const tutte = carte(), nuove = m => (m === MIE ? S.lib.mie : C.mazzi[m] || []).filter(c => !S.lib.usate.includes(id(c)));
    let mm = S.lib.mazzi.filter(m => nuove(m).length);
    if (!mm.length) { const via = new Set(tutte.map(id)); S.lib.usate = S.lib.usate.filter(u => !via.has(u)); mm = S.lib.mazzi.filter(m => nuove(m).length); }
    const l = nuove(mm[caso(mm.length)]), c = l[caso(l.length)]; S.lib.usate.push(id(c)); return c;
  }

  /* fogli in basso */
  let tornaA = null, chiude = 0;
  function apri(h) { clearTimeout(chiude); const v = $('#velo'); if (v.hidden) tornaA = document.activeElement; v.classList.toggle('gia', !v.hidden && !v.classList.contains('chiude')); v.classList.remove('chiude'); v.innerHTML = `<div class="foglio" role="dialog" aria-modal="true">${h}</div>`; v.hidden = false; v.querySelector('button,input')?.focus({ preventScroll: true }); }
  function chiudi() { const v = $('#velo'); v.classList.remove('gia'); v.classList.add('chiude'); clearTimeout(chiude); chiude = setTimeout(() => { v.hidden = true; v.innerHTML = ''; v.classList.remove('chiude'); }, 190); tornaA?.isConnected && tornaA.focus({ preventScroll: true }); }
  const foglioMie = () => `<h2>${C.mie.titolo}</h2><p>${C.mie.testo}</p><form class="aggiungi">${C.mie.campi.map((t, i) => `<input type="text" id="m${i}" placeholder="${t}" maxlength="${C.mie.max || 40}" autocomplete="off" aria-label="${t}">`).join('')}<button class="b sec">Aggiungi</button></form><ol class="mie">${S.lib.mie.map((m, i) => `<li><span>${esc(id(m))}</span><button class="x" data-a="_viaMia" data-v="${i}" aria-label="Togli">${X}</button></li>`).reverse().join('')}</ol>${b('chiudi', 'Fatto')}`;

  /* regole in poche schermate disegnate: C.passi = [[immagine, titolo, testo], ...]. La prima volta si aprono da sole premendo Gioca */
  let dopoRegole = false;
  function passo(i) { const p = C.passi[i], u = i === C.passi.length - 1, v = $('#velo'), gia = !v.hidden && v.querySelector('.passi'); if (!gia && S.lib.visto) dopoRegole = false;
    apri(`<div class="passi"><div class="fig"><img src="${p[0]}" alt=""></div><h2>${p[1]}</h2><p>${p[2]}</p><div class="pallini" aria-label="Schermata ${i + 1} di ${C.passi.length}">${C.passi.map((_, k) => `<i class="${k === i ? 'qui' : ''}"></i>`).join('')}</div></div><div class="due">${i ? b('_passo', 'Indietro', 'sec', i - 1) : b('_visto', S.lib.visto ? 'Chiudi' : 'Salta', 'sec')}${u ? b('_visto', S.lib.visto ? 'Ho capito' : 'Si gioca') : b('_passo', 'Avanti', '', i + 1)}</div>`); if (gia) v.querySelector('.passi').classList.add('gira'); }

  const imposta = f => { f(S.lib); salva(true); disegna(true); };
  const base = {
    chiudi, regole: () => C.passi ? passo(0) : apri(`<h2>Come si gioca</h2>${C.regole}${b('chiudi', 'Ho capito')}`),
    _passo: v => passo(+v), _visto: () => { if (!S.lib.visto) { S.lib.visto = true; salva(true); } chiudi(); if (S.f === 'home' && dopoRegole) vai('prep'); },
    prep: () => { if (S.f === 'fine') S.g = null; if (C.passi && !S.lib.visto) { dopoRegole = true; return passo(0); } vai('prep'); }, riprendi: () => vai(S.g.f),
    esci: () => { if (S.f === 'prep') return vai('home'); if (S.f === 'fine') { S.g = null; return vai('home'); } C.pausa?.(); apri(`<h2>Tornare all'inizio?</h2><p>La partita resta salvata: la ritrovi con «Riprendi la partita».</p>${b('_casa', 'Torna all\'inizio')}${b('chiudi', 'Resta qui', 'sec')}`); },
    _casa: () => { S.g.f = C.segreti?.[S.f] || S.f; chiudi(); vai('home'); },
    audio: () => { acceso = !acceso; if (acceso) try { ac = ac || new AudioContext(); ac.resume().catch(() => {}); } catch { acceso = false; } tastoAudio(); nota(392, 0, .5); nota(523, .12, .6); },
    _imposta: (v, k) => imposta(l => l[k] = typeof l[k] === 'number' ? +v : v),
    _togli: v => imposta(l => l.nomi.splice(v, 1)), _aggiungi: () => { imposta(l => l.nomi.push('')); $('#n' + (S.lib.nomi.length - 1)).focus(); },
    _togliS: v => imposta(l => l.squadre.splice(v, 1)), _aggiungiS: () => { imposta(l => l.squadre.push('')); $('#s' + (S.lib.squadre.length - 1)).focus(); },
    _mazzo: v => imposta(l => l.mazzi = l.mazzi.includes(v) ? l.mazzi.filter(x => x !== v) : [...l.mazzi, v]),
    _mie: () => apri(foglioMie()), _viaMia: v => { imposta(l => { l.mie.splice(v, 1); if (!l.mie.length) l.mazzi = l.mazzi.filter(x => x !== MIE); }); apri(foglioMie()); }
  };
  function avvia(c) {
    C = c; S = vuoto(); acceso = !!C.suoniAccesi; if (acceso) for (const t of ['pointerup', 'click']) document.addEventListener(t, () => { if (acceso) try { ac = ac || new AudioContext(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} }, true); // solo qui i suoni partono accesi: il telefono li lascia uscire dal primo tocco
    try { const x = JSON.parse(localStorage.getItem(C.chiave)); if (x && x.v === 1) S = { ...vuoto(), ...x, lib: { ...vuoto().lib, ...x.lib } }; } catch {}
    const A = { ...base, ...C.azioni }, chiuso = '<svg viewBox="0 0 24 24"><path d="M14.500 5 8 12l6.500 7"/></svg>';
    document.body.insertAdjacentHTML('afterbegin', `<div id="scena" aria-hidden="true"></div><header><button id="esci" class="tondo" data-a="esci" aria-label="Torna all'inizio" hidden>${chiuso}</button><div id="segna"></div><button id="audio" class="tondo" data-a="audio"></button></header><main id="pagina"></main><div id="velo" hidden></div>`);
    $('#velo').addEventListener('click', e => { if (e.target.id === 'velo') chiudi(); });
    document.addEventListener('click', e => { const x = e.target.closest('[data-a]'); if (x && !x.disabled && !doppio(x)) A[x.dataset.a](x.dataset.v, x.dataset.k); });
    document.addEventListener('input', e => { const d = e.target.dataset; if (d.l) { S.lib[d.l][d.i] = e.target.value; salva(true); } });
    document.addEventListener('submit', e => { e.preventDefault(); if (!$('#m0')) return; const v = C.mie.campi.map((_, i) => $('#m' + i).value.trim()), manca = v.findIndex((x, i) => !x && i < (C.mie.servono || 1)); if (manca >= 0) return $('#m' + manca).focus();
      const carta = C.mie.crea ? C.mie.crea(v) : v[0]; if (!S.lib.mie.some(m => id(m) === id(carta))) S.lib.mie.push(carta); if (!S.lib.mazzi.includes(MIE)) S.lib.mazzi.push(MIE); salva(true); disegna(true); apri(foglioMie()); $('#m0').focus(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#velo').hidden) chiudi(); const d = e.target.dataset; if (e.key === 'Enter' && d?.l) { const p = $('#' + e.target.id[0] + (+d.i + 1)); p ? p.focus() : e.target.blur(); } });
    document.addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) scrollTo(0, 0); }, 60)); // chiusa la tastiera, la pagina torna al suo posto
    let lr = 0; const sc = () => C.scena && C.scena($('#scena')); addEventListener('resize', () => { clearTimeout(lr); lr = setTimeout(() => { sc(); C.ogni?.(S.f, true); }, 120); });
    const via = d => { if (d && d.v === 1) S = d; if (C.segreti?.[S.f]) S.f = C.segreti[S.f]; if (!C.viste[S.f] || (S.f !== 'home' && S.f !== 'prep' && !S.g)) S.f = 'home'; tastoAudio(); sc(); disegna(); collega(); if (C.tic) setInterval(() => { C.tic(); const t = $('#tempo'); if (t) { const m = /^(?:0:)?0?([1-5])$/.exec(t.textContent); t.classList.toggle('poco', !!m); } }, 200); document.addEventListener('visibilitychange', tieniSveglio); };
    const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(via) : via(hot?.data);
  }
  const home = (titolo, testo) => `<section class="f home"><h1>${titolo}</h1><p>${testo}</p><div class="giu">${S.g ? b('riprendi', 'Riprendi la partita') + b('prep', 'Nuova partita', 'sec') : b('prep', 'Gioca') + b('regole', 'Come si gioca', 'sec')}</div></section>`;
  // gatto arancione, seduto (base in 0,0) o solo testa
  const GT = `<path d="M-23-10L-22-36Q-10-30-5-20Z" fill="#e58f42"/><path d="M23-10L22-36Q10-30 5-20Z" fill="#e58f42"/><path d="M-19-16L-18-29Q-12-26-9-20ZM19-16L18-29Q12-26 9-20Z" fill="#a5563a"/><path d="M0-25C19-25 28-12 27 2C26 16 14 22 0 22S-26 16-27 2C-28-12-19-25 0-25Z" fill="#e58f42"/><path d="M8-24C22-21 28-10 27 2C26 16 14 22 0 22C14 14 20-4 8-24Z" fill="#c26d2a" opacity=".45"/><path d="M-7-24L-5-13M0-25V-11M7-24L5-13M-27 0L-18 2M-26 8L-18 8M27 0L18 2M26 8L18 8" stroke="#c26d2a" stroke-width="3" stroke-linecap="round"/><path d="M0 4C10 4 13 10 11 15Q0 23-11 15C-13 10-10 4 0 4Z" fill="#f6dcc0"/><path d="M-3 4H3L0 7.500Z" fill="#7c3f2e"/><path d="M0 7V10M-5 12Q-2 14 0 10Q2 14 5 12" stroke="#7c3f2e" stroke-width="1.500" fill="none" stroke-linecap="round"/>`;
  const occhi = { su: '<circle cx="-11" cy="-3" r="4" fill="#33251f"/><circle cx="11" cy="-3" r="4" fill="#33251f"/><circle cx="-12.300" cy="-4.500" r="1.300" fill="#fff"/><circle cx="9.700" cy="-4.500" r="1.300" fill="#fff"/>', chiusi: '<path d="M-16-3Q-11 1-6-3M6-3Q11 1 16-3" stroke="#33251f" stroke-width="2" fill="none" stroke-linecap="round"/>' };
  const testa = (o = 'su') => `<g>${GT}${occhi[o]}</g>`;
  const gatto = (o = 'su') => `<g><path class="coda" d="M22-8C48-4 54-26 42-40" stroke="#e58f42" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-26 0C-34-34-20-66 0-66S34-34 26 0Z" fill="#e58f42"/><path d="M6-65C22-58 32-30 26 0H8C20-20 18-46 6-65Z" fill="#c26d2a" opacity=".5"/><path d="M-9 0C-14-20-8-42 0-42S14-20 9 0Z" fill="#f6dcc0" opacity=".85"/><ellipse cx="-12" cy="-2" rx="9" ry="5" fill="#f0a35c"/><ellipse cx="12" cy="-2" rx="9" ry="5" fill="#f0a35c"/><g transform="translate(0 -78)">${testa(o)}</g></g>`;
  return { $, esc, caso, mischia, righe, mmss, lungo, get S() { return S; }, salva, vai, disegna, b, seg, persone, squadre, puliti, nomi, mazzi, carte, pesca, id, apri, chiudi, suono, avvia, home, testa, gatto, premuto, X };
})();
