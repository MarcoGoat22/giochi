// Solo nella versione fuori da Claude: funziona senza internet, si mette sulla schermata Home.
{
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
  const $ = K.$, installata = navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches, android = /Android/.test(navigator.userAgent), telefono = android || /iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  // la barra dell'orologio prende il colore della schermata
  const barra = $('meta[name=theme-color]'), tinge = () => { barra.content = getComputedStyle(document.body).backgroundColor; };
  document.body.addEventListener('transitionend', e => { if (e.target === document.body) tinge(); }); tinge();
  const guida = () => K.apri(`<h2>Mettila sul telefono</h2><ol>${(android ? ['Aprite questa pagina con Chrome.', 'Toccate i tre puntini in alto a destra.', 'Scegliete «Aggiungi a schermata Home», poi «Installa».'] : ['Aprite questa pagina con Safari.', 'Toccate Condividi, il quadrato con la freccia in su. Se non si vede, sta dentro i tre puntini in basso.', 'Scorrete e scegliete «Aggiungi alla schermata Home», poi «Aggiungi».']).map(t => `<li>${t}</li>`).join('')}</ol><p>Apritela una volta dalla nuova icona con internet acceso: da lì in poi funziona anche senza.</p>${K.b('chiudi', 'Ho capito')}`);
  const invito = () => { const g = $('.home .giu'); if (!g || $('#metti')) return; g.insertAdjacentHTML('beforeend', '<button class="link" id="metti">Mettila sul telefono</button>'); $('#metti').onclick = guida; dispatchEvent(new Event('resize')); };
  if (telefono && !installata) { new MutationObserver(invito).observe($('#pagina'), { childList: true }); invito(); }
}
